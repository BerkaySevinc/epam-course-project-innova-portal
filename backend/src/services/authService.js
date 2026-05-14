import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-prod';

function generateToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: '8h' });
}

function makeError(message, status) {
  return Object.assign(new Error(message), { status });
}

export async function register(name, email, password) {
  if (!name || !email || !password) {
    throw makeError('Name, email, and password are required', 422);
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    throw makeError('Email already in use', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const result = db
    .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(name, email, passwordHash, 'employee');

  const user = { id: result.lastInsertRowid, name, email, role: 'employee' };
  const token = generateToken(user);
  return { token, user };
}

export async function login(email, password) {
  if (!email || !password) {
    throw makeError('Email and password are required', 422);
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) {
    throw makeError('Invalid credentials', 401);
  }

  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) {
    throw makeError('Invalid credentials', 401);
  }

  const payload = { id: user.id, name: user.name, email: user.email, role: user.role };
  const token = generateToken(payload);
  return { token, user: payload };
}
