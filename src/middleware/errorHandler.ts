import type { ErrorRequestHandler } from "express";
import { logger } from "../config/logger";
import { HttpError } from "../lib/httpError";

export const errorHandlerMiddleware: ErrorRequestHandler = (error, req, res, _next) => {
  const requestId = req.requestId ?? "unknown";

  if (error instanceof HttpError) {
    logger.log("warn", "Request failed", {
      requestId,
      code: error.code,
      statusCode: error.statusCode
    });

    res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details
      },
      meta: {
        requestId,
        timestamp: new Date().toISOString()
      }
    });
    return;
  }

  logger.log("error", "Unhandled request error", {
    requestId,
    message: error instanceof Error ? error.message : "Unknown error"
  });

  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred"
    },
    meta: {
      requestId,
      timestamp: new Date().toISOString()
    }
  });
};
