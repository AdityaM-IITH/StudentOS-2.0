import express from 'express';
import { getContestHistory, getHeatmap } from '../controllers/chartController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.get('/contest/:platform/:username', protect, getContestHistory);
router.get('/heatmap/:platform/:username', protect, getHeatmap);

export default router;
