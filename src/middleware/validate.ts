import type { RequestHandler } from "express";
import type { ZodTypeAny } from "zod";
import { HttpError } from "../lib/httpError";

interface IValidationSchemas {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
}

export function validate(schemas: IValidationSchemas): RequestHandler {
  return (req, _res, next) => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }

      if (schemas.query) {
        req.query = schemas.query.parse(req.query);
      }

      if (schemas.params) {
        req.params = schemas.params.parse(req.params);
      }

      next();
    } catch (error) {
      next(new HttpError(400, "VALIDATION_ERROR", "Request validation failed", error));
    }
  };
}
