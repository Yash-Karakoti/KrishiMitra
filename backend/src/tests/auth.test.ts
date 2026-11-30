import request from 'supertest';
import mongoose from 'mongoose';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { connectMongo } from '../config/mongoose.js';
import { prisma } from '../config/prisma.js';
import { FarmerProfile } from '../models/FarmerProfile.js';

const integrationEnabled = process.env.INTEGRATION_TEST === 'true';

describe.skipIf(!integrationEnabled)('Auth & profile API', () => {
  const app = createApp();
  const testEmail = `test_${Date.now()}@example.com`;
  let token = '';

  const location = {
    state: 'Punjab',
    district: 'Ludhiana',
    village: 'Test',
    coordinates: { lat: 30.9, lng: 75.85 },
  };

  beforeAll(async () => {
    await connectMongo();
    await prisma.$connect();
  });

  afterAll(async () => {
    try {
      const user = await prisma.user.findUnique({ where: { email: testEmail } });
      if (user) {
        await FarmerProfile.deleteOne({ userId: user.id });
        await prisma.user.delete({ where: { id: user.id } });
      }
    } finally {
      await prisma.$disconnect().catch(() => undefined);
      await mongoose.disconnect().catch(() => undefined);
    }
  });

  it('POST /api/auth/register creates user and profile', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Farmer',
        email: testEmail,
        phone: '9876543210',
        password: 'secret12',
        confirmPassword: 'secret12',
        location,
        farmSize: 5,
        experience: 3,
        language: 'en',
      });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.farmer.email).toBe(testEmail);
    token = res.body.token;
  });

  it('POST /api/auth/login rejects wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: testEmail, password: 'wrong' });
    expect(res.status).toBe(401);
  });

  it('GET /api/profile requires auth', async () => {
    const res = await request(app).get('/api/profile');
    expect(res.status).toBe(401);
  });

  it('GET /api/profile returns farmer when authenticated', async () => {
    const res = await request(app)
      .get('/api/profile')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.farmer.name).toBe('Test Farmer');
  });

  it('PUT /api/profile updates fields', async () => {
    const res = await request(app)
      .put('/api/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Updated Farmer', farmSize: 7 });
    expect(res.status).toBe(200);
    expect(res.body.farmer.name).toBe('Updated Farmer');
    expect(res.body.farmer.farmSize).toBe(7);
  });
});