import express from 'express';
import { addFriend, removeFriend, getLeaderboard, getBadges, getPublicProfile } from '../controllers/socialController';
import { protect } from '../middleware/auth';

const router = express.Router();

// Protected routes
router.post('/friends', protect, addFriend);
router.delete('/friends/:friendId', protect, removeFriend);
router.get('/leaderboard', protect, getLeaderboard);
router.get('/badges', protect, getBadges);

// Public route — no auth required
router.get('/profile/:username', getPublicProfile);

export default router;
