import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce
    .number()
    .int()
    .min(1)
    .max(65535)
    .default(3001),

  WEB_ORIGIN: z.url().default("http://localhost:3000"),

  DATABASE_URL: z.string().min(1).refine((value) => {
    try {
      const url = new URL(value);

      return ["postgres:", "postgresql:"].includes(
        url.protocol
      );
    } catch {
      return false;
    }
  }, "Invalid PostgreSQL database connection URL"),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  const invalidVariables = result.error.issues.map(
    (issue) => issue.path.join(".")
  );

  throw new Error(
    `Invalid environment configuration: ${invalidVariables.join(", ")}`
  );
}

export const env = result.data;
