import User from '../models/User';
import { hashPassword, comparePassword, generateRandomToken } from '../utils/password.util';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken, TokenPayload } from '../utils/jwt.util';
import { NotFoundError, UnauthorizedError, ConflictError, BadRequestError } from '../utils/errors.util';
import transporter from '../config/email';
import { verificationEmailTemplate, resetPasswordEmailTemplate } from '../utils/email.util';

interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  role?: 'student' | 'instructor' | 'admin';
}

interface AuthResponse {
  user: {
    id: string;
    email: string;
    fullName: string;
    role: string;
    isVerified: boolean;
  };
  accessToken: string;
  refreshToken: string;
}

class AuthService {
  /**
   * Register new user
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    const { email, password, fullName, role = 'student' } = data;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Generate verification token
    const verificationToken = generateRandomToken();

    // Create user
    const user = await User.create({
      email,
      password: hashedPassword,
      fullName,
      role,
      verificationToken,
      isVerified: false
    });

    // Send verification email
    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || 'noreply@noodlelms.com',
        to: email,
        subject: 'Verify Your Email - Noodle LMS',
        html: verificationEmailTemplate(fullName, verificationToken)
      });
    } catch (error) {
      console.error('Failed to send verification email:', error);
      // Continue with registration even if email fails
    }

    // Generate tokens
    const tokenPayload: TokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        isVerified: user.isVerified
      },
      accessToken,
      refreshToken
    };
  }

  /**
   * Login user
   */
  async login(email: string, password: string): Promise<AuthResponse> {
    // Find user by email
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Update last login
    await user.update({ lastLogin: new Date() });

    // Generate tokens
    const tokenPayload: TokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        isVerified: user.isVerified
      },
      accessToken,
      refreshToken
    };
  }

  /**
   * Verify email
   */
  async verifyEmail(token: string): Promise<{ message: string }> {
    // Find user by verification token
    const user = await User.findOne({ where: { verificationToken: token } });
    if (!user) {
      throw new NotFoundError('Invalid or expired verification token');
    }

    // Update user verification status
    await user.update({
      isVerified: true,
      verificationToken: null
    });

    return { message: 'Email verified successfully' };
  }

  /**
   * Forgot password - send reset token
   */
  async forgotPassword(email: string): Promise<{ message: string }> {
    // Find user by email
    const user = await User.findOne({ where: { email } });
    if (!user) {
      // Don't reveal if user exists or not
      return { message: 'If the email exists, a password reset link will be sent' };
    }

    // Generate reset token
    const resetToken = generateRandomToken();

    // Set token expiry (1 hour from now)
    const resetExpiry = new Date();
    resetExpiry.setHours(resetExpiry.getHours() + 1);

    // Update user with reset token
    await user.update({
      resetPasswordToken: resetToken,
      resetPasswordExpires: resetExpiry
    });

    // Send password reset email
    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || 'noreply@noodlelms.com',
        to: email,
        subject: 'Reset Your Password - Noodle LMS',
        html: resetPasswordEmailTemplate(user.fullName, resetToken)
      });
    } catch (error) {
      console.error('Failed to send password reset email:', error);
      throw new Error('Failed to send password reset email');
    }

    return { message: 'If the email exists, a password reset link will be sent' };
  }

  /**
   * Reset password
   */
  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    // Find user by reset token
    const user = await User.findOne({
      where: {
        resetPasswordToken: token
      }
    });

    if (!user) {
      throw new BadRequestError('Invalid or expired reset token');
    }

    // Check if token is expired
    if (!user.resetPasswordExpires || user.resetPasswordExpires < new Date()) {
      throw new BadRequestError('Invalid or expired reset token');
    }

    // Hash new password
    const hashedPassword = await hashPassword(newPassword);

    // Update user password and clear reset token
    await user.update({
      password: hashedPassword,
      resetPasswordToken: null,
      resetPasswordExpires: null
    });

    return { message: 'Password reset successfully' };
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<{ accessToken: string }> {
    try {
      // Verify refresh token
      const payload = verifyRefreshToken(refreshToken);

      // Find user to ensure they still exist
      const user = await User.findByPk(payload.id);
      if (!user) {
        throw new UnauthorizedError('User not found');
      }

      // Generate new access token
      const tokenPayload: TokenPayload = {
        id: user.id,
        email: user.email,
        role: user.role
      };

      const accessToken = generateAccessToken(tokenPayload);

      return { accessToken };
    } catch (error) {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }
  }
}

export default new AuthService();
