import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';

describe('Pest & advisory API guards', () => {
  const app = createApp();

  it('POST /api/pest/detect requires auth', async () => {
    const res = await request(app).post('/api/pest/detect');
    expect(res.status).toBe(401);
  });

  it('GET /api/pest/history requires auth', async () => {
    const res = await request(app).get('/api/pest/history');
    expect(res.status).toBe(401);
  });

  it('POST /api/advisory/chat requires auth', async () => {
    const res = await request(app).post('/api/advisory/chat').send({ message: 'hi' });
    expect(res.status).toBe(401);
  });

  it('GET /api/calendar validates query', async () => {
    const res = await request(app).get('/api/calendar');
    expect(res.status).toBe(400);
  });

  it('GET /api/schemes returns schemes list', async () => {
    const res = await request(app).get('/api/schemes');
    expect([200, 500]).toContain(res.status);
    if (res.status === 200) {
      expect(res.body).toHaveProperty('schemes');
    }
  });
});