import { z } from 'zod';

const locationSchema = z.object({
  state: z.string().min(1),
  district: z.string().min(1),
  village: z.string().default(''),
  coordinates: z
    .object({
      lat: z.number(),
      lng: z.number(),
    })
    .default({ lat: 0, lng: 0 }),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2),
    email: z.string().email(),
    phone: z.string().min(10),
    password: z.string().min(6),
    confirmPassword: z.string().min(6),
    location: locationSchema,
    // coerce: JSON/Form clients sometimes send numeric fields as strings
    farmSize: z.coerce.number().positive(),
    experience: z.coerce.number().min(0),
    language: z.enum(['en', 'hi', 'pa', 'regional']),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const soilSnapshotSchema = z.object({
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

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).optional(),
  phone: z.string().min(10).optional(),
  location: locationSchema.optional(),
  farmSize: z.number().positive().optional(),
  experience: z.number().min(0).optional(),
  language: z.enum(['en', 'hi', 'pa', 'regional']).optional(),
  soil: soilSnapshotSchema.optional(),
});