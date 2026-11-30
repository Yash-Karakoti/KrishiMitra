import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { prisma } from '../config/prisma.js';

/** Process is up — used by load balancers; does not require DB connections. */
export function getLiveness(_req: Request, res: Response): void {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
}

async function probePostgres(): Promise<boolean> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return true;
    } catch (err) {
      if (attempt === 3) {
        console.warn('PostgreSQL health probe failed:', err);
        return false;
      }
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  return false;
}

export async function getHealth(_req: Request, res: Response): Promise<void> {
  const mongoReady = mongoose.connection.readyState === 1;
  const postgresReady = await probePostgres();

  const status = mongoReady && postgresReady ? 'ok' : 'degraded';
  const code = status === 'ok' ? 200 : 503;

  res.status(code).json({
    status,
    timestamp: new Date().toISOString(),
    services: {
      mongodb: mongoReady ? 'up' : 'down',
      postgresql: postgresReady ? 'up' : 'down',
    },
  });
}