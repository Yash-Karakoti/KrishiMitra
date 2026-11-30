import { z } from 'zod';
import { soilDataSchema } from './soilSchemas.js';

const weatherSchema = z.object({
  temperature: z.number(),
  rainfall: z.number(),
  forecast: z
    .array(
      z.object({
        temperature: z.object({
          max: z.number(),
        }),
      })
    )
    .default([]),
});

export const cropRecommendSchema = z.object({
  soil: soilDataSchema,
  weather: weatherSchema,
  farmSize: z.number().positive(),
  season: z.enum(['kharif', 'rabi', 'zaid']).optional(),
  minScore: z.number().min(0).max(1).optional(),
});