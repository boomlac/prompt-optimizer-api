import type { RequestHandler } from "express";
import { env } from "../config/env";
import { HttpError } from "../lib/httpError";

export const authMiddleware: RequestHandler = (req, _res, next) => {
  const apiKey = req.header("x-api-key");

  if (!apiKey || apiKey !== env.apiKey) {
    next(new HttpError(401, "UNAUTHORIZED", "Missing or invalid API key"));
    return;
  }

  next();
};
