import { z } from 'zod';

export const geminiDetectionJsonSchema = z.object({
  canonical: z.string().min(1),
  displayName: z.string().min(1),
  category: z.enum(['disease', 'pest', 'nutrient_deficiency', 'healthy', 'unknown']).default('unknown'),
  confidence: z.number().min(0).max(1),
  scientificName: z.string().optional(),
  overview: z.string().optional(),
  prevention: z.array(z.string()).default([]),
  treatment: z.array(z.string()).default([]),
});

export type GeminiDetectionJson = z.infer<typeof geminiDetectionJsonSchema>;