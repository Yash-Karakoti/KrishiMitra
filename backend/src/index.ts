import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectMongo } from './config/mongoose.js';
import { connectPrismaWithRetry } from './config/prisma.js';

async function main() {
  await connectMongo();
  await connectPrismaWithRetry();

  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`KrishiMitra API listening on http://localhost:${env.PORT}`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});