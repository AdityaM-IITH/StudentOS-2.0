import express from 'express';
import { streamChat } from '../controllers/chatController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.post('/stream', protect, streamChat);

export default router;
