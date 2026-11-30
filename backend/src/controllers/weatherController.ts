import type { NextFunction, Request, Response } from 'express';
import * as weatherApi from '../services/weatherApiService.js';

export async function getForecast(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { lat, lng } = req.query as unknown as { lat: number; lng: number };
    const data = await weatherApi.getForecast(lat, lng);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getAlerts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { lat, lng } = req.query as unknown as { lat: number; lng: number };
    const data = await weatherApi.getAlerts(lat, lng);
    res.json(data);
  } catch (err) {
    next(err);
  }
}