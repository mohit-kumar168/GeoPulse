import { app } from "./app";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { db } from "../prisma/db";

const host =
  env.NODE_ENV === "production"
    ? "0.0.0.0"
    : "127.0.0.1";

const server = app.listen(env.PORT, host, () => {
  logger.info(
    {
      port: env.PORT,
      host,
    },
    "GeoPulse API started"
  );
});

let isShuttingDown = false;

function shutdown(signal: string) {
  if (isShuttingDown) return;

  isShuttingDown = true;

  logger.info({ signal }, "Graceful shutdown started");

  const timeout = setTimeout(() => {
    logger.error("Graceful shutdown timed out");
    process.exit(1);
  }, 10_000);

  timeout.unref();

  server.close(async (error) => {
    try {
      await db.close();

      if (error) {
        throw error;
      }

      logger.info("Graceful shutdown completed");
      process.exitCode = 0;
    } catch {
      logger.error("Shutdown failed");
      process.exitCode = 1;
    } finally {
      clearTimeout(timeout);
    }
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
