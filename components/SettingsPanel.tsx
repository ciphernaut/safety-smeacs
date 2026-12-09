import React, { useState, useEffect } from 'react';
import { LlmSettings, LlmProvider, PRESETS, DEFAULT_SETTINGS } from '../services/llmSettings';
import { ChromeAiStatus, chromeAiStatus, downloadChromeAiModel } from '../services/chromeAi';

const CHROME_MODEL_LABEL = 'Gemini Nano (on device)';

const chromeStatusText: Record<ChromeAiStatus, string> = {
    unsupported: "This browser doesn't have a built-in AI model. It needs desktop Chrome 148 or later (Chrome on Android and iPhone isn't supported yet).",
    unavailable: "Chrome has a built-in model, but this device can't run it. It needs a GPU with more than 4 GB VRAM (or 16 GB RAM and 4 CPU cores), and 22 GB free disk space.",
    downloadable: 'The model needs a one-off download of a few GB. Use an unmetered connection.',
    downloading: 'The model is downloading…',
    available: 'Ready. Photos and reports stay on this device; nothing is sent to a server.',
};

const ChromeAiSection: React.FC = () => {
    const [status, setStatus] = useState<ChromeAiStatus | null>(null);
    const [progress, setProgress] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => { chromeAiStatus().then(setStatus); }, []);

    const download = async () => {
        setError(null);
        setProgress(0);
        try {
            await downloadChromeAiModel(setProgress);
            setStatus(await chromeAiStatus());
        } catch (e: any) {
            setError(e?.message || 'The download failed.');
        } finally {
            setProgress(null);
        }
    };

    if (!status) return <p className="text-sm text-gray-500">Checking this browser…</p>;
    const ok = status === 'available';
    const canDownload = status === 'downloadable' || status === 'downloading';

    return (
        <div className={`rounded-md border p-3 text-sm ${ok ? 'border-green-300 bg-green-50 text-green-800' : canDownload ? 'border-gray-300 bg-gray-50 text-gray-700' : 'border-amber-300 bg-amber-50 text-amber-800'}`}>
            <p>{chromeStatusText[status]}</p>
            {canDownload && (
                <div className="mt-2 flex items-center gap-3">
                    <button
                        type="button"
                        onClick={download}
                        disabled={progress !== null}
                        className="rounded-md bg-brand-secondary px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-primary disabled:bg-gray-400"
                    >
                        {progress !== null ? 'Downloading…' : 'Download model'}
                    </button>
                    {progress !== null && <span>{Math.round(progress * 100)}%</span>}
                </div>
            )}
            {error && <p className="mt-2 text-red-700">{error}</p>}
            <p className="mt-2 text-xs opacity-80">Smaller than cloud models, so expect simpler hazard lists and shorter briefings.</p>
        </div>
    );
};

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
                            onChange={e => {
                                const provider = e.target.value as LlmProvider;
                                setDraft(d => ({
                                    ...d,
                                    provider,
                                    ...(provider === 'chrome' ? { endpoint: '', model: CHROME_MODEL_LABEL }
                                        : d.model === CHROME_MODEL_LABEL ? { model: '' } : {}),
                                }));
                            }}
                        >
                            <option value="gemini">Google Gemini</option>
                            <option value="openai">OpenAI-compatible (OpenAI, OpenRouter, Ollama, LM Studio…)</option>
                            <option value="chrome">Chrome built-in, on device (no key needed)</option>
                        </select>
                    </div>

                    {draft.provider === 'chrome' ? <ChromeAiSection /> : (<>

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
                    </>)}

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
