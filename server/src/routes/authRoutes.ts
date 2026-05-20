import express from 'express';
import { register, login, logout, refreshToken, updateProfile } from '../controllers/authController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.post('/refresh', refreshToken);
router.put('/profile', protect, updateProfile);

export default router;
