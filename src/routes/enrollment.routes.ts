import { Router } from 'express';
import { EnrollmentController } from '../controllers/EnrollmentController';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// POST / - Enroll in a course
router.post('/', authenticate, EnrollmentController.enroll);

// GET /my-enrollments - Get current user's enrollments
router.get('/my-enrollments', authenticate, EnrollmentController.getMyEnrollments);

// GET /:id/progress - Get enrollment progress
router.get('/:id/progress', authenticate, EnrollmentController.getEnrollmentProgress);

// DELETE /:id - Unenroll from a course
router.delete('/:id', authenticate, EnrollmentController.unenroll);

export default router;
