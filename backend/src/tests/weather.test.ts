import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';

describe('Weather API', () => {
  const app = createApp();

  it('GET /api/weather/forecast validates lat/lng', async () => {
    const res = await request(app).get('/api/weather/forecast');
    expect(res.status).toBe(400);
  });

  it('GET /api/weather/alerts validates lat/lng', async () => {
    const res = await request(app).get('/api/weather/alerts?lat=91&lng=0');
    expect(res.status).toBe(400);
  });

});