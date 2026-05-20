import express from 'express';
import { getUnifiedFeed } from '../controllers/feedController';
import { protect } from '../middleware/auth';

const router = express.Router();

// GET /api/feed?lc=username&cf=username&gh=username
router.get('/', protect, getUnifiedFeed);

export default router;
