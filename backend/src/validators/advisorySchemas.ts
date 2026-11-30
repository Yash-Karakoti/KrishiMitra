import { z } from 'zod';
import { soilDataSchema } from './soilSchemas.js';

export const advisoryChatSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  language: z.enum(['en', 'hi', 'pa', 'regional']).default('en'),
  context: z
    .object({
      location: z
        .object({
          state: z.string(),
          district: z.string(),
          village: z.string().optional(),
          coordinates: z.object({ lat: z.number(), lng: z.number() }).optional(),
        })
        .optional(),
      weather: z
        .object({
          temperature: z.number().optional(),
          rainfall: z.number().optional(),
          humidity: z.number().optional(),
        })
        .optional(),
      soil: soilDataSchema.optional(),
    })
    .optional(),
});

export const calendarQuerySchema = z.object({
  crop: z.string().min(1),
  season: z.enum(['kharif', 'rabi', 'zaid', 'all']),
});