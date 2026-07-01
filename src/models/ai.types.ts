export interface IPromptInput {
  prompt: string;
}

export interface IPromptAnalysisInput {
  promptText: string;
}

export interface ISummarizeRequest extends IPromptInput {
  maxWords?: number;
}

export interface ISummarizeResult {
  summary: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
  };
  latencyMs: number;
}

export interface PromptAnalysisObject {
  score?: number;
  issues?: string[];
  suggestions?: string[];
  metadata?: PromptAnalysisMeta;
  tokenCount?: number;
  suggestedPrompt: string;
}

export interface PromptAnalysisMeta {
  [key: string]: unknown;
}

export interface PromptAnalysisRequest {
  provider: string;
  model: string;
  promptText: string;
  analysisStep: string;
}

export interface PromptAnalysisResponse {
  promptAnalysis: PromptAnalysisObject;
  updatedPrompt: string;
  nextStep: string;
}

export interface PromptAnalysisApiResponse {
  promptAnalysis?: PromptAnalysisObject;
  updatedPrompt?: string;
  nextPrompt?: string;
  nextStep?: string;
}

export interface AIServiceResponse {
  success: boolean;
  provider: string;
  data: any;
}

// src/providers/types/ai-provider.interface.ts
export interface AIProvider {
  generate(prompt: PromptAnalysisRequest): Promise<any>;
}

export interface StaticAnalysisResult {
  score: number;
  issues: string[];
  suggestions: string[];
}