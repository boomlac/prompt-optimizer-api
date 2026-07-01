import { z } from "zod";

export const summarizeSchema = z.object({
  prompt: z.string().trim().min(1).max(4000),
  maxWords: z.number().int().positive().max(150).optional()
});

export const promptAnalysisSchema = z.object({
  provider: z.string().trim().min(1).max(120),
  model: z.string().trim().min(1).max(120),
  promptText: z.string().trim().min(1).max(4000),
  analysisStep: z.string().trim().min(1).max(120)
});