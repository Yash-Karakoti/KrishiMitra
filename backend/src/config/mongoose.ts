import mongoose from 'mongoose';
import { env } from './env.js';

const MAX_ATTEMPTS = 5;
const RETRY_MS = 2000;

export async function connectMongo(): Promise<void> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      await mongoose.connect(env.MONGODB_URI, {
        serverSelectionTimeoutMS: 15_000,
        connectTimeoutMS: 15_000,
      });
      mongoose.connection.on('disconnected', () => {
        console.warn('MongoDB disconnected');
      });
      console.log('MongoDB connected');
      return;
    } catch (err) {
      lastErr = err;
      console.warn(`MongoDB connect attempt ${attempt}/${MAX_ATTEMPTS} failed`);
      if (attempt < MAX_ATTEMPTS) {
        await new Promise((r) => setTimeout(r, RETRY_MS));
      }
    }
  }
  throw lastErr;
}