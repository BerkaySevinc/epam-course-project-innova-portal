import { Router } from 'express';
import * as authService from '../services/authService.js';

const router = Router();

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(422).json({ error: 'Name, email, and password are required' });
    }
    const { token, user } = await authService.register(name, email, password);
    res.status(201).json({ token, user });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(422).json({ error: 'Email and password are required' });
    }
    const { token, user } = await authService.login(email, password);
    res.status(200).json({ token, user });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
});

export default router;
