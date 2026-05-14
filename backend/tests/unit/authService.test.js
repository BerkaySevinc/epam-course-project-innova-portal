import { describe, it, expect, beforeAll } from 'vitest';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'test-secret';
process.env.DB_PATH = ':memory:';
process.env.UPLOAD_DIR = '/tmp/test-uploads';

let register, login;

beforeAll(async () => {
  const mod = await import('../../src/services/authService.js');
  register = mod.register;
  login = mod.login;
});

describe('register', () => {
  it('creates employee user and returns JWT', async () => {
    const { token, user } = await register('Alice', 'alice@test.com', 'password123');
    expect(user.role).toBe('employee');
    expect(user.email).toBe('alice@test.com');
    const decoded = jwt.verify(token, 'test-secret');
    expect(decoded.role).toBe('employee');
    expect(decoded.exp - decoded.iat).toBe(28800);
  });

  it('throws 409 on duplicate email', async () => {
    await register('Bob', 'bob@test.com', 'password123');
    await expect(register('Bob2', 'bob@test.com', 'pass')).rejects.toMatchObject({ status: 409 });
  });
});

describe('login', () => {
  it('returns JWT with correct credentials', async () => {
    await register('Carol', 'carol@test.com', 'password123');
    const { token } = await login('carol@test.com', 'password123');
    expect(jwt.verify(token, 'test-secret')).toBeTruthy();
  });

  it('throws 401 with wrong password', async () => {
    await register('Dave', 'dave@test.com', 'password123');
    await expect(login('dave@test.com', 'wrong')).rejects.toMatchObject({ status: 401 });
  });
});
