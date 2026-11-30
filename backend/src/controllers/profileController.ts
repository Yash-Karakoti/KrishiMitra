import type { Response, NextFunction } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import * as profileService from '../services/profileService.js';

export async function getProfile(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const farmer = await profileService.getProfileByUserId(userId);
    res.json({ farmer });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const farmer = await profileService.updateProfile(userId, req.body);
    res.json({ message: 'Profile updated successfully', farmer });
  } catch (err) {
    next(err);
  }
}