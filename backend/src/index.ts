import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectMongo } from './config/mongoose.js';
import { connectPrismaWithRetry } from './config/prisma.js';

async function main() {
  await connectMongo();
  await connectPrismaWithRetry();

  const app = createApp();
  // Render (and other PaaS) require binding to 0.0.0.0, not localhost-only.
  app.listen(env.PORT, '0.0.0.0', () => {
    console.log(`KrishiMitra API listening on port ${env.PORT}`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});