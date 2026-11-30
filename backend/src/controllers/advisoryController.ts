import type { NextFunction, Response } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import * as advisoryService from '../services/advisoryService.js';

export async function postChat(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }
    const { message, language, context } = req.body as {
      message: string;
      language: 'en' | 'hi' | 'pa' | 'regional';
      context?: advisoryService.AdvisoryContextInput;
    };
    const result = await advisoryService.chatAdvisory(userId, message, language, context);
    res.json(result);
  } catch (err) {
    next(err);
  }
}