import { Router } from 'express';
import { UserController } from '../controllers/UserController';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validation.middleware';
import { uploadAvatar } from '../middlewares/upload.middleware';
import {
  updateProfileSchema,
  changePasswordSchema,
} from '../validators/user.validator';

const router = Router();

// GET /me - Get current user profile
router.get('/me', authenticate, UserController.getProfile);

// PUT /me - Update current user profile
router.put(
  '/me',
  authenticate,
  validate(updateProfileSchema),
  UserController.updateProfile
);

// PUT /me/password - Change user password
router.put(
  '/me/password',
  authenticate,
  validate(changePasswordSchema),
  UserController.changePassword
);

// POST /me/avatar - Upload user avatar
router.post('/me/avatar', authenticate, uploadAvatar, UserController.uploadAvatar);

// DELETE /me - Delete user account
router.delete('/me', authenticate, UserController.deleteAccount);

export default router;
