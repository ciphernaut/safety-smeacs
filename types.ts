export enum SeverityLevel {
    Low = 'Low',
    Medium = 'Medium',
    High = 'High',
}

export interface Hazard {
    hazard: string;
    description: string;
    severity: SeverityLevel;
    mitigation: string;
}

export interface AnalysisResult {
    hazards: Hazard[];
    requiresOperationalResponse: boolean;
    aiimsSeverityLevel?: 1 | 2 | 3;
}
