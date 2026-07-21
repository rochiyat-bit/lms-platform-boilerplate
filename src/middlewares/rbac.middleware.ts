import { Request, Response, NextFunction } from 'express';
import { ForbiddenError, NotFoundError } from '../utils/errors.util';
import { Course, Enrollment } from '../models';

/**
 * Require specific role(s)
 */
export const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        throw new ForbiddenError('Access denied');
      }

      if (!roles.includes(req.user.role)) {
        throw new ForbiddenError('Insufficient permissions');
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Admin only middleware
 */
export const isAdmin = requireRole(['admin']);

/**
 * Instructor only middleware
 */
export const isInstructor = requireRole(['instructor', 'admin']);

/**
 * Student only middleware
 */
export const isStudent = requireRole(['student', 'admin']);

/**
 * Check if user is the course instructor
 */
export const isCourseInstructor = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const courseId = req.params.courseId || req.params.id;

    if (!courseId) {
      throw new NotFoundError('Course ID required');
    }

    const course = await Course.findByPk(courseId);

    if (!course) {
      throw new NotFoundError('Course not found');
    }

    if (req.user.role === 'admin') {
      return next();
    }

    if (course.instructorId !== req.user.id) {
      throw new ForbiddenError('Only course instructor can perform this action');
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Check if student is enrolled in course
 */
export const isEnrolled = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const courseId = req.params.courseId || req.params.id;

    if (!courseId) {
      throw new NotFoundError('Course ID required');
    }

    const enrollment = await Enrollment.findOne({
      where: {
        studentId: req.user.id,
        courseId,
        status: 'active'
      }
    });

    if (!enrollment && req.user.role !== 'admin') {
      throw new ForbiddenError('You must be enrolled in this course');
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Check if user is instructor or enrolled student
 */
export const canAccessCourse = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const courseId = req.params.courseId || req.params.id;

    if (!courseId) {
      throw new NotFoundError('Course ID required');
    }

    const course = await Course.findByPk(courseId);

    if (!course) {
      throw new NotFoundError('Course not found');
    }

    // Admin can access everything
    if (req.user.role === 'admin') {
      return next();
    }

    // Instructor can access their own courses
    if (course.instructorId === req.user.id) {
      return next();
    }

    // Check if student is enrolled
    const enrollment = await Enrollment.findOne({
      where: {
        studentId: req.user.id,
        courseId,
        status: 'active'
      }
    });

    if (!enrollment) {
      throw new ForbiddenError('Access denied to this course');
    }

    next();
  } catch (error) {
    next(error);
  }
};

export default {
  requireRole,
  isAdmin,
  isInstructor,
  isStudent,
  isCourseInstructor,
  isEnrolled,
  canAccessCourse
};
