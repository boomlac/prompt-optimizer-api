import dotenv from "dotenv";
dotenv.config();

import { env } from "./config/env";
import { logger } from "./config/logger";
import { createApp } from "./app";

const app = createApp();
app.listen(env.port, () => {
  logger.log("info", "Server started", {
    port: env.port,
    nodeEnv: env.nodeEnv
  });
});
