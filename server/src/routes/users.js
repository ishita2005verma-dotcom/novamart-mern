
import { Router } from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const r = Router();

r.get('/', protect, async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        message: 'Admin access required'
      });
    }

    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (e) {
    next(e);
  }
});

export default r;
