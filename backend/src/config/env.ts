import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  HOST: z.string().min(1).default("127.0.0.1"),

  PORT: z.coerce.number().int().min(1).max(65535).default(3000),

  DATABASE_URL: z.url({
    protocol: /^postgres(ql)?$/,
  }),
  DATABASE_POOL_MIN: z.coerce.number().min(0).default(2),
  DATABASE_POOL_MAX: z.coerce.number().positive().default(10),
  SMTP_HOST: z.string().min(1),

  SMTP_PORT: z.coerce.number().int().min(1).max(65535),

  SMTP_SECURE: z.stringbool(),

  SMTP_FROM: z.string().min(1),

  SMTP_USER: z.string().min(1).optional(),

  SMTP_PASSWORD: z.string().min(1).optional(),

  APP_URL: z.url({
    protocol: /^https?$/,
  }),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  const invalidVariables = result.error.issues.map((issue) => issue.path.join("."));

  throw new Error(`Invalid environment configuration: ${invalidVariables.join(", ")}`);
}

export const env = result.data;

export const isProd = () => env.NODE_ENV === "production";
export const isDev = () => env.NODE_ENV === "development";
export const isTestEnv = () => env.NODE_ENV === "test";
