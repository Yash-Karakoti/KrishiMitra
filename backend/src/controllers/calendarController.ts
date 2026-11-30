import type { NextFunction, Request, Response } from 'express';
import * as calendarService from '../services/calendarService.js';

export async function getCalendar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { crop, season } = req.query as unknown as { crop: string; season: string };
    const data = await calendarService.getCropCalendar(crop, season);
    res.json(data);
  } catch (err) {
    next(err);
  }
}