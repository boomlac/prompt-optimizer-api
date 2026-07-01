import { Router } from "express";
import { aiRouter } from "./ai.router";
import { dbRouter } from "./db.router";
import { usersRouter } from "./users.router";

export const rootRouter = Router();

rootRouter.use("/api/v1/users", usersRouter);
rootRouter.use("/api/v1/db", dbRouter);
rootRouter.use("/api/v1/ai", aiRouter);
