import express from 'express';
import { getContests } from '../controllers/contestController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.get('/', protect, getContests);

export default router;
