import { Request, Response, NextFunction } from 'express';
import UserService from '../services/UserService';
import { success, noContent } from '../utils/response.util';

class UserController {
  /**
   * Get user profile
   */
  async getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user.id;

      const user = await UserService.getUserById(userId);

      success(res, user, 'Profile retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user.id;
      const updateData = req.body;

      const user = await UserService.updateUser(userId, updateData);

      success(res, user, 'Profile updated successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Change password
   */
  async changePassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user.id;
      const { currentPassword, newPassword } = req.body;

      const result = await UserService.changePassword(userId, currentPassword, newPassword);

      success(res, result, result.message);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Upload avatar
   */
  async uploadAvatar(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user.id;
      const file = req.file;

      if (!file) {
        throw new Error('No file uploaded');
      }

      const user = await UserService.uploadAvatar(userId, file);

      success(res, user, 'Avatar uploaded successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete user account
   */
  async deleteAccount(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user.id;

      const result = await UserService.deleteUser(userId);

      success(res, result, result.message);
    } catch (error) {
      next(error);
    }
  }
}

export default new UserController();
