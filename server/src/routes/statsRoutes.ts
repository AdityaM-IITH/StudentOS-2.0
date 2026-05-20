import express from 'express';
import { getPlatformStats, getGitHubStats } from '../controllers/statsController';
import { protect } from '../middleware/auth';

const router = express.Router();

// Specific route MUST come before the generic catch-all
router.get('/github/:username', protect, getGitHubStats);
router.get('/:platform/:username', protect, getPlatformStats);

export default router;
