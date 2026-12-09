import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }

  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller' : err.message;
    res.status(400).json({ message });
    return;
  }

  if (err instanceof Error && /image file type/i.test(err.message)) {
    res.status(400).json({ message: err.message });
    return;
  }

  if (err instanceof ZodError) {
    const message =
      err.errors
        .map((e) => {
          const field = e.path.length ? e.path.join('.') : 'input';
          return `${field}: ${e.message}`;
        })
        .join('; ') || 'Validation failed';
    res.status(400).json({ message });
    return;
  }

  if (err instanceof Error && err.name === 'JsonWebTokenError') {
    res.status(401).json({ message: 'Invalid or expired token' });
    return;
  }

  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
}