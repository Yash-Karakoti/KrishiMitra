import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';

const sampleSoil = {
  type: 'loamy',
  ph: 6.5,
  organicMatter: 2.1,
  nutrients: { nitrogen: 45, phosphorus: 25, potassium: 180 },
  moisture: 65,
};

describe('Soil API', () => {
  const app = createApp();

  it('POST /api/soil/analyze returns health score', async () => {
    const res = await request(app).post('/api/soil/analyze').send(sampleSoil);
    expect(res.status).toBe(200);
    expect(res.body.analysis.overallScore).toBeGreaterThan(0);
    expect(res.body.analysis.healthStatus).toBeTruthy();
  });

  it('POST /api/soil/fertilizer validates body', async () => {
    const res = await request(app).post('/api/soil/fertilizer').send({});
    expect(res.status).toBe(400);
  });

  it('GET /api/soil/location requires state', async () => {
    const res = await request(app).get('/api/soil/location?lat=30&lng=76');
    expect(res.status).toBe(400);
  });
});