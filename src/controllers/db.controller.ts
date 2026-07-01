import type { RequestHandler } from "express";
import { getDbHealth, runReadOnlyQuery } from "../services/db.service";

export const dbHealthController: RequestHandler = async (req, res, next) => {
  try {
    const status = await getDbHealth();
    res.status(200).json({
      success: true,
      data: status,
      meta: {
        requestId: req.requestId ?? "unknown",
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
};

export const dbQueryController: RequestHandler = async (req, res, next) => {
  try {
    const result = await runReadOnlyQuery(req.body);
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
