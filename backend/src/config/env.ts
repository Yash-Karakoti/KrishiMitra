import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

/** Strip spaces/quotes from .env values like `KEY= "value"`. */
function cleanEnvString(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().default(3001),
    JWT_SECRET: z.string().min(8),
    JWT_EXPIRES_IN: z.string().default('7d'),
    DATABASE_URL: z.string().url().or(z.string().startsWith('postgresql://')),
    DIRECT_URL: z
      .string()
      .url()
      .or(z.string().startsWith('postgresql://'))
      .optional(),
    MONGODB_URI: z.string().min(1),
    CORS_ORIGIN: z.string().default('http://localhost:5173'),
    OPENWEATHER_API_KEY: z.string().optional(),
    IMD_API_KEY: z.string().optional(),
    IMD_ACCESS_TOKEN: z.string().optional(),
    IMD_API_EMAIL: z.string().optional(),
    IMD_API_PASSWORD: z.string().optional(),
    DATA_GOV_IN_API_KEY: z.string().optional(),
    DATA_GOV_IN_RESOURCE_URL: z.string().url().optional(),
    GROQ_API_KEY: z.string().optional(),
    GROQ_MODEL: z.string().optional(),
    GEMINI_API_KEY: z.string().optional(),
    GEMINI_MODEL: z.string().optional(),
  })
  .transform((data) => ({
    ...data,
    DIRECT_URL: data.DIRECT_URL ?? data.DATABASE_URL,
    OPENWEATHER_API_KEY: cleanEnvString(data.OPENWEATHER_API_KEY),
    DATA_GOV_IN_API_KEY: cleanEnvString(data.DATA_GOV_IN_API_KEY),
    IMD_API_KEY: cleanEnvString(data.IMD_API_KEY),
    IMD_ACCESS_TOKEN: cleanEnvString(data.IMD_ACCESS_TOKEN),
    JWT_SECRET: cleanEnvString(data.JWT_SECRET) ?? data.JWT_SECRET,
    GROQ_API_KEY: cleanEnvString(data.GROQ_API_KEY),
    GEMINI_API_KEY: cleanEnvString(data.GEMINI_API_KEY),
    GEMINI_MODEL: cleanEnvString(data.GEMINI_MODEL),
  }));

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
    throw new Error('Invalid environment configuration');
  }
  return parsed.data;
}

export const env = loadEnv();