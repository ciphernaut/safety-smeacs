// User-supplied model connection settings. Nothing here is baked into the build:
// each user brings their own API key, model and endpoint, stored only in their browser.

export type LlmProvider = 'gemini' | 'openai' | 'chrome';

export interface LlmSettings {
    /** 'gemini' = Google Gemini native API; 'openai' = any OpenAI-compatible /chat/completions API;
     *  'chrome' = the browser's built-in on-device model (Chrome Prompt API), no endpoint or key. */
    provider: LlmProvider;
    /** Base URL of the API. For 'openai' this is the URL that /chat/completions is appended to. Empty = provider default. */
    endpoint: string;
    model: string;
    apiKey: string;
    /** Keep the key in localStorage (survives restarts) rather than sessionStorage (cleared when the tab closes). */
    rememberKey: boolean;
}

export interface LlmPreset {
    label: string;
    provider: LlmProvider;
    endpoint: string;
    model: string;
    needsKey: boolean;
}

export const PRESETS: LlmPreset[] = [
    { label: 'Google Gemini', provider: 'gemini', endpoint: '', model: 'gemini-2.5-flash', needsKey: true },
    { label: 'OpenAI', provider: 'openai', endpoint: 'https://api.openai.com/v1', model: 'gpt-4o-mini', needsKey: true },
    { label: 'OpenRouter', provider: 'openai', endpoint: 'https://openrouter.ai/api/v1', model: 'google/gemini-2.5-flash', needsKey: true },
    { label: 'Chrome built-in (on device)', provider: 'chrome', endpoint: '', model: 'Gemini Nano (on device)', needsKey: false },
    { label: 'Ollama (local)', provider: 'openai', endpoint: 'http://localhost:11434/v1', model: 'qwen2.5vl', needsKey: false },
];

export const DEFAULT_SETTINGS: LlmSettings = {
    provider: PRESETS[0].provider,
    endpoint: PRESETS[0].endpoint,
    model: PRESETS[0].model,
    apiKey: '',
    rememberKey: false,
};

const CONFIG_KEY = 'smeacs.llm.config';
const API_KEY_KEY = 'smeacs.llm.apiKey';

export const loadSettings = (): LlmSettings => {
    try {
        const saved = JSON.parse(localStorage.getItem(CONFIG_KEY) || '{}');
        const apiKey = localStorage.getItem(API_KEY_KEY) ?? sessionStorage.getItem(API_KEY_KEY) ?? '';
        return { ...DEFAULT_SETTINGS, ...saved, apiKey };
    } catch {
        return { ...DEFAULT_SETTINGS };
    }
};

export const saveSettings = (settings: LlmSettings): void => {
    const { apiKey, ...config } = settings;
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    localStorage.removeItem(API_KEY_KEY);
    sessionStorage.removeItem(API_KEY_KEY);
    if (apiKey) {
        (settings.rememberKey ? localStorage : sessionStorage).setItem(API_KEY_KEY, apiKey);
    }
};

export const clearSettings = (): void => {
    localStorage.removeItem(CONFIG_KEY);
    localStorage.removeItem(API_KEY_KEY);
    sessionStorage.removeItem(API_KEY_KEY);
};

/** Returns a reason the settings can't be used yet, or null if they look usable. */
export const settingsProblem = (s: LlmSettings): string | null => {
    if (s.provider === 'chrome') return null;
    if (!s.model.trim()) return 'Choose a model in AI settings.';
    if (s.provider === 'openai' && !s.endpoint.trim()) return 'Enter an API endpoint in AI settings.';
    if (s.provider === 'gemini' && !s.apiKey.trim()) return 'Enter your Gemini API key in AI settings.';
    return null;
};
