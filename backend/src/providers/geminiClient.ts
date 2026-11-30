import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

/** gemini-1.5 / 2.0 families are shut down on AI Studio — use Gemini 4 daily drivers. */
const DEFAULT_GEMINI_MODELS = [
  'gemini-4-hydrogen',
  'gemini-4-carbon',
  'gemini-4-argon',
  'gemini-4-neon',
  'gemini-3.5-flash-lite',
];

const API_VERSIONS = ['v1beta', 'v1'] as const;

export type GeminiPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } };

const RETIRED_GEMINI_PATTERN =
  /^(gemini-1\.5|gemini-2\.0|gemini-2\.5|models\/gemini-1\.5)/i;

function modelsFromEnv(
  override: string | undefined,
  defaults: string[]
): string[] {
  const raw = override?.trim();
  if (!raw) return defaults;
  const fromEnv = raw
    .split(',')
    .map((m) => m.trim().replace(/^models\//, ''))
    .filter(Boolean);
  const live = fromEnv.filter((m) => !RETIRED_GEMINI_PATTERN.test(m));
  if (live.length < fromEnv.length) {
    console.warn(
      'GEMINI_MODEL includes retired IDs (e.g. gemini-1.5-flash); using Gemini 4 defaults.'
    );
  }
  return [...new Set([...live, ...defaults])];
}

async function callOneModel(
  model: string,
  apiVersion: (typeof API_VERSIONS)[number],
  parts: GeminiPart[],
  generationConfig: Record<string, unknown>
): Promise<{ text: string; model: string }> {
  if (!env.GEMINI_API_KEY) {
    throw new AppError('GEMINI_API_KEY is not configured on the server', 503);
  }

  const url = `https://generativelanguage.googleapis.com/${apiVersion}/models/${model}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig,
    }),
  });

  const bodyText = await res.text();
  if (!res.ok) {
    const hint =
      res.status === 404
        ? `Set GEMINI_MODEL in backend/.env (e.g. gemini-4-hydrogen). See https://aistudio.google.com/docs/models`
        : res.status === 400 && bodyText.includes('API key')
          ? 'Use an AI Studio key from https://aistudio.google.com/apikey (starts with AIza).'
          : '';
    const err = new AppError(
      `Gemini HTTP ${res.status} (${apiVersion}/${model})${hint ? `: ${hint}` : ''}: ${bodyText.slice(0, 180)}`,
      502
    );
    (err as AppError & { tryNextModel?: boolean }).tryNextModel =
      res.status === 404 || res.status === 429 || res.status === 503;
    throw err;
  }

  const data = JSON.parse(bodyText) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  return { text, model };
}

export async function geminiGenerateContent(options: {
  parts: GeminiPart[];
  generationConfig?: Record<string, unknown>;
  /** Kept for callers; text and vision share the same multimodal Gemini 4 models. */
  modelPreference?: 'text' | 'vision';
}): Promise<{ text: string; model: string }> {
  const models = modelsFromEnv(env.GEMINI_MODEL, DEFAULT_GEMINI_MODELS);
  const generationConfig = options.generationConfig ?? {};

  let lastErr: unknown;
  for (const model of models) {
    for (const apiVersion of API_VERSIONS) {
      try {
        return await callOneModel(model, apiVersion, options.parts, generationConfig);
      } catch (err) {
        lastErr = err;
        if (
          err instanceof AppError &&
          (err as AppError & { tryNextModel?: boolean }).tryNextModel
        ) {
          console.warn(`Gemini ${apiVersion}/${model} busy or unavailable, trying next…`);
          continue;
        }
        throw err;
      }
    }
  }

  throw new AppError(
    lastErr instanceof Error
      ? `All Gemini models failed. Last error: ${lastErr.message}. Create a key at https://aistudio.google.com/apikey (AI Studio, not Vertex-only).`
      : 'All Gemini models failed',
    502
  );
}