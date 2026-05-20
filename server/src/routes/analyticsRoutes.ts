import express from 'express';
import { getAnalytics } from '../controllers/analyticsController';
import { protect } from '../middleware/auth';

const router = express.Router();

// GET /api/analytics?lc=username&cf=username
router.get('/', protect, getAnalytics);

export default router;
