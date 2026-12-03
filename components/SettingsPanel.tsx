import React, { useState } from 'react';
import { LlmSettings, LlmProvider, PRESETS, DEFAULT_SETTINGS } from '../services/llmSettings';

interface SettingsPanelProps {
    settings: LlmSettings;
    onSave: (settings: LlmSettings) => void;
    onClear: () => void;
    onClose: () => void;
}

const inputClass = 'mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-secondary focus:outline-none focus:ring-1 focus:ring-brand-secondary';
const labelClass = 'block text-sm font-medium text-gray-700';

const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onSave, onClear, onClose }) => {
    const [draft, setDraft] = useState<LlmSettings>(settings);
    const [showKey, setShowKey] = useState(false);

    const update = <K extends keyof LlmSettings>(key: K, value: LlmSettings[K]) =>
        setDraft(d => ({ ...d, [key]: value }));

    const applyPreset = (label: string) => {
        const preset = PRESETS.find(p => p.label === label);
        if (preset) setDraft(d => ({ ...d, provider: preset.provider, endpoint: preset.endpoint, model: preset.model }));
    };

    const endpointPlaceholder = draft.provider === 'gemini'
        ? 'Leave blank for Google’s default'
        : 'e.g. https://api.openai.com/v1';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="settings-title"
                className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
                onClick={e => e.stopPropagation()}
            >
                <h2 id="settings-title" className="text-xl font-bold text-brand-primary">AI settings</h2>
                <p className="mt-1 text-sm text-gray-600">
                    Use your own API key and model. They stay in this browser and are sent only to the endpoint below.
                </p>

                <form
                    className="mt-4 space-y-4"
                    onSubmit={e => { e.preventDefault(); onSave(draft); }}
                >
                    <div>
                        <label className={labelClass} htmlFor="preset">Quick fill</label>
                        <select id="preset" className={inputClass} defaultValue="" onChange={e => applyPreset(e.target.value)}>
                            <option value="" disabled>Choose a provider…</option>
                            {PRESETS.map(p => <option key={p.label} value={p.label}>{p.label}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className={labelClass} htmlFor="provider">API type</label>
                        <select
                            id="provider"
                            className={inputClass}
                            value={draft.provider}
                            onChange={e => update('provider', e.target.value as LlmProvider)}
                        >
                            <option value="gemini">Google Gemini</option>
                            <option value="openai">OpenAI-compatible (OpenAI, OpenRouter, Ollama, LM Studio…)</option>
                        </select>
                    </div>

                    <div>
                        <label className={labelClass} htmlFor="endpoint">Endpoint</label>
                        <input
                            id="endpoint"
                            type="url"
                            className={inputClass}
                            placeholder={endpointPlaceholder}
                            value={draft.endpoint}
                            onChange={e => update('endpoint', e.target.value)}
                            required={draft.provider === 'openai'}
                        />
                    </div>

                    <div>
                        <label className={labelClass} htmlFor="model">Model</label>
                        <input
                            id="model"
                            className={inputClass}
                            placeholder="e.g. gemini-2.5-flash"
                            value={draft.model}
                            onChange={e => update('model', e.target.value)}
                            required
                        />
                        <p className="mt-1 text-xs text-gray-500">Hazard analysis needs a model that accepts images.</p>
                    </div>

                    <div>
                        <label className={labelClass} htmlFor="apiKey">API key</label>
                        <div className="flex gap-2">
                            <input
                                id="apiKey"
                                type={showKey ? 'text' : 'password'}
                                autoComplete="off"
                                className={inputClass}
                                placeholder={draft.provider === 'openai' ? 'Optional for local servers' : ''}
                                value={draft.apiKey}
                                onChange={e => update('apiKey', e.target.value)}
                                required={draft.provider === 'gemini'}
                            />
                            <button
                                type="button"
                                className="mt-1 rounded-md border border-gray-300 px-3 text-sm text-gray-700 hover:bg-gray-50"
                                onClick={() => setShowKey(s => !s)}
                            >
                                {showKey ? 'Hide' : 'Show'}
                            </button>
                        </div>
                        <label className="mt-2 flex items-center gap-2 text-sm text-gray-700">
                            <input
                                type="checkbox"
                                checked={draft.rememberKey}
                                onChange={e => update('rememberKey', e.target.checked)}
                            />
                            Remember key on this device
                        </label>
                        <p className="mt-1 text-xs text-gray-500">
                            If unticked, the key is forgotten when you close this tab. Don't tick it on a shared computer.
                        </p>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                        <button
                            type="button"
                            className="text-sm text-red-600 hover:underline"
                            onClick={() => { onClear(); setDraft({ ...DEFAULT_SETTINGS }); }}
                        >
                            Forget all settings
                        </button>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                onClick={onClose}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="rounded-md bg-brand-secondary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary"
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SettingsPanel;
