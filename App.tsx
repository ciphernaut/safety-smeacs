import React, { useState, useCallback } from 'react';
import { analyzeImageForHazards, generateSmeacsReport } from './services/aiService';
import { LlmSettings, loadSettings, saveSettings, clearSettings, settingsProblem, DEFAULT_SETTINGS } from './services/llmSettings';
import SettingsPanel from './components/SettingsPanel';
import { AnalysisResult } from './types';
import ImageUploader from './components/ImageUploader';
import HazardAnalysis from './components/HazardAnalysis';
import Spinner from './components/Spinner';

// Helper function defined outside the component to prevent re-creation on renders
const fileToBase64 = (file: File): Promise<{ base64: string; mimeType: string }> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            const base64 = result.split(',')[1];
            resolve({ base64, mimeType: file.type });
        };
        reader.onerror = (error) => reject(error);
    });
};


const App: React.FC = () => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    
    const [smeacsReport, setSmeacsReport] = useState<string | null>(null);
    const [isGeneratingSmeacs, setIsGeneratingSmeacs] = useState<boolean>(false);
    const [smeacsError, setSmeacsError] = useState<string | null>(null);
    
    // Store base64 and mimeType for PDF generation
    const [imageBase64, setImageBase64] = useState<string | null>(null);
    const [imageMimeType, setImageMimeType] = useState<string | null>(null);

    const [llmSettings, setLlmSettings] = useState<LlmSettings>(loadSettings);
    const [showSettings, setShowSettings] = useState<boolean>(() => settingsProblem(loadSettings()) !== null);
    const settingsMissing = settingsProblem(llmSettings);

    const handleSaveSettings = (settings: LlmSettings) => {
        saveSettings(settings);
        setLlmSettings(settings);
        setShowSettings(false);
    };

    const handleClearSettings = () => {
        clearSettings();
        setLlmSettings({ ...DEFAULT_SETTINGS });
    };

    const handleImageSelect = (file: File) => {
        // Revoke the old object URL to prevent memory leaks, if one exists
        if (imageUrl) {
            URL.revokeObjectURL(imageUrl);
        }

        // Set the new file and create a new object URL for display
        setSelectedFile(file);
        setImageUrl(URL.createObjectURL(file));

        // Reset the state related to any previous analysis, ensuring a clean slate for the new image
        setAnalysisResult(null);
        setError(null);
        setIsLoading(false);
        setSmeacsReport(null);
        setIsGeneratingSmeacs(false);
        setSmeacsError(null);
        setImageBase64(null);
        setImageMimeType(null);
    };

    const handleAnalyzeClick = useCallback(async () => {
        if (!selectedFile) {
            setError("Please select an image first.");
            return;
        }
        if (settingsMissing) {
            setError(settingsMissing);
            setShowSettings(true);
            return;
        }

        setIsLoading(true);
        setError(null);
        setAnalysisResult(null);
        setSmeacsReport(null);
        setSmeacsError(null);

        try {
            const { base64, mimeType } = await fileToBase64(selectedFile);
            setImageBase64(base64);
            setImageMimeType(mimeType);
            
            const result = await analyzeImageForHazards(llmSettings, base64, mimeType);
            setAnalysisResult(result);
        } catch (err: any) {
            setError(err.message || "An unexpected error occurred.");
        } finally {
            setIsLoading(false);
        }
    }, [selectedFile, llmSettings, settingsMissing]);
    
    const handleGenerateSmeacs = useCallback(async (level: string, agency: string, func: string, subUnit: string, mission: string, vector: string, wordCount: number) => {
        if (!analysisResult || !analysisResult.hazards || analysisResult.hazards.length === 0) {
            setSmeacsError("Cannot generate a report without identified hazards.");
            return;
        }
        if (settingsMissing) {
            setSmeacsError(settingsMissing);
            setShowSettings(true);
            return;
        }

        setIsGeneratingSmeacs(true);
        setSmeacsError(null);
        
        // Do not clear the previous report, so the mission can be reused if the user just changes a dropdown
        // setSmeacsReport(null); 

        try {
            const report = await generateSmeacsReport(llmSettings, analysisResult.hazards, level, agency, func, subUnit, mission, vector, wordCount);
            setSmeacsReport(report);
        } catch (err: any) {
            setSmeacsError(err.message || "An unexpected error occurred while generating the SMEACS report.");
        } finally {
            setIsGeneratingSmeacs(false);
        }
    }, [analysisResult, llmSettings, settingsMissing]);


    const handleReset = () => {
        setSelectedFile(null);
        if (imageUrl) {
            URL.revokeObjectURL(imageUrl);
        }
        setImageUrl(null);
        setAnalysisResult(null);
        setError(null);
        setIsLoading(false);
        setSmeacsReport(null);
        setIsGeneratingSmeacs(false);
        setSmeacsError(null);
        setImageBase64(null);
        setImageMimeType(null);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center p-4 sm:p-6 md:p-8">
            {showSettings && (
                <SettingsPanel
                    settings={llmSettings}
                    onSave={handleSaveSettings}
                    onClear={handleClearSettings}
                    onClose={() => setShowSettings(false)}
                />
            )}
            <header className="w-full max-w-5xl mx-auto text-center mb-6">
                <div className="flex justify-end mb-2">
                    <button
                        onClick={() => setShowSettings(true)}
                        className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium shadow-sm ${settingsMissing ? 'border-brand-accent bg-amber-50 text-amber-800' : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'}`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" /></svg>
                        {settingsMissing ? 'Set up AI' : `AI: ${llmSettings.model}`}
                    </button>
                </div>
                <h1 className="text-4xl sm:text-5xl font-extrabold text-brand-primary tracking-tight">
                    Sage AI Hazard Checker
                </h1>
                <p className="mt-2 text-lg text-gray-600">
                    Upload an image to identify potential workplace risks and safety hazards.
                </p>
            </header>

            <main className="w-full max-w-5xl mx-auto bg-white rounded-xl shadow-lg p-6 sm:p-8">
                {!imageUrl ? (
                    <ImageUploader onImageSelect={handleImageSelect} disabled={isLoading} />
                ) : (
                    <div className="flex flex-col items-center">
                        <div className="w-full max-w-lg mb-4 border-2 border-gray-200 rounded-lg overflow-hidden shadow-sm">
                            <img src={imageUrl} alt="Analysis subject" className="w-full h-auto object-contain" />
                        </div>
                        <div className="flex space-x-4">
                            <button
                                onClick={handleAnalyzeClick}
                                disabled={isLoading || isGeneratingSmeacs}
                                className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-brand-secondary hover:bg-brand-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-secondary disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                            >
                                {isLoading ? (
                                    <>
                                        <Spinner />
                                        <span className="ml-2">Analyzing...</span>
                                    </>
                                ) : (
                                    'Analyze Image'
                                )}
                            </button>
                             <button
                                onClick={handleReset}
                                disabled={isLoading || isGeneratingSmeacs}
                                className="px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                            >
                                New Image
                            </button>
                        </div>
                    </div>
                )}
                
                <div className="mt-6">
                    <HazardAnalysis 
                        analysisResult={analysisResult}
                        isLoading={isLoading && !!imageUrl}
                        error={error}
                        imageUploaded={!!imageUrl}
                        onGenerateSmeacs={handleGenerateSmeacs}
                        isGeneratingSmeacs={isGeneratingSmeacs}
                        smeacsReport={smeacsReport}
                        smeacsError={smeacsError}
                        imageBase64={imageBase64}
                        imageMimeType={imageMimeType}
                    />
                </div>
            </main>
             <footer className="w-full max-w-5xl mx-auto text-center mt-8 text-sm text-gray-500">
                <p>&copy; {new Date().getFullYear()} Sage AI Hazard Checker. Uses the AI model you choose in AI settings.</p>
            </footer>
        </div>
    );
};

export default App;