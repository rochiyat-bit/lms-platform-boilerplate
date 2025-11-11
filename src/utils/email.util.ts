import dotenv from 'dotenv';

dotenv.config();

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

/**
 * Welcome email template
 */
export const welcomeEmailTemplate = (name: string): string => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .button { display: inline-block; padding: 12px 30px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to Noodle LMS!</h1>
        </div>
        <div class="content">
          <h2>Hello ${name}!</h2>
          <p>Thank you for joining Noodle LMS. We're excited to have you on board!</p>
          <p>Start exploring our courses and begin your learning journey today.</p>
          <a href="${FRONTEND_URL}/courses" class="button">Browse Courses</a>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Noodle LMS. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Email verification template
 */
export const verificationEmailTemplate = (name: string, token: string): string => {
  const verificationLink = `${FRONTEND_URL}/verify-email?token=${token}`;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .button { display: inline-block; padding: 12px 30px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Verify Your Email</h1>
        </div>
        <div class="content">
          <h2>Hello ${name}!</h2>
          <p>Please click the button below to verify your email address:</p>
          <a href="${verificationLink}" class="button">Verify Email</a>
          <p>Or copy and paste this link into your browser:</p>
          <p>${verificationLink}</p>
          <p>This link will expire in 24 hours.</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Noodle LMS. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Password reset template
 */
export const resetPasswordEmailTemplate = (name: string, token: string): string => {
  const resetLink = `${FRONTEND_URL}/reset-password?token=${token}`;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .button { display: inline-block; padding: 12px 30px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Reset Your Password</h1>
        </div>
        <div class="content">
          <h2>Hello ${name}!</h2>
          <p>You requested to reset your password. Click the button below to proceed:</p>
          <a href="${resetLink}" class="button">Reset Password</a>
          <p>Or copy and paste this link into your browser:</p>
          <p>${resetLink}</p>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request this, please ignore this email.</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Noodle LMS. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Enrollment confirmation template
 */
export const enrollmentEmailTemplate = (userName: string, courseTitle: string): string => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .button { display: inline-block; padding: 12px 30px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Enrollment Confirmed!</h1>
        </div>
        <div class="content">
          <h2>Hello ${userName}!</h2>
          <p>Congratulations! You've successfully enrolled in:</p>
          <h3>${courseTitle}</h3>
          <p>Start learning now and make the most of your course!</p>
          <a href="${FRONTEND_URL}/my-courses" class="button">Go to My Courses</a>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Noodle LMS. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Certificate issued template
 */
export const certificateEmailTemplate = (userName: string, courseTitle: string, certificateUrl: string): string => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .button { display: inline-block; padding: 12px 30px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Certificate Earned!</h1>
        </div>
        <div class="content">
          <h2>Congratulations ${userName}!</h2>
          <p>You've successfully completed the course:</p>
          <h3>${courseTitle}</h3>
          <p>Your certificate is ready! Download it now and share your achievement.</p>
          <a href="${certificateUrl}" class="button">Download Certificate</a>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Noodle LMS. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

export default {
  welcomeEmailTemplate,
  verificationEmailTemplate,
  resetPasswordEmailTemplate,
  enrollmentEmailTemplate,
  certificateEmailTemplate
};
