import type { NextFunction, Request, Response } from 'express';
import * as soilApi from '../services/soilApiService.js';
import type { SoilInput } from '../domain/soilAnalysis.js';

export async function analyzeSoil(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = soilApi.runSoilAnalyze(req.body as SoilInput);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function recommendFertilizer(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { soil, cropType, farmSize } = req.body as {
      soil: SoilInput;
      cropType: string;
      farmSize: number;
    };
    const result = await soilApi.runFertilizerPlan(soil, cropType, farmSize);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getLocationSoil(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { lat, lng, state, district } = req.query as unknown as {
      lat: number;
      lng: number;
      state: string;
      district?: string;
    };
    const result = await soilApi.getSoilLocationContext(state, district, lat, lng);
    res.json(result);
  } catch (err) {
    next(err);
  }
}