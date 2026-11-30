import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';

describe('Market API', () => {
  const app = createApp();

  it('GET /api/market/trends requires state', async () => {
    const res = await request(app).get('/api/market/trends');
    expect(res.status).toBe(400);
  });

  it('GET /api/market/alerts requires state', async () => {
    const res = await request(app).get('/api/market/alerts');
    expect(res.status).toBe(400);
  });

  it('GET /api/market/prices returns structured response or error', async () => {
    const res = await request(app).get('/api/market/prices?state=Punjab&limit=5');
    expect([200, 404, 500, 502, 503]).toContain(res.status);
    if (res.status === 200) {
      expect(res.body).toHaveProperty('prices');
      expect(res.body.meta).toHaveProperty('enam');
    }
  });
});