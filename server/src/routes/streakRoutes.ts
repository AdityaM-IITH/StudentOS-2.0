import express from 'express';
import { getUnifiedStreak } from '../controllers/streakController';
import { protect } from '../middleware/auth';

const router = express.Router();

// GET /api/streak?lc=username&cf=username&gh=username
router.get('/', protect, getUnifiedStreak);

export default router;
