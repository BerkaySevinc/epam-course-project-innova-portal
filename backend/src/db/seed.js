import bcrypt from 'bcryptjs';
import db from './database.js';

const password = process.env.ADMIN_PASSWORD;
if (!password) {
  console.error('ADMIN_PASSWORD environment variable is required');
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 10);
db.prepare(
  'INSERT OR IGNORE INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
).run('Admin', 'admin@epam.com', hash, 'admin');

// eslint-disable-next-line no-console
console.log('Admin user seeded successfully.');
