// Chrome's built-in on-device model (Gemini Nano) via the Prompt API (`LanguageModel`).
// Web pages: desktop Chrome 148+ on capable hardware. We feature-detect rather than sniffing the
// platform, so other browsers or Chrome for Android pick it up automatically if they add the API.
// Docs: https://developer.chrome.com/docs/ai/prompt-api

export type ChromeAiStatus = 'unsupported' | 'unavailable' | 'downloadable' | 'downloading' | 'available';

const getLanguageModel = (): any => (globalThis as any).LanguageModel;

export const isChromeAiSupported = (): boolean => typeof getLanguageModel() !== 'undefined';

const sessionOptions = (withImage: boolean) => ({
    expectedInputs: [{ type: 'text', languages: ['en'] }, ...(withImage ? [{ type: 'image' }] : [])],
    expectedOutputs: [{ type: 'text', languages: ['en'] }],
});

/** Model status for the hazard-analysis use case (text + image in, text out). */
export const chromeAiStatus = async (): Promise<ChromeAiStatus> => {
    const LM = getLanguageModel();
    if (!LM) return 'unsupported';
    try {
        return await LM.availability(sessionOptions(true));
    } catch {
        return 'unavailable';
    }
};

/**
 * Download the model (if needed). Must be called from a user gesture such as a button click,
 * because Chrome requires user activation to start the download.
 */
export const downloadChromeAiModel = async (onProgress: (fraction: number) => void): Promise<void> => {
    const LM = getLanguageModel();
    if (!LM) throw new Error('This browser has no built-in AI model.');
    const session = await LM.create({
        ...sessionOptions(true),
        monitor(m: EventTarget) {
            m.addEventListener('downloadprogress', (e: any) => onProgress(e.loaded));
        },
    });
    session.destroy();
};

const base64ToBlob = (base64: string, mimeType: string): Blob => {
    const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
    return new Blob([bytes], { type: mimeType });
};

export const generateWithChromeAi = async (req: {
    prompt: string;
    image?: { base64: string; mimeType: string };
    jsonSchema?: object;
}): Promise<string> => {
    const LM = getLanguageModel();
    if (!LM) {
        throw new Error("This browser has no built-in AI model. It needs desktop Chrome 148 or later; choose another provider in AI settings.");
    }
    const options = sessionOptions(!!req.image);
    const status: ChromeAiStatus = await LM.availability(options);
    if (status === 'unavailable') {
        throw new Error("Chrome's built-in model can't run on this device (it needs a GPU with more than 4 GB VRAM, or 16 GB RAM, and 22 GB free disk). Choose another provider in AI settings.");
    }
    if ((status === 'downloadable' || status === 'downloading') && !(navigator as any).userActivation?.isActive) {
        throw new Error("Chrome's built-in model hasn't been downloaded yet. Open AI settings and click \"Download model\".");
    }

    const session = await LM.create(options);
    try {
        const content: any[] = [];
        if (req.image) content.push({ type: 'image', value: base64ToBlob(req.image.base64, req.image.mimeType) });
        content.push({ type: 'text', value: req.prompt });
        return await session.prompt(
            [{ role: 'user', content }],
            req.jsonSchema ? { responseConstraint: req.jsonSchema } : undefined,
        );
    } catch (e: any) {
        if (e?.name === 'QuotaExceededError') {
            throw new Error("The request is too long for Chrome's built-in model. Try a shorter target length, or another provider.");
        }
        throw e;
    } finally {
        session.destroy();
    }
};
