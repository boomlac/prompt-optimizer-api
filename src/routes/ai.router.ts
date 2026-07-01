import { Router } from "express";
import { validate } from "../middleware/validate";
import { pipelineController, promptAnalysisController, summarizeController } from "../controllers/ai.controller";
import { promptAnalysisSchema, summarizeSchema } from "../helper/ai.validation";

export const aiRouter = Router();

aiRouter.post("/summarize", validate({ body: summarizeSchema }), summarizeController);
// aiRouter.post("/prompt-analysis", validate({ body: promptAnalysisSchema }), promptAnalysisController);

aiRouter.post("/prompt-analysis", validate({ body: promptAnalysisSchema }), pipelineController);
