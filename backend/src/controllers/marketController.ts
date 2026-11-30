import type { NextFunction, Request, Response } from 'express';
import * as marketApi from '../services/marketApiService.js';

export async function getPrices(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { state, commodity, limit } = req.query as unknown as {
      state?: string;
      commodity?: string;
      limit: number;
    };
    const data = await marketApi.getMarketPrices(state, commodity, limit);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getTrends(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { state, commodity } = req.query as unknown as { state: string; commodity?: string };
    const data = await marketApi.getMarketTrends(state, commodity);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getAlerts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { state, commodity } = req.query as unknown as { state: string; commodity?: string };
    const data = await marketApi.getMarketAlerts(state, commodity);
    res.json(data);
  } catch (err) {
    next(err);
  }
}