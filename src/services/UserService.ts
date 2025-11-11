import User from '../models/User';
import { hashPassword, comparePassword } from '../utils/password.util';
import { NotFoundError, UnauthorizedError, BadRequestError } from '../utils/errors.util';
import { uploadToCloudinary } from '../config/cloudinary';

interface UpdateUserData {
  fullName?: string;
  bio?: string;
  avatar?: string;
}

class UserService {
  /**
   * Get user by ID
   */
  async getUserById(id: string): Promise<User> {
    const user = await User.findByPk(id, {
      attributes: { exclude: ['password', 'verificationToken', 'resetPasswordToken', 'resetPasswordExpires'] }
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user;
  }

  /**
   * Update user profile
   */
  async updateUser(id: string, data: UpdateUserData): Promise<User> {
    const user = await User.findByPk(id);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Update user with provided data
    await user.update(data);

    // Return user without sensitive data
    const updatedUser = await User.findByPk(id, {
      attributes: { exclude: ['password', 'verificationToken', 'resetPasswordToken', 'resetPasswordExpires'] }
    });

    return updatedUser!;
  }

  /**
   * Change password
   */
  async changePassword(
    id: string,
    currentPassword: string,
    newPassword: string
  ): Promise<{ message: string }> {
    const user = await User.findByPk(id);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Verify current password
    const isPasswordValid = await comparePassword(currentPassword, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Current password is incorrect');
    }

    // Validate that new password is different from current
    const isSamePassword = await comparePassword(newPassword, user.password);
    if (isSamePassword) {
      throw new BadRequestError('New password must be different from current password');
    }

    // Hash new password
    const hashedPassword = await hashPassword(newPassword);

    // Update user password
    await user.update({ password: hashedPassword });

    return { message: 'Password changed successfully' };
  }

  /**
   * Upload avatar
   */
  async uploadAvatar(id: string, file: Express.Multer.File): Promise<User> {
    const user = await User.findByPk(id);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    try {
      // Upload to Cloudinary
      const result = await uploadToCloudinary(file.path, 'avatars', 'image');

      // Update user avatar URL
      await user.update({ avatar: result.secure_url });

      // Return user without sensitive data
      const updatedUser = await User.findByPk(id, {
        attributes: { exclude: ['password', 'verificationToken', 'resetPasswordToken', 'resetPasswordExpires'] }
      });

      return updatedUser!;
    } catch (error) {
      throw new Error('Failed to upload avatar');
    }
  }

  /**
   * Get user profile with additional data
   */
  async getUserProfile(id: string): Promise<any> {
    const user = await User.findByPk(id, {
      attributes: { exclude: ['password', 'verificationToken', 'resetPasswordToken', 'resetPasswordExpires'] },
      include: [
        {
          association: 'courses',
          attributes: ['id', 'title', 'slug', 'thumbnail', 'level', 'status']
        },
        {
          association: 'enrollments',
          attributes: ['id', 'courseId', 'progress', 'status', 'enrolledAt'],
          include: [
            {
              association: 'course',
              attributes: ['id', 'title', 'slug', 'thumbnail', 'level']
            }
          ]
        }
      ]
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user;
  }

  /**
   * Delete user account
   */
  async deleteUser(id: string): Promise<{ message: string }> {
    const user = await User.findByPk(id);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    await user.destroy();

    return { message: 'User account deleted successfully' };
  }

  /**
   * Get all users (admin only)
   */
  async getAllUsers(filters?: {
    role?: string;
    isVerified?: boolean;
    search?: string;
  }): Promise<User[]> {
    const where: any = {};

    if (filters?.role) {
      where.role = filters.role;
    }

    if (filters?.isVerified !== undefined) {
      where.isVerified = filters.isVerified;
    }

    if (filters?.search) {
      where[Op.or] = [
        { fullName: { [Op.iLike]: `%${filters.search}%` } },
        { email: { [Op.iLike]: `%${filters.search}%` } }
      ];
    }

    const users = await User.findAll({
      where,
      attributes: { exclude: ['password', 'verificationToken', 'resetPasswordToken', 'resetPasswordExpires'] },
      order: [['createdAt', 'DESC']]
    });

    return users;
  }
}

// Import Op for search functionality
import { Op } from 'sequelize';

export default new UserService();
