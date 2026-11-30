import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';

describe('Auth validation', () => {
  const app = createApp();

  it('POST /api/auth/register rejects invalid body', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'not-an-email' });
    expect(res.status).toBe(400);
    expect(res.body.message).toBeTruthy();
  });

  it('POST /api/auth/login rejects invalid body', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
  });
});