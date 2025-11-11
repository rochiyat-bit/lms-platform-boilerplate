import { Request, Response, NextFunction } from 'express';
import EnrollmentService from '../services/EnrollmentService';
import { success, created } from '../utils/response.util';

class EnrollmentController {
  /**
   * Enroll in a course
   */
  async enroll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { courseId } = req.body;
      const studentId = req.user.id;

      const enrollment = await EnrollmentService.enrollStudent(studentId, courseId);

      created(res, enrollment, 'Successfully enrolled in course');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get my enrollments
   */
  async getMyEnrollments(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const studentId = req.user.id;

      const enrollments = await EnrollmentService.getStudentEnrollments(studentId);

      success(res, enrollments, 'Enrollments retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get enrollment progress/stats
   */
  async getEnrollmentProgress(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { enrollmentId } = req.params;

      const stats = await EnrollmentService.getEnrollmentStats(enrollmentId);

      success(res, stats, 'Enrollment progress retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Unenroll from a course
   */
  async unenroll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { enrollmentId } = req.params;

      const result = await EnrollmentService.unenrollStudent(enrollmentId);

      success(res, result, result.message);
    } catch (error) {
      next(error);
    }
  }
}

export default new EnrollmentController();
