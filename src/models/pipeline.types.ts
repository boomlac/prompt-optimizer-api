import type { PromptAnalysisObject, PromptAnalysisRequest, PromptAnalysisResponse } from "./ai.types";

export interface PipelineContext {
  input: PromptAnalysisRequest;
  data: Record<string, PromptAnalysisResponse>;
}

export interface PipelineStepResult {
  stepName: string;
  status: "begin" | "success" | "error";
  promptAnalysis?: PromptAnalysisObject;
  error?: any;
}

export type PipelineStep = (ctx: PipelineContext) => Promise<PipelineStepResult>;
