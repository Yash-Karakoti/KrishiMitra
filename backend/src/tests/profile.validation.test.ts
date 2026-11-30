import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';

describe('Profile routes', () => {
  const app = createApp();

  it('GET /api/profile returns 401 without token', async () => {
    const res = await request(app).get('/api/profile');
    expect(res.status).toBe(401);
  });

  it('PUT /api/profile returns 401 without token', async () => {
    const res = await request(app).put('/api/profile').send({ name: 'X' });
    expect(res.status).toBe(401);
  });
});