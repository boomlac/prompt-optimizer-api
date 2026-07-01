import { countTokens } from "../helper/token-counter";
import { PipelineContext, PipelineStep, PipelineStepResult } from "../models/pipeline.types";
import { getAIAnalysis, getStaticAnalysis } from "./ai.service";
import type { PromptAnalysisMeta, PromptAnalysisObject, PromptAnalysisRequest, PromptAnalysisResponse } from "../models/ai.types";

function buildPromptAnalysis(
    suggestions: string[],
    issues: string[],
    score: number,
    meta?: PromptAnalysisMeta,
    tokenCount?: number,
    suggestedPrompt?:string
): PromptAnalysisObject {
    return {
        score,
        issues,
        suggestions,
        // provider: input.provider,
        // model: input.model,
        tokenCount: tokenCount,
        metadata: meta,
        suggestedPrompt: suggestedPrompt || ""
    };
}

export async function runPipeline(
    initialInput: PromptAnalysisRequest,
    emit: (result: PipelineStepResult) => void
): Promise<PipelineContext> {
    const steps = [tokenCounting, staticAnalysis, deepAnalysis];
    const ctx: PipelineContext = {
        input: initialInput,
        data: {}
    };

    for (const step of steps) {

        try {
            emit({
                stepName: step.name || "unknown_step",
                status: "begin"
            });
            const result = await step(ctx);
            // combinedAnalysis.push(result.promptAnalysis || undefined);
            // // merge result into context.data if needed
            // if (result.promptAnalysis) {
            //     ctx.data[result.stepName] = result.promptAnalysis;
            // }

            // emit step result
            emit({
                stepName: result.stepName,
                status: result.status,
                promptAnalysis: result.promptAnalysis // emit the latest analysis
            });
        } catch (error) {
            const errResult: PipelineStepResult = {
                stepName: step.name || "unknown_step",
                status: "error",
                error
            };

            emit(errResult);
            // decide: stop or continue; here we stop
            break;
        }
    }

    return ctx;
}

const tokenCounting: PipelineStep = async (ctx: PipelineContext): Promise<PipelineStepResult> => {
    const tokens = countTokens(ctx.input.promptText);
    // const analysis = getStaticAnalysis(ctx.input.promptText);
    // const suggestions = [...analysis.suggestions, `Current prompt token count is ${tokens}.`];
    const payload = buildPromptAnalysis(
        [],
        [],
        0,
        {},
        tokens
    );

    return {
        stepName: "tokenCounting",
        status: "success",
        promptAnalysis: payload
    };
};

const staticAnalysis: PipelineStep = async (ctx: PipelineContext): Promise<PipelineStepResult> => {
    const analysis = getStaticAnalysis(ctx.input.promptText);
    const payload = buildPromptAnalysis(
        analysis.suggestions,
        analysis.issues,
        analysis.score
    );

    return {
        stepName: "staticAnalysis",
        status: "success",
        promptAnalysis: payload
    };
};

const deepAnalysis: PipelineStep = async (ctx: PipelineContext): Promise<PipelineStepResult> => {
    try {
        const promptAnalysis = await getAIAnalysis(ctx.input);
        const payload = buildPromptAnalysis(
            promptAnalysis?.suggestions || [],
            promptAnalysis?.issues || [],
            promptAnalysis?.score || 0,
            promptAnalysis?.metadata,
            promptAnalysis?.tokenCount,
            promptAnalysis?.suggestedPrompt
        );
        return {
            stepName: "deepAnalysis",
            status: "success",
            promptAnalysis: payload
        };
    } catch (error) {
        return {
            stepName: "deepAnalysis",
            status: "error",
            error
        };
    }
};
