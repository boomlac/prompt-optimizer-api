import type { RequestHandler } from "express";
import { HttpError } from "../lib/httpError";

export const notFoundMiddleware: RequestHandler = (_req, _res, next) => {
  next(new HttpError(404, "NOT_FOUND", "Route not found"));
};
