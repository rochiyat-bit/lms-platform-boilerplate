import { Request, Response, NextFunction } from 'express';
import CourseService from '../services/CourseService';
import { success, created, paginated } from '../utils/response.util';

class CourseController {
  /**
   * Create new course
   */
  async createCourse(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const courseData = req.body;
      const instructorId = req.user.id;

      const course = await CourseService.createCourse(courseData, instructorId);

      created(res, course, 'Course created successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get courses with filters and pagination
   */
  async getCourses(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const {
        categoryId,
        level,
        status,
        search,
        minPrice,
        maxPrice,
        instructorId,
        page,
        limit
      } = req.query;

      const filters = {
        categoryId: categoryId as string,
        level: level as string,
        status: status as string,
        search: search as string,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        instructorId: instructorId as string
      };

      const pagination = {
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 10
      };

      const result = await CourseService.listCourses(filters, pagination);

      const paginationMeta = {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
        hasNextPage: result.page < result.totalPages,
        hasPrevPage: result.page > 1
      };

      paginated(res, result.courses, paginationMeta, 'Courses retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get course by ID
   */
  async getCourse(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const course = await CourseService.getCourseById(id);

      success(res, course, 'Course retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update course
   */
  async updateCourse(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const course = await CourseService.updateCourse(id, updateData);

      success(res, course, 'Course updated successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete course
   */
  async deleteCourse(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const result = await CourseService.deleteCourse(id);

      success(res, result, result.message);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Upload course thumbnail
   */
  async uploadThumbnail(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const file = req.file;

      if (!file) {
        throw new Error('No file uploaded');
      }

      const course = await CourseService.uploadThumbnail(id, file);

      success(res, course, 'Thumbnail uploaded successfully');
    } catch (error) {
      next(error);
    }
  }
}

export default new CourseController();
