import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import corsMiddleware from './middleware/cors.js';
import authRouter from './routes/auth.js';
import ideasRouter from './routes/ideas.js';
import db, { UPLOAD_DIR } from './db/database.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3001;

const app = express();

app.use(corsMiddleware);
app.use(express.json());

app.use('/uploads', express.static(UPLOAD_DIR, {
  setHeaders(res, filePath) {
    const original = path.basename(filePath);
    res.setHeader('Content-Disposition', `attachment; filename="${original}"`);
  },
}));

app.use('/api/auth', authRouter);
app.use('/api/ideas', ideasRouter);

app.use((err, _req, res, _next) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  res.status(status).json({ error: message });
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Innova backend listening on port ${PORT}`);
});

function shutdown() {
  db.close();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

export default app;
