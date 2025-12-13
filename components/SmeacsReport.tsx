import React from 'react';

interface SmeacsReportProps {
    report: string;
}

const SmeacsReport: React.FC<SmeacsReportProps> = ({ report }) => {
    // Split the report into sections based on the bolded titles (e.g., **Situation:**)
    // This regex looks for a newline, potential whitespace, then the **marker to ensure clean splits.
    const sections = report.split(/\n\s*(?=\*\*)/).filter(s => s.trim() !== '');

    return (
        <div className="mt-6 p-5 border border-gray-200 rounded-lg bg-gray-50 shadow-inner">
            <h4 className="text-lg font-bold text-brand-primary mb-4 text-center">
                SMEACS Operational Briefing
            </h4>
            <div className="space-y-4">
                {sections.map((section, index) => {
                    // Find the first colon to separate the title from the content
                    const firstColonIndex = section.indexOf(':');
                    if (firstColonIndex === -1) {
                        return <p key={index}>{section}</p>; // Fallback for malformed sections
                    }

                    // Extract title (e.g., **Situation**) and content
                    const titleRaw = section.substring(0, firstColonIndex).replace(/\*\*/g, '').trim();
                    const content = section.substring(firstColonIndex + 1).trim();

                    return (
                        <div key={index}>
                            <p className="font-semibold text-gray-800">{titleRaw}:</p>
                            <p className="mt-1 text-gray-700 text-sm whitespace-pre-wrap pl-2 border-l-2 border-gray-200">
                                {content}
                            </p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default SmeacsReport;
