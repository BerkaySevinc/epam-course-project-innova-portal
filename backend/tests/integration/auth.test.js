import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';

process.env.JWT_SECRET = 'test-secret';
process.env.DB_PATH = ':memory:';
process.env.UPLOAD_DIR = '/tmp/innova-test-uploads-integration';

let app;

beforeAll(async () => {
  const mod = await import('../../src/index.js');
  app = mod.default;
});

describe('POST /api/auth/register', () => {
  it('returns 201 with token and user on valid payload', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Jane', email: 'jane@test.com', password: 'password123' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe('jane@test.com');
    expect(res.body.user.role).toBe('employee');
  });

  it('returns 409 on duplicate email', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Jane', email: 'jane2@test.com', password: 'password123' });
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Jane2', email: 'jane2@test.com', password: 'password456' });
    expect(res.status).toBe(409);
  });

  it('returns 422 on missing name', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'x@test.com', password: 'password123' });
    expect(res.status).toBe(422);
  });

  it('returns 422 on missing email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'X', password: 'password123' });
    expect(res.status).toBe(422);
  });

  it('returns 422 on missing password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'X', email: 'y@test.com' });
    expect(res.status).toBe(422);
  });
});

describe('POST /api/auth/login', () => {
  it('returns 200 with token and user on valid credentials', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'LoginUser', email: 'login@test.com', password: 'password123' });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@test.com', password: 'password123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
  });

  it('returns 401 with wrong password', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'WrongPass', email: 'wrong@test.com', password: 'password123' });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'wrong@test.com', password: 'wrongpassword' });
    expect(res.status).toBe(401);
  });
});
