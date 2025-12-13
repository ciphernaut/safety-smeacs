import React, { useState, useEffect, useMemo } from 'react';
import { Hazard, SeverityLevel, AnalysisResult } from '../types';
import Spinner from './Spinner';
import SmeacsReport from './SmeacsReport';
import { agencyTypes } from '../aiims/agencies';
import { aiimsFunctions, lookupTable, roleNames } from '../aiims/lookup-table';
import { jsPDF } from 'jspdf';

interface HazardAnalysisProps {
    analysisResult: AnalysisResult | null;
    isLoading: boolean;
    error: string | null;
    imageUploaded: boolean;
    onGenerateSmeacs: (level: string, agency: string, func: string, subUnit: string, mission: string, vector: string, wordCount: number) => void;
    isGeneratingSmeacs: boolean;
    smeacsReport: string | null;
    smeacsError: string | null;
    imageBase64: string | null;
    imageMimeType: string | null;
}

const severityStyles: { [key in SeverityLevel]: { bg: string; text: string; border: string; icon: React.ReactElement } } = {
    [SeverityLevel.High]: {
        bg: 'bg-red-50',
        text: 'text-severity-high',
        border: 'border-severity-high',
        icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>,
    },
    [SeverityLevel.Medium]: {
        bg: 'bg-orange-50',
        text: 'text-severity-medium',
        border: 'border-severity-medium',
        icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.257 3.099c.636-1.21 2.252-1.21 2.888 0l6.294 12.022c.636 1.21-.242 2.71-1.644 2.71H3.607c-1.402 0-2.28-1.5-1.644-2.71L8.257 3.099zM9 13a1 1 0 112 0 1 1 0 01-2 0zm1-4a1 1 0 00-1 1v2a1 1 0 102 0V9a1 1 0 00-1-1z" clipRule="evenodd" /></svg>,
    },
    [SeverityLevel.Low]: {
        bg: 'bg-green-50',
        text: 'text-severity-low',
        border: 'border-severity-low',
        icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>,
    },
};

const HazardCard: React.FC<{ hazard: Hazard }> = ({ hazard }) => {
    const styles = severityStyles[hazard.severity] || severityStyles[SeverityLevel.Low];

    return (
        <div className={`border-l-4 ${styles.border} ${styles.bg} p-4 rounded-md shadow-sm mb-4`}>
            <div className={`flex items-center font-bold text-lg ${styles.text}`}>
                {styles.icon}
                {hazard.hazard} ({hazard.severity})
            </div>
            <p className="mt-2 text-gray-700 text-sm">{hazard.description}</p>
            <div className="mt-3 pt-3 border-t border-gray-200">
                <h4 className="font-semibold text-xs text-gray-600 uppercase">Mitigation</h4>
                <p className="mt-1 text-gray-700 text-sm">{hazard.mitigation}</p>
            </div>
        </div>
    );
};

const HazardAnalysis: React.FC<HazardAnalysisProps> = ({ 
    analysisResult,
    isLoading, 
    error, 
    imageUploaded,
    onGenerateSmeacs,
    isGeneratingSmeacs,
    smeacsReport,
    smeacsError,
    imageBase64,
    imageMimeType,
 }) => {
    const hazards = analysisResult?.hazards ?? null;
    const requiresOperationalResponse = analysisResult?.requiresOperationalResponse ?? false;
    
    const [level, setLevel] = useState('1');
    const [agency, setAgency] = useState(Object.keys(agencyTypes)[0] || '');
    const [func, setFunc] = useState('');
    const [subUnit, setSubUnit] = useState('');
    const [missionText, setMissionText] = useState('');
    const [reportSize, setReportSize] = useState('M');

    useEffect(() => {
        if (analysisResult?.aiimsSeverityLevel) {
            setLevel(String(analysisResult.aiimsSeverityLevel));
        }
    }, [analysisResult]);

    const availableFuncs = useMemo(() => {
        if (!agency || !level) return [];
        const agencyData = lookupTable[agency as keyof typeof lookupTable];
        if (!agencyData) return [];
        return Object.keys(aiimsFunctions).filter(fnKey => {
            const funcData = agencyData[fnKey as keyof typeof agencyData];
            if (funcData) {
                const roles = funcData[`level_${level}` as keyof typeof funcData];
                return roles && Array.isArray(roles) && roles.length > 0;
            }
            return false;
        });
    }, [level, agency]);

    useEffect(() => {
        if (!availableFuncs.includes(func)) {
            setFunc(availableFuncs[0] || '');
        }
    }, [availableFuncs, func]);

    const availableSubUnits = useMemo(() => {
        if (!agency || !level || !func) return [];
        const agencyData = lookupTable[agency as keyof typeof lookupTable];
        if (!agencyData) return [];
        const funcData = agencyData[func as keyof typeof agencyData];
        if (!funcData) return [];
        return funcData[`level_${level}` as keyof typeof funcData] || [];
    }, [level, agency, func]);

    useEffect(() => {
        if (!availableSubUnits.some(roleObj => roleObj.role === subUnit)) {
            setSubUnit(availableSubUnits[0]?.role || '');
        }
    }, [availableSubUnits, subUnit]);

    const getTargetWordCount = (size: string, currentLevel: string) => {
        const baseSizes: Record<string, number> = {
            'S': 100,
            'M': 225,
            'L': 375,
            'XL': 500
        };
        const levelMultipliers: Record<string, number> = {
            '1': 0.75,
            '2': 1.0,
            '3': 1.25
        };

        const base = baseSizes[size] || 225;
        const multiplier = levelMultipliers[currentLevel] || 1.0;
        return Math.round(base * multiplier);
    };

    const handleDownloadPdf = () => {
        if (!smeacsReport || !analysisResult) return;

        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 20;
        const maxLineWidth = pageWidth - (margin * 2);
        let y = 20;

        const addPageIfNeeded = (heightToAdd: number) => {
            if (y + heightToAdd > doc.internal.pageSize.getHeight() - margin) {
                doc.addPage();
                y = 20;
            }
        };

        // Title
        doc.setFontSize(18);
        doc.setFont("helvetica", "bold");
        doc.text("SMEACS Operational Report", margin, y);
        y += 15;

        // a) Operational Briefing Context
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text("A. Operational Briefing Context", margin, y);
        y += 10;

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        
        const contextData = [
            `Severity Level: ${level}`,
            `Agency: ${agencyTypes[agency as keyof typeof agencyTypes] || agency}`,
            `Functional Unit: ${aiimsFunctions[func as keyof typeof aiimsFunctions] || func}`,
            `Role/Sub-unit: ${roleNames[subUnit as keyof typeof roleNames] || subUnit}`,
            `Mission Guidance: ${missionText || "N/A"}`
        ];

        contextData.forEach(text => {
            const splitText = doc.splitTextToSize(text, maxLineWidth);
            addPageIfNeeded(splitText.length * 5);
            doc.text(splitText, margin, y);
            y += (splitText.length * 5) + 2;
        });
        y += 10;

        // b) SMEACS
        addPageIfNeeded(20);
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text("B. SMEACS Briefing", margin, y);
        y += 10;

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        const smeacsLines = doc.splitTextToSize(smeacsReport, maxLineWidth);
        
        smeacsLines.forEach((line: string) => {
            addPageIfNeeded(5);
            // Check for bold headers in plain text like **Situation:**
            if (line.trim().startsWith('**') && line.trim().includes(':')) {
                doc.setFont("helvetica", "bold");
                doc.text(line.replace(/\*\*/g, ''), margin, y);
                doc.setFont("helvetica", "normal");
            } else {
                doc.text(line.replace(/\*\*/g, ''), margin, y);
            }
            y += 5;
        });
        y += 15;

        // c) Empty section for Questions
        addPageIfNeeded(40);
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text("C. Questions", margin, y);
        y += 10;
        doc.setLineWidth(0.1);
        doc.setDrawColor(200);
        doc.rect(margin, y, maxLineWidth, 30); // Empty box for notes
        y += 40;

        // d) Source Image
        if (imageBase64 && imageMimeType) {
            addPageIfNeeded(100); // Estimate image height
            doc.setFontSize(14);
            doc.setFont("helvetica", "bold");
            doc.text("D. Source Image", margin, y);
            y += 10;

            try {
                const imgData = `data:${imageMimeType};base64,${imageBase64}`;
                // Calculate aspect ratio to fit
                const imgProps = doc.getImageProperties(imgData);
                const imgHeight = (imgProps.height * maxLineWidth) / imgProps.width;
                
                // If image is too tall for remaining page, add page
                if (y + imgHeight > doc.internal.pageSize.getHeight() - margin) {
                    doc.addPage();
                    y = 20;
                }
                
                doc.addImage(imgData, 'JPEG', margin, y, maxLineWidth, imgHeight);
                y += imgHeight + 15;
            } catch (e) {
                console.error("Error adding image to PDF", e);
                doc.setFontSize(10);
                doc.setTextColor(150);
                doc.text("[Error loading image]", margin, y);
                y += 10;
            }
        }

        // e) Hazards Identified
        addPageIfNeeded(30);
        doc.setTextColor(0);
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text("E. Hazards Identified", margin, y);
        y += 10;

        if (analysisResult.hazards) {
            analysisResult.hazards.forEach((h, i) => {
                addPageIfNeeded(30);
                
                // Hazard Title
                doc.setFontSize(11);
                doc.setFont("helvetica", "bold");
                doc.text(`${i + 1}. ${h.hazard} (${h.severity})`, margin, y);
                y += 6;

                // Description
                doc.setFontSize(10);
                doc.setFont("helvetica", "normal");
                const desc = `Description: ${h.description}`;
                const descLines = doc.splitTextToSize(desc, maxLineWidth);
                addPageIfNeeded(descLines.length * 5);
                doc.text(descLines, margin, y);
                y += (descLines.length * 5) + 2;

                // Mitigation
                const mit = `Mitigation: ${h.mitigation}`;
                const mitLines = doc.splitTextToSize(mit, maxLineWidth);
                addPageIfNeeded(mitLines.length * 5);
                doc.text(mitLines, margin, y);
                y += (mitLines.length * 5) + 8;
            });
        }

        doc.save("SMEACS_Report.pdf");
    };

    if (!imageUploaded) {
        return (
            <div className="w-full max-w-3xl mx-auto mt-6 text-center text-gray-500">
                Please upload an image to begin the hazard analysis.
            </div>
        );
    }
    
    if (isLoading) {
        return (
            <div className="w-full max-w-3xl mx-auto mt-6 flex flex-col items-center justify-center p-8 bg-white rounded-lg shadow-md">
                <Spinner />
                <p className="mt-4 text-lg font-medium text-brand-primary">Analyzing image for hazards...</p>
                <p className="text-sm text-gray-600">This may take a moment.</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="w-full max-w-3xl mx-auto mt-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                <p className="font-bold">Error</p>
                <p>{error}</p>
            </div>
        );
    }
    
    const renderSmeacsSection = () => (
        <div className="w-full max-w-3xl mx-auto mt-8 pt-6 border-t border-gray-200">
             <h4 className="text-lg font-semibold text-gray-700 mb-2 text-center">Operational Briefing Context</h4>
            <p className="text-sm text-gray-500 mb-4 text-center">
                Provide context to tailor the SMEACS briefing for the responding team.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4 bg-gray-50 p-4 rounded-lg border">
                 <div>
                    <label htmlFor="level" className="block text-sm font-medium text-gray-700">Severity Level</label>
                    <select id="level" value={level} onChange={e => setLevel(e.target.value)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary sm:text-sm rounded-md">
                        <option value="1">Level 1</option>
                        <option value="2">Level 2</option>
                        <option value="3">Level 3</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="agency" className="block text-sm font-medium text-gray-700">Agency</label>
                    <select id="agency" value={agency} onChange={e => setAgency(e.target.value)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary sm:text-sm rounded-md">
                        {Object.entries(agencyTypes).map(([key, name]) => (
                            <option key={key} value={key}>{name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="function" className="block text-sm font-medium text-gray-700">Functional Unit</label>
                    <select id="function" value={func} onChange={e => setFunc(e.target.value)} disabled={availableFuncs.length === 0} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary sm:text-sm rounded-md disabled:bg-gray-200">
                        {availableFuncs.length > 0 ? availableFuncs.map(key => (
                            <option key={key} value={key}>{aiimsFunctions[key as keyof typeof aiimsFunctions]}</option>
                        )) : <option>Not applicable</option>}
                    </select>
                </div>
                 <div>
                    <label htmlFor="sub-unit" className="block text-sm font-medium text-gray-700">Sub-unit / Role</label>
                    <select id="sub-unit" value={subUnit} onChange={e => setSubUnit(e.target.value)} disabled={availableSubUnits.length === 0} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary sm:text-sm rounded-md disabled:bg-gray-200">
                        {availableSubUnits.length > 0 ? availableSubUnits.map(roleObj => (
                            <option key={roleObj.role} value={roleObj.role}>{roleNames[roleObj.role as keyof typeof roleNames] || roleObj.role}</option>
                        )) : <option>Not applicable</option>}
                    </select>
                </div>
            </div>

            <div className="mb-4 bg-gray-50 p-4 rounded-lg border">
                <div className="mb-3">
                    <label htmlFor="report-size" className="block text-sm font-medium text-gray-700">Report Detail Level</label>
                    <div className="flex items-center space-x-4 mt-2">
                        {['S', 'M', 'L', 'XL'].map((size) => (
                            <label key={size} className="inline-flex items-center cursor-pointer">
                                <input
                                    type="radio"
                                    name="reportSize"
                                    value={size}
                                    checked={reportSize === size}
                                    onChange={(e) => setReportSize(e.target.value)}
                                    className="form-radio h-4 w-4 text-brand-primary focus:ring-brand-secondary border-gray-300"
                                />
                                <span className="ml-2 text-gray-700 text-sm font-medium">
                                    {size === 'S' && 'Small (Concise)'}
                                    {size === 'M' && 'Medium (Standard)'}
                                    {size === 'L' && 'Large (Detailed)'}
                                    {size === 'XL' && 'Extra Large (Comprehensive)'}
                                </span>
                            </label>
                        ))}
                    </div>
                </div>

                <label htmlFor="mission" className="block text-sm font-medium text-gray-700 mt-4">Mission Guidance (Optional)</label>
                <textarea
                    id="mission"
                    rows={3}
                    value={missionText}
                    onChange={e => setMissionText(e.target.value)}
                    className="mt-1 shadow-sm focus:ring-brand-secondary focus:border-brand-secondary block w-full sm:text-sm border border-gray-300 rounded-md"
                    placeholder="e.g., Secure the area and mitigate identified hazards to ensure personnel safety."
                ></textarea>
                 <p className="mt-2 text-xs text-gray-500">Provide a mission, or the AI will generate one based on the situation.</p>
            </div>

            <div className="text-center flex flex-col sm:flex-row justify-center gap-4">
                 <button
                    onClick={() => {
                        const selectedRoleObj = availableSubUnits.find(r => r.role === subUnit);
                        const vector = selectedRoleObj ? selectedRoleObj.vector : 'Unknown';
                        const wordCount = getTargetWordCount(reportSize, level);
                        onGenerateSmeacs(level, agency, func, subUnit, missionText, vector, wordCount);
                    }}
                    disabled={isGeneratingSmeacs || availableSubUnits.length === 0}
                    className="inline-flex items-center justify-center px-5 py-2.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-brand-primary hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                    {isGeneratingSmeacs ? (
                        <>
                            <Spinner />
                            <span className="ml-2">Generating SMEACS...</span>
                        </>
                    ) : (
                        'Generate SMEACS Briefing'
                    )}
                </button>

                {smeacsReport && (
                    <button
                        onClick={handleDownloadPdf}
                        className="inline-flex items-center justify-center px-5 py-2.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Download PDF
                    </button>
                )}
            </div>

            {isGeneratingSmeacs && (
                <div className="mt-4 text-center text-gray-600">
                    <p>Creating operational briefing (~{getTargetWordCount(reportSize, level)} words)...</p>
                </div>
            )}
            
            {smeacsError && (
                 <div className="w-full max-w-3xl mx-auto mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                    <p className="font-bold">SMEACS Error</p>
                    <p>{smeacsError}</p>
                </div>
            )}

            {smeacsReport && <SmeacsReport report={smeacsReport} />}
        </div>
    );
    
    const renderPostAnalysis = () => {
        if (!hazards || hazards.length === 0) return null;

        if (requiresOperationalResponse) {
            return renderSmeacsSection();
        }

        return (
            <div className="w-full max-w-3xl mx-auto mt-6 p-4 bg-blue-50 border-l-4 border-blue-400 text-blue-800 rounded-lg shadow-sm">
                <h4 className="font-semibold">Standard Procedures Recommended</h4>
                <p className="text-sm mt-1">The identified hazards can be addressed with standard safety procedures and do not require a formal operational briefing.</p>
            </div>
        );
    }

    if (hazards && hazards.length > 0) {
        return (
            <div className="w-full max-w-3xl mx-auto mt-6">
                 <h3 className="text-xl font-semibold text-gray-800 mb-4">Analysis Results</h3>
                {hazards.map((h, index) => (
                    <HazardCard key={index} hazard={h} />
                ))}
                {renderPostAnalysis()}
            </div>
        );
    }
    
    if (hazards && hazards.length === 0) {
        return (
             <div className="w-full max-w-3xl mx-auto mt-6 p-6 bg-green-50 border-l-4 border-green-500 text-green-800 rounded-lg shadow-sm">
                <div className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <p className="font-semibold">No significant hazards were identified in the image.</p>
                </div>
            </div>
        );
    }

    return null;
};

export default HazardAnalysis;