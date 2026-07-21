import Enrollment from '../models/Enrollment';
import Course from '../models/Course';
import User from '../models/User';
import LessonProgress from '../models/LessonProgress';
import Section from '../models/Section';
import Lesson from '../models/Lesson';
import { NotFoundError, ConflictError, BadRequestError } from '../utils/errors.util';
import transporter from '../config/email';
import { enrollmentEmailTemplate } from '../utils/email.util';

class EnrollmentService {
  /**
   * Enroll student in course
   */
  async enrollStudent(studentId: string, courseId: string): Promise<Enrollment> {
    // Verify student exists
    const student = await User.findByPk(studentId);
    if (!student) {
      throw new NotFoundError('Student not found');
    }

    // Verify course exists and is published
    const course = await Course.findByPk(courseId);
    if (!course) {
      throw new NotFoundError('Course not found');
    }

    if (course.status !== 'published') {
      throw new BadRequestError('Cannot enroll in unpublished course');
    }

    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({
      where: {
        studentId,
        courseId
      }
    });

    if (existingEnrollment) {
      throw new ConflictError('Student is already enrolled in this course');
    }

    // Create enrollment
    const enrollment = await Enrollment.create({
      studentId,
      courseId,
      enrolledAt: new Date(),
      progress: 0,
      status: 'active',
      certificateIssued: false
    });

    // Send enrollment confirmation email
    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || 'noreply@noodlelms.com',
        to: student.email,
        subject: 'Course Enrollment Confirmation - Noodle LMS',
        html: enrollmentEmailTemplate(student.fullName, course.title)
      });
    } catch (error) {
      console.error('Failed to send enrollment email:', error);
      // Continue even if email fails
    }

    return enrollment;
  }

  /**
   * Get student enrollments
   */
  async getStudentEnrollments(studentId: string): Promise<Enrollment[]> {
    const enrollments = await Enrollment.findAll({
      where: { studentId },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'title', 'slug', 'description', 'thumbnail', 'level', 'instructorId'],
          include: [
            {
              model: User,
              as: 'instructor',
              attributes: ['id', 'fullName', 'avatar']
            }
          ]
        }
      ],
      order: [['enrolledAt', 'DESC']]
    });

    return enrollments;
  }

  /**
   * Get enrollment by ID
   */
  async getEnrollmentById(enrollmentId: string): Promise<Enrollment> {
    const enrollment = await Enrollment.findByPk(enrollmentId, {
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'fullName', 'email', 'avatar']
        },
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'title', 'slug', 'description', 'thumbnail', 'level'],
          include: [
            {
              model: Section,
              as: 'sections',
              attributes: ['id', 'title', 'order'],
              include: [
                {
                  model: Lesson,
                  as: 'lessons',
                  attributes: ['id', 'title', 'type', 'duration', 'order']
                }
              ]
            }
          ]
        },
        {
          model: LessonProgress,
          as: 'lessonProgress',
          attributes: ['id', 'lessonId', 'isCompleted', 'completedAt', 'watchTime']
        }
      ]
    });

    if (!enrollment) {
      throw new NotFoundError('Enrollment not found');
    }

    return enrollment;
  }

  /**
   * Update enrollment progress
   */
  async updateProgress(enrollmentId: string): Promise<Enrollment> {
    const enrollment = await Enrollment.findByPk(enrollmentId, {
      include: [
        {
          model: Course,
          as: 'course',
          include: [
            {
              model: Section,
              as: 'sections',
              include: [
                {
                  model: Lesson,
                  as: 'lessons',
                  attributes: ['id']
                }
              ]
            }
          ]
        },
        {
          model: LessonProgress,
          as: 'lessonProgress',
          where: { isCompleted: true },
          required: false
        }
      ]
    });

    if (!enrollment) {
      throw new NotFoundError('Enrollment not found');
    }

    // Calculate total lessons
    let totalLessons = 0;
    if (enrollment.course && enrollment.course.sections) {
      for (const section of enrollment.course.sections) {
        if (section.lessons) {
          totalLessons += section.lessons.length;
        }
      }
    }

    if (totalLessons === 0) {
      // No lessons in course, keep progress at 0
      return enrollment;
    }

    // Count completed lessons
    const completedLessons = enrollment.lessonProgress ? enrollment.lessonProgress.length : 0;

    // Calculate progress percentage
    const progress = Math.round((completedLessons / totalLessons) * 100);

    // Update enrollment progress
    await enrollment.update({ progress });

    // Check if course is completed (100% progress)
    if (progress === 100 && enrollment.status !== 'completed') {
      await enrollment.update({
        status: 'completed',
        completedAt: new Date()
      });
    }

    return enrollment;
  }

  /**
   * Mark lesson as completed
   */
  async markLessonCompleted(
    enrollmentId: string,
    lessonId: string,
    watchTime?: number
  ): Promise<LessonProgress> {
    // Verify enrollment exists
    const enrollment = await Enrollment.findByPk(enrollmentId);
    if (!enrollment) {
      throw new NotFoundError('Enrollment not found');
    }

    // Verify lesson exists
    const lesson = await Lesson.findByPk(lessonId);
    if (!lesson) {
      throw new NotFoundError('Lesson not found');
    }

    // Check if lesson progress already exists
    let lessonProgress = await LessonProgress.findOne({
      where: {
        enrollmentId,
        lessonId
      }
    });

    if (lessonProgress) {
      // Update existing progress
      await lessonProgress.update({
        isCompleted: true,
        completedAt: new Date(),
        watchTime: watchTime || lessonProgress.watchTime
      });
    } else {
      // Create new progress record
      lessonProgress = await LessonProgress.create({
        enrollmentId,
        lessonId,
        isCompleted: true,
        completedAt: new Date(),
        watchTime
      });
    }

    // Update enrollment progress
    await this.updateProgress(enrollmentId);

    return lessonProgress;
  }

  /**
   * Unenroll student from course
   */
  async unenrollStudent(enrollmentId: string): Promise<{ message: string }> {
    const enrollment = await Enrollment.findByPk(enrollmentId);

    if (!enrollment) {
      throw new NotFoundError('Enrollment not found');
    }

    // Delete enrollment (cascading will handle lesson progress)
    await enrollment.destroy();

    return { message: 'Successfully unenrolled from course' };
  }

  /**
   * Get course enrollments (for instructors)
   */
  async getCourseEnrollments(courseId: string): Promise<Enrollment[]> {
    const enrollments = await Enrollment.findAll({
      where: { courseId },
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'fullName', 'email', 'avatar']
        }
      ],
      order: [['enrolledAt', 'DESC']]
    });

    return enrollments;
  }

  /**
   * Get enrollment statistics
   */
  async getEnrollmentStats(enrollmentId: string): Promise<{
    totalLessons: number;
    completedLessons: number;
    progress: number;
    timeSpent: number;
    status: string;
  }> {
    const enrollment = await Enrollment.findByPk(enrollmentId, {
      include: [
        {
          model: Course,
          as: 'course',
          include: [
            {
              model: Section,
              as: 'sections',
              include: [
                {
                  model: Lesson,
                  as: 'lessons',
                  attributes: ['id']
                }
              ]
            }
          ]
        },
        {
          model: LessonProgress,
          as: 'lessonProgress',
          attributes: ['isCompleted', 'watchTime']
        }
      ]
    });

    if (!enrollment) {
      throw new NotFoundError('Enrollment not found');
    }

    // Calculate total lessons
    let totalLessons = 0;
    if (enrollment.course && enrollment.course.sections) {
      for (const section of enrollment.course.sections) {
        if (section.lessons) {
          totalLessons += section.lessons.length;
        }
      }
    }

    // Count completed lessons
    const completedLessons = enrollment.lessonProgress
      ? enrollment.lessonProgress.filter((lp: any) => lp.isCompleted).length
      : 0;

    // Calculate total watch time
    const timeSpent = enrollment.lessonProgress
      ? enrollment.lessonProgress.reduce((total: number, lp: any) => total + (lp.watchTime || 0), 0)
      : 0;

    return {
      totalLessons,
      completedLessons,
      progress: enrollment.progress,
      timeSpent,
      status: enrollment.status
    };
  }

  /**
   * Drop enrollment (mark as dropped but keep record)
   */
  async dropEnrollment(enrollmentId: string): Promise<Enrollment> {
    const enrollment = await Enrollment.findByPk(enrollmentId);

    if (!enrollment) {
      throw new NotFoundError('Enrollment not found');
    }

    if (enrollment.status === 'completed') {
      throw new BadRequestError('Cannot drop a completed course');
    }

    await enrollment.update({ status: 'dropped' });

    return enrollment;
  }
}

export default new EnrollmentService();
