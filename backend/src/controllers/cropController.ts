import type { NextFunction, Request, Response } from 'express';
import * as cropApi from '../services/cropApiService.js';
import { inferActiveSeason } from '../domain/cropScoring.js';
import type { SoilInput } from '../domain/soilAnalysis.js';

export async function recommendCrops(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const body = req.body as {
      soil: SoilInput;
      weather: { temperature: number; rainfall: number; forecast: { temperature: { max: number } }[] };
      farmSize: number;
      season?: string;
      minScore?: number;
    };
    const season = body.season ?? inferActiveSeason();
    const result = await cropApi.recommendCrops({ ...body, season });
    res.json(result);
  } catch (err) {
    next(err);
  }
}