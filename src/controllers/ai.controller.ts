import type { RequestHandler } from "express";
import { analyzePrompt, summarize } from "../services/ai.service";
import { runPipeline } from "../services/pipeline.service";

export const summarizeController: RequestHandler = async (req, res, next) => {
  try {
    const result = await summarize(req.body);
    res.status(200).json({
      success: true,
      data: result,
      meta: {
        requestId: req.requestId ?? "unknown",
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
};

export const promptAnalysisController: RequestHandler = async (req, res, next) => {
  try {
    const result = await analyzePrompt(req.body);
    res.status(200).json({
      success: true,
      data: result,
      meta: {
        requestId: req.requestId ?? "unknown",
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
}

export const pipelineController: RequestHandler = async (req, res, next) => {
  const input = req.body;

  // Use Server-Sent Events for step-by-step emission
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  

  const emit = (result: any) => {
    res.write(`data: ${JSON.stringify(result)}\n\n`);
  };

  try {
    await runPipeline(input, emit);
    res.write(`event: done\ndata: {}\n\n`);
    res.end();
  } catch (error) {
    res.write(
      `event: error\ndata: ${JSON.stringify({ message: "Pipeline failed" })}\n\n`
    );
    res.end();
  }
};
