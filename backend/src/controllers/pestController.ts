import type { NextFunction, Response } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import * as pestService from '../services/pestService.js';

export async function detectFromImage(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }
    const file = req.file;
    if (!file) {
      res.status(400).json({ message: 'Image file is required (field name: image)' });
      return;
    }
    const cropType = typeof req.body.cropType === 'string' ? req.body.cropType : undefined;
    const record = await pestService.detectAndStore(userId, file, cropType);
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

export async function getHistory(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }
    const history = await pestService.listDetections(userId);
    res.json({ history });
  } catch (err) {
    next(err);
  }
}