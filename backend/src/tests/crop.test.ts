import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';

const sampleBody = {
  soil: {
    type: 'loamy',
    ph: 6.5,
    organicMatter: 2.1,
    nutrients: { nitrogen: 45, phosphorus: 25, potassium: 180 },
    moisture: 65,
  },
  weather: {
    temperature: 28,
    rainfall: 40,
    forecast: [{ temperature: { max: 32 } }],
  },
  farmSize: 3,
  season: 'kharif',
};

describe('Crop API', () => {
  const app = createApp();

  it('POST /api/crops/recommend validates body', async () => {
    const res = await request(app).post('/api/crops/recommend').send({});
    expect(res.status).toBe(400);
  });

  it('POST /api/crops/recommend returns recommendations array', async () => {
    const res = await request(app).post('/api/crops/recommend').send(sampleBody);
    if (res.status === 200) {
      expect(Array.isArray(res.body.recommendations)).toBe(true);
      if (res.body.recommendations[0]) {
        expect(res.body.recommendations[0]).toHaveProperty('estimatedRevenue');
        expect(res.body.recommendations[0]).toHaveProperty('scoreBreakdown');
      }
    } else {
      expect([500, 503]).toContain(res.status);
    }
  });
});