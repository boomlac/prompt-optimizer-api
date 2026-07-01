import cors from "cors";
import express from "express";
import helmet from "helmet";
import { authMiddleware } from "./middleware/auth";
import { errorHandlerMiddleware } from "./middleware/errorHandler";
import { notFoundMiddleware } from "./middleware/notFound";
import { requestIdMiddleware } from "./middleware/requestId";
import { healthRouter } from "./routes/health.router";
import { rootRouter } from "./routes/root.router";

export function createApp() {
  const app = express();

  app.use(requestIdMiddleware);
  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: "1mb" }));

  app.use(healthRouter);

  app.use(authMiddleware);
  app.use(rootRouter);

  app.use(notFoundMiddleware);
  app.use(errorHandlerMiddleware);

  return app;
}
