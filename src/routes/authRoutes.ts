import express from 'express';
import { signup, login, logout, googleAuth, googleCallback, getMe } from '../controllers/authController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', protect, getMe);

router.get('/google', googleAuth);
router.get('/google/callback', googleCallback);

export default router;
