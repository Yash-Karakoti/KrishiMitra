import request from 'supertest';
import { describe, it, expect } from 'vitest';
import { createApp } from '../app.js';

describe('GET /health', () => {
  it('returns liveness without requiring databases', async () => {
    const app = createApp();
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body).toHaveProperty('timestamp');
    expect(res.body.services).toBeUndefined();
  });
});

describe('GET /api/health', () => {
  it('reports database connectivity shape', async () => {
    const app = createApp();
    const res = await request(app).get('/api/health');
    expect([200, 503]).toContain(res.status);
    expect(res.body).toHaveProperty('services');
    expect(res.body.services).toHaveProperty('mongodb');
    expect(res.body.services).toHaveProperty('postgresql');
  });
});