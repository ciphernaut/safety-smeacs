import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, Hazard } from '../types';
import { agencyTypes } from "../aiims/agencies";
import { aiimsFunctions, lookupTable, roleNames } from "../aiims/lookup-table";
import { LlmSettings, settingsProblem } from "./llmSettings";
import { generateWithChromeAi } from "./chromeAi";

// ---------------------------------------------------------------------------
// Provider plumbing: one call shape for the Gemini native API and any
// OpenAI-compatible /chat/completions endpoint (OpenAI, OpenRouter, Ollama, ...).
// ---------------------------------------------------------------------------

interface ImageInput { base64: string; mimeType: string; }

interface GenerateRequest {
    prompt: string;
    image?: ImageInput;
    temperature: number;
    /** Ask for JSON output. geminiSchema is used by Gemini; jsonSchema by OpenAI-compatible APIs. */
    json?: { geminiSchema: object; jsonSchema: object };
}

const generateText = async (settings: LlmSettings, req: GenerateRequest): Promise<string> => {
    const problem = settingsProblem(settings);
    if (problem) throw new Error(problem);
    switch (settings.provider) {
        case 'gemini': return generateWithGemini(settings, req);
        case 'chrome': return generateWithChromeAi({ prompt: req.prompt, image: req.image, jsonSchema: req.json?.jsonSchema });
        default: return generateWithOpenAiCompatible(settings, req);
    }
};

const generateWithGemini = async (settings: LlmSettings, req: GenerateRequest): Promise<string> => {
    const ai = new GoogleGenAI({
        apiKey: settings.apiKey.trim(),
        ...(settings.endpoint.trim() ? { httpOptions: { baseUrl: settings.endpoint.trim() } } : {}),
    });
    const parts: any[] = [];
    if (req.image) parts.push({ inlineData: { data: req.image.base64, mimeType: req.image.mimeType } });
    parts.push({ text: req.prompt });

    const response = await ai.models.generateContent({
        model: settings.model.trim(),
        contents: { parts },
        config: {
            temperature: req.temperature,
            ...(req.json ? { responseMimeType: 'application/json', responseSchema: req.json.geminiSchema } : {}),
        },
    });
    return response.text ?? '';
};

const isLoopbackHost = (host: string) =>
    host === 'localhost' || host.endsWith('.localhost') || host === '127.0.0.1' || host === '[::1]';

/** True for addresses on a home/office network: .local names, single-label names and private IPv4 ranges. */
const isPrivateNetworkHost = (host: string) =>
    isLoopbackHost(host) || host.endsWith('.local') || host.endsWith('.lan') || host.endsWith('.home.arpa') || !host.includes('.') ||
    /^10\./.test(host) || /^192\.168\./.test(host) || /^172\.(1[6-9]|2\d|3[01])\./.test(host) || /^169\.254\./.test(host);

/** Explain why the browser itself will refuse to call this endpoint from this page, or return null. */
const browserBlockReason = (target: URL): string | null => {
    if (location.protocol === 'https:' && target.protocol === 'http:' && !isLoopbackHost(target.hostname)) {
        return `This page is served over HTTPS, so the browser blocks requests to the plain-HTTP address ${target.origin} ` +
            `("mixed content"). No setting can override this. Either give the model server an HTTPS address with a trusted ` +
            `certificate, or run this app over HTTP on your own network (see "Local model servers" in the README).`;
    }
    return null;
};

/** Message for a request that failed before any HTTP response arrived. */
const unreachableMessage = (target: URL): string => {
    const reasons = [
        'the server is down, or the address or port is wrong',
        `the server doesn't allow requests from web pages: it must answer the browser's CORS preflight (an OPTIONS request) ` +
        `with Access-Control-Allow-Origin, Access-Control-Allow-Methods and Access-Control-Allow-Headers (content-type, authorization)`,
    ];
    if (isPrivateNetworkHost(target.hostname) && !isPrivateNetworkHost(location.hostname)) {
        reasons.push(`this public page is calling a device on your local network, which Chrome only allows if you accept its ` +
            `"access devices on your local network" prompt and the server also sends Access-Control-Allow-Private-Network: true`);
    }
    return `Could not reach ${target.origin}. The browser doesn't say why, but likely causes are: ` +
        reasons.map((r, i) => `(${i + 1}) ${r}`).join('; ') + '.';
};

const generateWithOpenAiCompatible = async (settings: LlmSettings, req: GenerateRequest): Promise<string> => {
    const url = settings.endpoint.trim().replace(/\/+$/, '') + '/chat/completions';
    let target: URL;
    try {
        target = new URL(url);
    } catch {
        throw new Error(`"${settings.endpoint}" isn't a valid URL. It should look like https://api.openai.com/v1`);
    }
    const blocked = browserBlockReason(target);
    if (blocked) throw new Error(blocked);
    const content: any[] = [];
    if (req.image) content.push({ type: 'image_url', image_url: { url: `data:${req.image.mimeType};base64,${req.image.base64}` } });
    content.push({ type: 'text', text: req.prompt });

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (settings.apiKey.trim()) headers['Authorization'] = `Bearer ${settings.apiKey.trim()}`;

    const send = (withResponseFormat: boolean) => fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            model: settings.model.trim(),
            messages: [{ role: 'user', content }],
            temperature: req.temperature,
            ...(withResponseFormat && req.json
                ? { response_format: { type: 'json_schema', json_schema: { name: 'result', schema: req.json.jsonSchema } } }
                : {}),
        }),
    });

    let res: Response;
    try {
        res = await send(true);
        // Not every OpenAI-compatible server supports structured output; retry without it.
        if (!res.ok && req.json && (res.status === 400 || res.status === 422)) res = await send(false);
    } catch (e) {
        throw new Error(unreachableMessage(target));
    }
    if (!res.ok) {
        const body = await res.text().catch(() => '');
        throw new Error(`${res.status} ${res.statusText} from ${url}${body ? `: ${body.slice(0, 300)}` : ''}`);
    }
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    if (typeof text !== 'string') throw new Error('The API response had no message content.');
    return text;
};

/** Parse JSON from a model reply, tolerating ```json fences or surrounding prose. */
const parseJsonReply = (text: string): any => {
    const trimmed = text.trim();
    try { return JSON.parse(trimmed); } catch { /* fall through */ }
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenced) { try { return JSON.parse(fenced[1]); } catch { /* fall through */ } }
    const start = trimmed.indexOf('{'), end = trimmed.lastIndexOf('}');
    if (start !== -1 && end > start) return JSON.parse(trimmed.slice(start, end + 1));
    throw new Error('The model did not return valid JSON.');
};

const analysisJsonSchema = {
    type: 'object',
    properties: {
        hazards: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    hazard: { type: 'string' },
                    description: { type: 'string' },
                    severity: { type: 'string', enum: ['Low', 'Medium', 'High'] },
                    mitigation: { type: 'string' },
                },
                required: ['hazard', 'description', 'severity', 'mitigation'],
                additionalProperties: false,
            },
        },
        requires_operational_response: { type: 'boolean' },
        aiims_severity_level: { type: 'integer', enum: [1, 2, 3] },
    },
    required: ['hazards', 'requires_operational_response', 'aiims_severity_level'],
    additionalProperties: false,
};


const HAZARD_ANALYSIS_PROMPT = `You are an expert in occupational safety and health with incident command experience. Your task is three-fold.
First, analyze the provided image to identify all potential risks and hazards. For each hazard, provide a concise description, a severity rating (Low, Medium, or High), and a recommended mitigation strategy.
Second, after identifying all hazards, make a holistic assessment of the entire situation. Determine if the combination and severity of these hazards are significant enough to warrant a coordinated, formal operational response (e.g., deploying a rescue team, a major clean-up crew, or initiating a formal incident management process under a system like AIIMS). Minor issues that can be handled by an individual with standard procedures do not warrant a formal response.
Third, if an operational response is required, determine the appropriate AIIMS Severity Level (1, 2, or 3) based on the scale and complexity of the incident depicted. Use the following criteria:
- **Level 1:** A small, localized incident contained to a specific area (e.g., a single room, one vehicle, a small spill) that can be managed by a single local agency.
- **Level 2:** A more complex incident affecting a larger area (e.g., a multi-story building, a highway section, a small neighborhood) that may require a multi-agency response from within a single region.
- **Level 3:** A major, widespread incident affecting a large geographical area or community (e.g., widespread flooding, a large industrial complex fire, a major transportation incident) requiring a state or national level response.
If no operational response is required, this level is not applicable, but you should default to returning 1.

Respond only with a single JSON object that conforms to the provided schema. The JSON object must have three top-level keys: 'hazards' (an array of identified hazards, which should be empty if none are found), 'requires_operational_response' (a boolean), and 'aiims_severity_level' (a number: 1, 2, or 3). Set 'requires_operational_response' to true only if you determine a formal, coordinated response is necessary. Otherwise, set to false.`;

const analysisResponseSchema = {
    type: Type.OBJECT,
    properties: {
        hazards: {
            type: Type.ARRAY,
            description: "An array of identified hazard objects.",
            items: {
                type: Type.OBJECT,
                properties: {
                    hazard: {
                        type: Type.STRING,
                        description: 'A short name or title for the identified hazard.',
                    },
                    description: {
                        type: Type.STRING,
                        description: 'A detailed explanation of the hazard and why it is a risk.',
                    },
                    severity: {
                        type: Type.STRING,
                        description: 'The severity level of the hazard. Must be one of: "Low", "Medium", or "High".',
                    },
                    mitigation: {
                        type: Type.STRING,
                        description: 'A recommended action or strategy to mitigate or eliminate the hazard.',
                    },
                },
                required: ['hazard', 'description', 'severity', 'mitigation'],
            },
        },
        requires_operational_response: {
            type: Type.BOOLEAN,
            description: 'Set to true if the situation warrants a formal, coordinated operational response. Otherwise, set to false.',
        },
        aiims_severity_level: {
            type: Type.INTEGER,
            description: 'The suggested AIIMS incident severity level (1, 2, or 3) based on the visual scale of the event. Defaults to 1 if not applicable.'
        }
    },
    required: ['hazards', 'requires_operational_response', 'aiims_severity_level'],
};


export const analyzeImageForHazards = async (
    settings: LlmSettings,
    base64Image: string,
    mimeType: string
): Promise<AnalysisResult> => {
    try {
        const text = await generateText(settings, {
            prompt: HAZARD_ANALYSIS_PROMPT,
            image: { base64: base64Image, mimeType },
            temperature: 0.2,
            json: { geminiSchema: analysisResponseSchema, jsonSchema: analysisJsonSchema },
        });
        const result: { hazards: Hazard[], requires_operational_response: boolean, aiims_severity_level: 1 | 2 | 3 } = parseJsonReply(text);

        return {
            hazards: Array.isArray(result.hazards) ? result.hazards : [],
            requiresOperationalResponse: !!result.requires_operational_response,
            aiimsSeverityLevel: [1, 2, 3].includes(result.aiims_severity_level) ? result.aiims_severity_level : 1,
        };

    } catch (error) {
        console.error("Error analyzing image:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to analyze image: ${error.message}`);
        }
        throw new Error("An unknown error occurred during image analysis.");
    }
};

const generateSmeacsPrompt = (
    hazards: Hazard[],
    level: string,
    agency: string,
    func: string,
    subUnit: string,
    mission: string,
    vector: string,
    wordCount: number,
): string => {
    const hazardSummary = hazards
        .map(h => `- ${h.hazard} (Severity: ${h.severity}): ${h.description}`)
        .join('\n');

    const agencyName = agencyTypes[agency as keyof typeof agencyTypes] || 'Unknown Agency';
    const funcName = aiimsFunctions[func as keyof typeof aiimsFunctions] || 'Unknown Function';
    const subUnitName = roleNames[subUnit as keyof typeof roleNames] || subUnit || 'N/A';
    
    return `
You are an Incident Controller proficient in the Australasian Inter-service Incident Management System (AIIMS). Your task is to generate a concise SMEACS briefing to be delivered to the personnel filling the specified **Target Role/Sub-Unit**. The briefing should be written in a clear, direct, and actionable style, as if you are speaking directly to them and their team.

**Incident Context:**
- **Responding Agency:** ${agencyName}
- **Incident Level:** ${level}
- **Functional Unit:** ${funcName}
- **Target Role/Sub-Unit:** ${subUnitName}
- **Hazard Exposure Vector:** ${vector} (Direct: On-site in hot zone. Proximate: Near site in warm zone. Remote: Off-site in cold zone/EOC.)
- **Target Length:** Approximately ${wordCount} words total.

**Identified Hazards:**
${hazardSummary}

**Mission Guidance:**
${mission || 'None provided. Generate a mission based on the situation.'}

The SMEACS briefing must follow this structure exactly, with each title on its own line:
**Situation:** Briefly describe the current scene and the identified hazards relevant to the team being briefed.
**Mission:** State the clear, achievable objective for the team. This should be their primary goal.
**Execution:** Outline the plan for the team. Use direct, active language (e.g., "Your task is to...", "You will proceed to..."). This plan must be tailored to the specific responsibilities of the specified **Target Role/Sub-Unit**.
**Administration & Logistics:** Detail key resources available to or needed by this team (e.g., equipment, medical support, transport).
**Command & Communications:** Define the command structure relevant to this team. Clearly state who they report to and the primary communication methods they will use.
**Safety:** Reiterate critical safety considerations and procedures for the team. This must include required Personal Protective Equipment (PPE) and emergency actions. **Crucially, tailor the safety advice to the role's Hazard Exposure Vector.** A 'Direct' exposure role needs specific PPE and immediate hazard advice, while a 'Remote' role needs advice on managing information flow and personnel welfare from a distance.

**Length Constraint:** The total word count of the generated content (excluding titles) must be approximately **${wordCount} words**. Adjust the level of detail to match this size constraint.

Generate the response as a well-formatted text report with bold titles.
    `;
};


export const generateSmeacsReport = async (
    settings: LlmSettings,
    hazards: Hazard[],
    level: string,
    agency: string,
    func: string,
    subUnit: string,
    mission: string,
    vector: string,
    wordCount: number,
): Promise<string> => {
    if (!hazards || hazards.length === 0) {
        return "No hazards were provided to generate a SMEACS report.";
    }

    try {
        const prompt = generateSmeacsPrompt(hazards, level, agency, func, subUnit, mission, vector, wordCount);
        return await generateText(settings, { prompt, temperature: 0.3 });

    } catch (error) {
        console.error("Error generating SMEACS report:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to generate SMEACS report: ${error.message}`);
        }
        throw new Error("An unknown error occurred during SMEACS report generation.");
    }
};
