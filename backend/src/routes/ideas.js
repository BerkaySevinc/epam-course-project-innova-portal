import { Router } from 'express';
import authMiddleware from '../middleware/auth.js';
import requireAdmin from '../middleware/requireAdmin.js';
import upload from '../middleware/upload.js';
import * as ideaService from '../services/ideaService.js';

const router = Router();

router.use(authMiddleware);

router.get('/mine', async (req, res, next) => {
  try {
    const ideas = await ideaService.listBySubmitter(req.user.sub);
    res.json({ ideas });
  } catch (err) {
    next(err);
  }
});

router.get('/stats', requireAdmin, async (req, res, next) => {
  try {
    const stats = await ideaService.getStats();
    res.json({ stats });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const ideas = await ideaService.list(req.user.role);
    res.json({ ideas });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const idea = await ideaService.getById(Number(req.params.id), req.user.role);
    if (!idea) return res.status(404).json({ error: 'Idea not found' });
    res.json({ idea });
  } catch (err) {
    next(err);
  }
});

router.post('/', (req, res, next) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'File exceeds 10 MB limit' });
      if (err.code === 'FILE_TYPE_NOT_ALLOWED') return res.status(415).json({ error: 'File type not allowed' });
      return next(err);
    }
    try {
      const { title, description, category } = req.body;
      if (!title || !description || !category) {
        return res.status(400).json({ error: 'Title, description, and category are required' });
      }
      const idea = await ideaService.create(req.user.sub, {
        title,
        description,
        category,
        file_path: req.file?.path,
        file_original_name: req.file?.originalname,
      });
      res.status(201).json({ idea });
    } catch (err2) {
      if (err2.status) return res.status(err2.status).json({ error: err2.message });
      next(err2);
    }
  });
});

router.patch('/:id/status', requireAdmin, async (req, res, next) => {
  try {
    const { status, comment } = req.body;
    if (!status) return res.status(400).json({ error: 'Status is required' });
    const idea = await ideaService.updateStatus(Number(req.params.id), req.user.sub, status, comment);
    res.json({ idea });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
});

export default router;
