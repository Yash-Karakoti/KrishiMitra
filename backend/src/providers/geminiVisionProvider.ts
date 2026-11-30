import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import {
  geminiDetectionJsonSchema,
  type GeminiDetectionJson,
} from '../validators/pestSchemas.js';

const VISION_MODEL = 'gemini-1.5-flash';

export async function analyzePlantImage(
  imageBuffer: Buffer,
  mimeType: string,
  cropType?: string
): Promise<GeminiDetectionJson & { rawModel: string }> {
  if (!env.GEMINI_API_KEY) {
    throw new AppError('GEMINI_API_KEY is not configured on the server', 503);
  }

  const base64 = imageBuffer.toString('base64');
  const prompt = `
You are an agricultural expert for Indian farmers. Analyze this plant image.
${cropType ? `Crop: ${cropType}` : ''}
Respond with JSON only (no markdown):
{
  "canonical": "identifier_snake_case",
  "displayName": "Human readable name",
  "category": "disease|pest|nutrient_deficiency|healthy|unknown",
  "confidence": 0.0 to 1.0,
  "scientificName": "optional",
  "overview": "brief",
  "prevention": ["..."],
  "treatment": ["..."]
}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${VISION_MODEL}:generateContent?key=${env.GEMINI_API_KEY}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            { inlineData: { mimeType, data: base64 } },
          ],
        },
      ],
      generationConfig: { temperature: 0.3, maxOutputTokens: 1024 },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new AppError(`Gemini vision failed: ${errText.slice(0, 200)}`, 502);
  }

  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new AppError('Gemini did not return parseable JSON', 502);
  }

  const parsed = geminiDetectionJsonSchema.parse(JSON.parse(jsonMatch[0]));
  return { ...parsed, rawModel: VISION_MODEL };
}