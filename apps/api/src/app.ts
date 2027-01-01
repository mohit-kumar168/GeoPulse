import express from "express";
import cors from "cors";
import helmet from "helmet";

import { env } from "./config/env";
import { requestLogger } from "./middleware/request-logger";
import { notFound } from "./middleware/not-found";
import { errorHandler } from "./middleware/error-handler";
import { db } from "../prisma/db";

export const app = express();

// Security
app.disable("x-powered-by");
app.use(requestLogger);
app.use(helmet());

// Cross-origin requests
app.use(
  cors({
    origin: env.WEB_ORIGIN,
    credentials: true,
    exposedHeaders: ["X-Request-ID"],
  })
);

// Request parsing
app.use(express.json({ limit: "1mb" }));

// Health endpoint
app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "geopulse-api",
    timeStamp: new Date().toISOString(),
  })
})

app.get("/ready", async (_req, res) => {
  try {
    const query = db.raw.sql`SELECT 1 AS ok`
      .returnsRow({
        ok: "pg/int4@1",
      })
      .build();

    await db.query(query, {
      signal: AbortSignal.timeout(3000),
    });

    res.status(200).json({
      status: "ready",
      database: "connected",
    });
  } catch {
    res.status(503).json({
      status: "not_ready",
      database: "unavailable",
    });
  }
});

app.use(notFound);
app.use(errorHandler);
