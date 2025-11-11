import { Router } from 'express';
import { CourseController } from '../controllers/CourseController';
import { authenticate, optionalAuth } from '../middlewares/auth.middleware';
import { isInstructor, isCourseInstructor } from '../middlewares/rbac.middleware';
import { validate, validateQuery } from '../middlewares/validation.middleware';
import { uploadImage } from '../middlewares/upload.middleware';
import { cache } from '../middlewares/cache.middleware';
import {
  createCourseSchema,
  updateCourseSchema,
  courseQuerySchema,
} from '../validators/course.validator';

const router = Router();

// GET / - Get all courses with optional filters
router.get(
  '/',
  optionalAuth,
  validateQuery(courseQuerySchema),
  cache(300),
  CourseController.getCourses
);

// GET /:id - Get single course by ID
router.get('/:id', optionalAuth, CourseController.getCourse);

// POST / - Create new course (instructor/admin only)
router.post(
  '/',
  authenticate,
  isInstructor,
  validate(createCourseSchema),
  CourseController.createCourse
);

// PUT /:id - Update course (course instructor only)
router.put(
  '/:id',
  authenticate,
  isCourseInstructor,
  validate(updateCourseSchema),
  CourseController.updateCourse
);

// DELETE /:id - Delete course (course instructor only)
router.delete(
  '/:id',
  authenticate,
  isCourseInstructor,
  CourseController.deleteCourse
);

// POST /:id/thumbnail - Upload course thumbnail (course instructor only)
router.post(
  '/:id/thumbnail',
  authenticate,
  isCourseInstructor,
  uploadImage,
  CourseController.uploadThumbnail
);

export default router;
