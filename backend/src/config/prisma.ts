import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 2000;

/** Neon cold starts can reject the first connection — retry before failing boot. */
export async function connectPrismaWithRetry(): Promise<void> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      await prisma.$connect();
      return;
    } catch (err) {
      lastError = err;
      if (attempt < MAX_RETRIES) {
        await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
      }
    }
  }
  throw lastError;
}