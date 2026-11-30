import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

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

  const models = [
    env.GROQ_MODEL ?? 'llama-3.1-8b-instant',
    'llama-3.1-8b-instant',
    'mixtral-8x7b-32768',
  ];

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
  if (!env.GEMINI_API_KEY) {
    throw new AppError('GEMINI_API_KEY not configured', 503);
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${env.GEMINI_API_KEY}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `${system}\n\nUser query: ${userContent}` }] }],
      generationConfig: { temperature: 0.6, maxOutputTokens: 512 },
    }),
  });
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
}

export async function generateAdvisory(
  language: AdvisoryLanguage,
  userContent: string
): Promise<{ reply: string; provider: string }> {
  const system = buildSystemPrompt(language);
  if (env.GROQ_API_KEY) {
    try {
      const reply = await callGroq(system, userContent);
      return { reply, provider: 'groq' };
    } catch {
      // fall through to Gemini
    }
  }
  const reply = await callGeminiText(system, userContent);
  if (!reply) {
    throw new AppError('No advisory response from configured LLM providers', 502);
  }
  return { reply, provider: 'gemini' };
}