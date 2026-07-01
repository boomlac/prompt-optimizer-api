import type {
  PromptAnalysisRequest,
  PromptAnalysisResponse,
  ISummarizeRequest,
  ISummarizeResult,
  AIServiceResponse,
  StaticAnalysisResult,
  PromptAnalysisObject,
} from "../models/ai.types";
import { enforcePromptGuardrails } from "../helper/ai.guardrails";
import { getAIProvider } from "../ai/provider.factory";
import { countTokens } from "../helper/token-counter";
import { promptAnalysisSystemPrompt } from "../prompts/systemPrompts";
import { cleanAndParseAIResponse } from "../helper/utility";

export async function summarize(input: ISummarizeRequest): Promise<ISummarizeResult> {
  enforcePromptGuardrails(input);

  const maxWords = Math.min(Math.max(input.maxWords ?? 40, 1), 150);
  const startedAt = Date.now();

  const words = input.prompt.trim().split(/\s+/);
  const summary = words.slice(0, maxWords).join(" ");

  return {
    summary,
    usage: {
      inputTokens: countTokens(input.prompt),
      outputTokens: countTokens(summary)
    },
    latencyMs: Date.now() - startedAt
  };
}

export async function analyzePrompt(
  input: PromptAnalysisRequest
): Promise<PromptAnalysisResponse> {
  // enforcePromptGuardrails({ promptText: input.promptText });

  const promptText = input.promptText.trim();
  const staticAnalysis = getStaticAnalysis(promptText);
  const nextStep = input.analysisStep.trim() || "refine";
  const suggestionText = staticAnalysis.suggestions.length > 0
    ? ` Suggested improvements: ${staticAnalysis.suggestions.join(" ")}`
    : "";
  const updatedPrompt =
    promptText +
    (promptText.endsWith(".") ? "" : ".") +
    " Include clear constraints, expected format, and success criteria." +
    suggestionText;

  return {
    promptAnalysis: {
      score: staticAnalysis.score,
      issues: staticAnalysis.issues,
      suggestions: staticAnalysis.suggestions,
      tokenCount: countTokens(promptText),
      suggestedPrompt: updatedPrompt
    },
    updatedPrompt,
    nextStep
  };
}

export async function generateAIResponse(input: PromptAnalysisRequest): Promise<AIServiceResponse> {
  const provider = getAIProvider(input.provider);

  const result = await provider.generate(input);

  return {
    success: true,
    provider: process.env.AI_PROVIDER!,
    data: result
  };
}


export function getStaticAnalysis(promptText: string): StaticAnalysisResult {
  const normalizedPrompt = promptText.trim();
  const words = normalizedPrompt ? normalizedPrompt.split(/\s+/) : [];
  const hasQuestion = normalizedPrompt.includes("?");
  const hasActionVerb = /\b(create|build|generate|explain|list|compare|summarize)\b/i.test(normalizedPrompt);
  const hasConstraints = /\b(under|less than|at most|exactly|format|json|bullet|table|step)\b/i.test(normalizedPrompt);
  const isSpecificLength = words.length >= 8;

  const issues: string[] = [];
  const suggestions: string[] = [];

  if (!isSpecificLength) {
    issues.push("Prompt is too short and may be underspecified.");
    suggestions.push("Add more context, constraints, and desired output format.");
  }

  if (!hasActionVerb) {
    issues.push("Prompt does not clearly state the expected action.");
    suggestions.push("Start with an action verb such as 'summarize', 'generate', or 'explain'.");
  }

  if (!hasConstraints) {
    suggestions.push("Define constraints such as response format, length, or acceptance criteria.");
  }

  if (!hasQuestion) {
    suggestions.push("Consider ending with a direct question to clarify the exact objective.");
  }

  const score = Math.max(1, Math.min(10, 10 - issues.length * 3 + (hasQuestion ? 1 : 0) + (isSpecificLength ? 1 : 0)));

  return {
    score,
    issues,
    suggestions
  };
}

export async function getAIAnalysis(input: PromptAnalysisRequest): Promise<PromptAnalysisObject> {
  const nextStep = input.analysisStep.trim() || "refine";
  const aiPrompt = promptAnalysisSystemPrompt(input.promptText);
  const promptInput = {
    provider: input.provider,
    model: input.model,
    promptText: aiPrompt,
    analysisStep: nextStep
  };
  const aiAnalysisResponse = await generateAIResponse(promptInput);
  console.log("AI Analysis Response:", aiAnalysisResponse);

  const raw = aiAnalysisResponse.data; // the string you showed

  // Remove ```json and ```
  const cleaned = cleanAndParseAIResponse(raw);


  const parsed: PromptAnalysisObject = cleaned as PromptAnalysisObject;
 
  return {
    score: parsed.score,
    metadata: parsed.metadata || {},
    issues: parsed.issues || [],
    suggestions: parsed.suggestions || [],
    tokenCount: countTokens(aiPrompt),
    suggestedPrompt: parsed.suggestedPrompt || ""
  };
}
