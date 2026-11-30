import type { NextFunction, Request, Response } from 'express';
import * as schemeService from '../services/schemeService.js';

export async function getSchemes(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await schemeService.listGovernmentSchemes();
    res.json(data);
  } catch (err) {
    next(err);
  }
}