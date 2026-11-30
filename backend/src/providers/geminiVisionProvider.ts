import { AppError } from '../utils/AppError.js';
import {
  geminiDetectionJsonSchema,
  type GeminiDetectionJson,
} from '../validators/pestSchemas.js';
import { geminiGenerateContent } from './geminiClient.js';

export async function analyzePlantImage(
  imageBuffer: Buffer,
  mimeType: string,
  cropType?: string
): Promise<GeminiDetectionJson & { rawModel: string }> {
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

  const { text, model } = await geminiGenerateContent({
    parts: [
      { text: prompt },
      { inlineData: { mimeType, data: base64 } },
    ],
    generationConfig: { temperature: 0.3, maxOutputTokens: 1024 },
    modelPreference: 'vision',
  });
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new AppError('Gemini did not return parseable JSON', 502);
  }

  const parsed = geminiDetectionJsonSchema.parse(JSON.parse(jsonMatch[0]));
  return { ...parsed, rawModel: model };
}