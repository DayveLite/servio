import express from 'express';
import {
  registerController,
  verifyEmailController,
  resendVerificationController,
  loginController,
  logoutController,
  refreshTokenController,
  getMeController,
} from './auth.controller.js';
import { authenticate } from '../../middleware/authenticate.js';
import { authLimiter } from '../../middleware/rateLimiter.js';

const router = express.Router();

// Public routes
router.post('/register', authLimiter, registerController);
router.post('/verify-email', authLimiter, verifyEmailController);
router.post('/resend-verification', authLimiter, resendVerificationController);
router.post('/login', authLimiter, loginController);

// Protected routes
router.post('/logout', authenticate, logoutController);
router.post('/refresh-token', refreshTokenController);
router.get('/me', authenticate, getMeController);

export default router;
