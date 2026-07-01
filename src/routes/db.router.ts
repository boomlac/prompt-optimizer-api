import { Router } from "express";
import { z } from "zod";
import { validate } from "../middleware/validate";
import { dbHealthController, dbQueryController } from "../controllers/db.controller";

const querySchema = z.object({
  sql: z.string().min(1).max(2000),
  params: z.array(z.unknown()).max(50).default([])
});

export const dbRouter = Router();

dbRouter.get("/health", dbHealthController);
dbRouter.post("/query", validate({ body: querySchema }), dbQueryController);
