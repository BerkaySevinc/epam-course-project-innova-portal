import { Router } from 'express';
import authMiddleware from '../middleware/auth.js';
import requireAdmin from '../middleware/requireAdmin.js';
import { uploadArray } from '../middleware/upload.js';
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
    const ideas = await ideaService.list(req.user.role, req.user.sub);
    res.json({ ideas });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const idea = await ideaService.getById(Number(req.params.id), req.user.role, req.user.sub);
    if (!idea) return res.status(404).json({ error: 'Idea not found' });
    res.json({ idea });
  } catch (err) {
    next(err);
  }
});

router.post('/', (req, res, next) => {
  uploadArray(req, res, async (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'File exceeds 10 MB limit' });
      if (err.code === 'FILE_TYPE_NOT_ALLOWED') return res.status(415).json({ error: 'File type not allowed' });
      if (err.code === 'LIMIT_UNEXPECTED_FILE') return res.status(400).json({ error: 'Maximum 5 attachments per idea' });
      return next(err);
    }
    try {
      const { title, description, category, status } = req.body;
      const isDraft = status === 'Draft';
      if (!isDraft && (!title || !description || !category)) {
        return res.status(400).json({ error: 'Title, description, and category are required' });
      }
      const idea = await ideaService.create(req.user.sub, {
        title,
        description,
        category,
        files: req.files ?? [],
        status: isDraft ? 'Draft' : 'Submitted',
      });
      res.status(201).json({ idea });
    } catch (err2) {
      if (err2.status) return res.status(err2.status).json({ error: err2.message });
      next(err2);
    }
  });
});

router.patch('/:id', (req, res, next) => {
  uploadArray(req, res, async (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'File exceeds 10 MB limit' });
      if (err.code === 'FILE_TYPE_NOT_ALLOWED') return res.status(415).json({ error: 'File type not allowed' });
      if (err.code === 'LIMIT_UNEXPECTED_FILE') return res.status(400).json({ error: 'Maximum 5 attachments per idea' });
      return next(err);
    }
    try {
      const ideaId = Number(req.params.id);
      const { title, description, category, status } = req.body;

      if (status === 'Submitted') {
        if (title !== undefined || description !== undefined || category !== undefined || (req.files ?? []).length > 0) {
          await ideaService.update(ideaId, req.user.sub, { title, description, category, files: req.files ?? [] });
        }
        const idea = await ideaService.submit(ideaId, req.user.sub);
        return res.json({ idea });
      }

      const idea = await ideaService.update(ideaId, req.user.sub, {
        title,
        description,
        category,
        files: req.files ?? [],
      });
      res.json({ idea });
    } catch (err2) {
      if (err2.status) return res.status(err2.status).json({ error: err2.message });
      next(err2);
    }
  });
});

router.delete('/:id', async (req, res, next) => {
  try {
    await ideaService.deleteDraft(Number(req.params.id), req.user.sub);
    res.status(204).end();
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
});

router.delete('/:id/attachments/:attachmentId', async (req, res, next) => {
  try {
    await ideaService.removeAttachment(Number(req.params.attachmentId), req.user.sub);
    res.status(204).end();
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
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

router.post('/:id/vote', async (req, res, next) => {
  try {
    const { direction } = req.body;
    if (direction !== 'up' && direction !== 'down') {
      return res.status(400).json({ error: "direction must be 'up' or 'down'" });
    }
    const result = await ideaService.castVote(req.user.sub, Number(req.params.id), direction);
    res.json(result);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
});

router.delete('/:id/vote', async (req, res, next) => {
  try {
    const result = await ideaService.retractVote(req.user.sub, Number(req.params.id));
    res.json(result);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
});

export default router;
