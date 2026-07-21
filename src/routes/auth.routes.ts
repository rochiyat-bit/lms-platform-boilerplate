import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { validate } from '../middlewares/validation.middleware';
import { authenticate } from '../middlewares/auth.middleware';
import {
  registrationLimiter,
  authLimiter,
  passwordResetLimiter,
} from '../middlewares/rateLimiter.middleware';
import {
  registerSchema,
  loginSchema,
  resetPasswordSchema,
} from '../validators/auth.validator';

const router = Router();

// POST /register - Register new user
router.post(
  '/register',
  registrationLimiter,
  validate(registerSchema),
  AuthController.register
);

// POST /login - User login
router.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  AuthController.login
);

// POST /logout - User logout
router.post('/logout', authenticate, AuthController.logout);

// POST /verify-email - Verify email address
router.post('/verify-email', AuthController.verifyEmail);

// POST /forgot-password - Request password reset
router.post(
  '/forgot-password',
  passwordResetLimiter,
  AuthController.forgotPassword
);

// POST /reset-password - Reset password with token
router.post(
  '/reset-password',
  validate(resetPasswordSchema),
  AuthController.resetPassword
);

// POST /refresh-token - Refresh access token
router.post('/refresh-token', AuthController.refreshToken);

export default router;
