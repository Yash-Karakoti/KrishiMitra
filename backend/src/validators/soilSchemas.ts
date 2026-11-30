import { z } from 'zod';

export const soilDataSchema = z.object({
  type: z.enum(['clay', 'sandy', 'loamy', 'silty']),
  ph: z.number().min(0).max(14),
  organicMatter: z.number().min(0).max(100),
  nutrients: z.object({
    nitrogen: z.number().min(0),
    phosphorus: z.number().min(0),
    potassium: z.number().min(0),
  }),
  moisture: z.number().min(0).max(100),
});

export const soilAnalyzeSchema = soilDataSchema;

export const soilFertilizerSchema = z.object({
  soil: soilDataSchema,
  cropType: z.string().min(1),
  farmSize: z.number().positive(),
});

export const soilLocationQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  state: z.string().min(1),
  district: z.string().optional(),
});

const soilSchemaOptional = soilDataSchema.optional();

export { soilDataSchema as mongoSoilSchema, soilSchemaOptional };