import { z } from 'zod';

export const marketPricesQuerySchema = z.object({
  state: z.string().optional(),
  commodity: z.string().optional(),
  limit: z.coerce.number().min(1).max(500).default(200),
});

export const marketTrendsQuerySchema = z.object({
  state: z.string().min(1),
  commodity: z.string().optional(),
});

export const marketAlertsQuerySchema = z.object({
  state: z.string().min(1),
  commodity: z.string().optional(),
});