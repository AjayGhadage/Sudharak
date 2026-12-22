import express from 'express';
import { register, login, googleOAuth, getMe, checkEmailExists, forgotPassword, verifyOtp, resetPassword } from '../controllers/auth.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';
import { authLimiter, otpLimiter } from '../middleware/rateLimit.middleware.js';

const router = express.Router();

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/google', authLimiter, googleOAuth);
router.post('/check-email', authLimiter, checkEmailExists);
router.post('/forgot-password', otpLimiter, forgotPassword);
router.post('/verify-otp', otpLimiter, verifyOtp);
router.post('/reset-password', otpLimiter, resetPassword);
router.get('/me', authenticateToken, getMe);

export default router;

