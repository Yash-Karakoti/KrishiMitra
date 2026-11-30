import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { geminiGenerateContent } from './geminiClient.js';

export type AdvisoryLanguage = 'en' | 'hi' | 'pa' | 'regional';

function buildSystemPrompt(language: AdvisoryLanguage): string {
  const base =
    'You are KrishiMitra, an agricultural advisor for Indian farmers. Provide concise, actionable, safety-first crop advisory using Integrated Pest Management (IPM) with cultural, biological, and chemical (as last resort) measures. Include bullets for: What to check, Immediate steps, Prevention, and If severity is high. Keep response under 200 words.';
  switch (language) {
    case 'hi':
      return `${base} उत्तर हिंदी में दें। सरल भाषा का उपयोग करें।`;
    case 'pa':
      return `${base} ਜਵਾਬ ਪੰਜਾਬੀ ਵਿੱਚ ਦਿਓ। ਸੌਖੀ ਭਾਸ਼ਾ ਵਰਤੋਂ।`;
    default:
      return `${base} Answer in English in simple terms.`;
  }
}

async function callGroq(system: string, userContent: string): Promise<string> {
  if (!env.GROQ_API_KEY) {
    throw new AppError('GROQ_API_KEY not configured', 503);
  }

  /** @see https://console.groq.com/docs/deprecations */
  const retiredGroq = new Set([
    'llama-3.1-8b-instant',
    'llama-3.1-70b-versatile',
    'llama-3.3-70b-versatile',
    'mixtral-8x7b-32768',
  ]);
  const groqCandidates = [
    'openai/gpt-oss-120b',
    'qwen/qwen3.8-27b',
    'openai/gpt-oss-20b',
  ];
  const models = [
    ...new Set(
      [
        env.GROQ_MODEL && !retiredGroq.has(env.GROQ_MODEL) ? env.GROQ_MODEL : undefined,
        ...groqCandidates,
      ].filter((m): m is string => !!m)
    ),
  ];
  if (env.GROQ_MODEL && retiredGroq.has(env.GROQ_MODEL)) {
    console.warn(
      `GROQ_MODEL=${env.GROQ_MODEL} is decommissioned; trying ${models[0] ?? groqCandidates[0]}`
    );
  }

  let lastErr: unknown;
  for (const model of models) {
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: userContent },
          ],
          temperature: 0.6,
          max_tokens: 512,
        }),
      });
      const data = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
        error?: { message?: string };
      };
      if (!res.ok) throw new Error(data.error?.message ?? `HTTP ${res.status}`);
      const text = data.choices?.[0]?.message?.content?.replaceAll('*', '') ?? '';
      if (!text) throw new Error('Empty Groq response');
      return text;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

async function callGeminiText(system: string, userContent: string): Promise<string> {
  const { text } = await geminiGenerateContent({
    parts: [{ text: `${system}\n\nUser query: ${userContent}` }],
    generationConfig: { temperature: 0.6, maxOutputTokens: 512 },
    modelPreference: 'text',
  });
  return text;
}

export async function generateAdvisory(
  language: AdvisoryLanguage,
  userContent: string
): Promise<{ reply: string; provider: string }> {
  const system = buildSystemPrompt(language);
  let groqFailure: string | undefined;
  if (env.GROQ_API_KEY) {
    try {
      const reply = await callGroq(system, userContent);
      return { reply, provider: 'groq' };
    } catch (err) {
      groqFailure = err instanceof Error ? err.message : String(err);
      console.warn('Groq advisory failed, falling back to Gemini:', groqFailure);
    }
  }
  try {
    const reply = await callGeminiText(system, userContent);
    if (!reply) {
      throw new AppError('Gemini returned an empty advisory response', 502);
    }
    return { reply, provider: 'gemini' };
  } catch (err) {
    const geminiMsg = err instanceof Error ? err.message : String(err);
    const parts = [geminiMsg];
    if (groqFailure) parts.push(`Groq: ${groqFailure}`);
    throw new AppError(parts.join(' | '), err instanceof AppError ? err.statusCode : 502);
  }
}