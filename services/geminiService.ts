import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, Hazard } from '../types';
import { agencyTypes } from "../aiims/agencies";
import { aiimsFunctions, lookupTable, roleNames } from "../aiims/lookup-table";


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
    base64Image: string,
    mimeType: string
): Promise<AnalysisResult> => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        const imagePart = {
            inlineData: {
                data: base64Image,
                mimeType,
            },
        };

        const textPart = {
            text: HAZARD_ANALYSIS_PROMPT,
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseMimeType: 'application/json',
                responseSchema: analysisResponseSchema,
                temperature: 0.2,
            },
        });

        const jsonText = response.text.trim();
        const result: { hazards: Hazard[], requires_operational_response: boolean, aiims_severity_level: 1 | 2 | 3 } = JSON.parse(jsonText);
        
        return {
            hazards: result.hazards,
            requiresOperationalResponse: result.requires_operational_response,
            aiimsSeverityLevel: result.aiims_severity_level,
        };

    } catch (error) {
        console.error("Error analyzing image with Gemini API:", error);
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
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = generateSmeacsPrompt(hazards, level, agency, func, subUnit, mission, vector, wordCount);

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.3,
            }
        });

        return response.text;

    } catch (error) {
        console.error("Error generating SMEACS report with Gemini API:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to generate SMEACS report: ${error.message}`);
        }
        throw new Error("An unknown error occurred during SMEACS report generation.");
    }
};