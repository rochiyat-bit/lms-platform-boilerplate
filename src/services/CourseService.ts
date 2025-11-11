import { Op } from 'sequelize';
import Course from '../models/Course';
import User from '../models/User';
import Category from '../models/Category';
import Section from '../models/Section';
import Lesson from '../models/Lesson';
import { NotFoundError, ForbiddenError, BadRequestError } from '../utils/errors.util';
import { uploadToCloudinary } from '../config/cloudinary';
import { cacheService } from '../config/redis';

interface CreateCourseData {
  title: string;
  categoryId: string;
  description?: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  price?: number;
  language?: string;
  requirements?: string;
  learningOutcomes?: string;
}

interface UpdateCourseData {
  title?: string;
  categoryId?: string;
  description?: string;
  thumbnail?: string;
  level?: 'beginner' | 'intermediate' | 'advanced';
  status?: 'draft' | 'published' | 'archived';
  price?: number;
  duration?: number;
  language?: string;
  requirements?: string;
  learningOutcomes?: string;
}

interface CourseFilters {
  categoryId?: string;
  level?: string;
  status?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  instructorId?: string;
}

interface Pagination {
  page?: number;
  limit?: number;
}

class CourseService {
  /**
   * Generate slug from title
   */
  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  /**
   * Create course
   */
  async createCourse(data: CreateCourseData, instructorId: string): Promise<Course> {
    // Verify instructor exists
    const instructor = await User.findByPk(instructorId);
    if (!instructor) {
      throw new NotFoundError('Instructor not found');
    }

    if (instructor.role !== 'instructor' && instructor.role !== 'admin') {
      throw new ForbiddenError('Only instructors can create courses');
    }

    // Verify category exists
    const category = await Category.findByPk(data.categoryId);
    if (!category) {
      throw new NotFoundError('Category not found');
    }

    // Generate slug from title
    let slug = this.generateSlug(data.title);

    // Ensure slug is unique
    let slugExists = await Course.findOne({ where: { slug } });
    let counter = 1;
    while (slugExists) {
      slug = `${this.generateSlug(data.title)}-${counter}`;
      slugExists = await Course.findOne({ where: { slug } });
      counter++;
    }

    // Create course
    const course = await Course.create({
      ...data,
      slug,
      instructorId,
      status: 'draft',
      views: 0,
      price: data.price || 0
    });

    return course;
  }

  /**
   * Update course
   */
  async updateCourse(courseId: string, data: UpdateCourseData): Promise<Course> {
    const course = await Course.findByPk(courseId);

    if (!course) {
      throw new NotFoundError('Course not found');
    }

    // If title is being updated, regenerate slug
    if (data.title) {
      let slug = this.generateSlug(data.title);

      // Ensure slug is unique (exclude current course)
      let slugExists = await Course.findOne({
        where: {
          slug,
          id: { [Op.ne]: courseId }
        }
      });

      let counter = 1;
      while (slugExists) {
        slug = `${this.generateSlug(data.title)}-${counter}`;
        slugExists = await Course.findOne({
          where: {
            slug,
            id: { [Op.ne]: courseId }
          }
        });
        counter++;
      }

      data = { ...data, slug } as any;
    }

    // If categoryId is being updated, verify it exists
    if (data.categoryId) {
      const category = await Category.findByPk(data.categoryId);
      if (!category) {
        throw new NotFoundError('Category not found');
      }
    }

    // Update course
    await course.update(data);

    // Invalidate cache
    await cacheService.del(`course:${courseId}`);
    await cacheService.delPattern('courses:list:*');

    return course;
  }

  /**
   * Delete course
   */
  async deleteCourse(courseId: string): Promise<{ message: string }> {
    const course = await Course.findByPk(courseId);

    if (!course) {
      throw new NotFoundError('Course not found');
    }

    // Delete course (cascading will handle related records)
    await course.destroy();

    // Invalidate cache
    await cacheService.del(`course:${courseId}`);
    await cacheService.delPattern('courses:list:*');

    return { message: 'Course deleted successfully' };
  }

  /**
   * Get course by ID
   */
  async getCourseById(id: string): Promise<Course> {
    // Try to get from cache first
    const cacheKey = `course:${id}`;
    const cached = await cacheService.get(cacheKey);

    if (cached) {
      return cached;
    }

    // Fetch from database
    const course = await Course.findByPk(id, {
      include: [
        {
          model: User,
          as: 'instructor',
          attributes: ['id', 'fullName', 'email', 'avatar', 'bio']
        },
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'slug', 'icon']
        },
        {
          model: Section,
          as: 'sections',
          attributes: ['id', 'title', 'description', 'order'],
          include: [
            {
              model: Lesson,
              as: 'lessons',
              attributes: ['id', 'title', 'type', 'duration', 'order', 'isFree']
            }
          ],
          order: [['order', 'ASC']]
        }
      ]
    });

    if (!course) {
      throw new NotFoundError('Course not found');
    }

    // Increment views
    await course.increment('views');

    // Cache the result (30 minutes)
    await cacheService.set(cacheKey, course, 1800);

    return course;
  }

  /**
   * List courses with filters and pagination
   */
  async listCourses(filters: CourseFilters = {}, pagination: Pagination = {}): Promise<{
    courses: Course[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const page = pagination.page || 1;
    const limit = pagination.limit || 10;
    const offset = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (filters.categoryId) {
      where.categoryId = filters.categoryId;
    }

    if (filters.level) {
      where.level = filters.level;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.instructorId) {
      where.instructorId = filters.instructorId;
    }

    if (filters.search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${filters.search}%` } },
        { description: { [Op.iLike]: `%${filters.search}%` } }
      ];
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.price = {};
      if (filters.minPrice !== undefined) {
        where.price[Op.gte] = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        where.price[Op.lte] = filters.maxPrice;
      }
    }

    // Check cache
    const cacheKey = `courses:list:${JSON.stringify({ filters, page, limit })}`;
    const cached = await cacheService.get(cacheKey);

    if (cached) {
      return cached;
    }

    // Fetch courses
    const { count, rows } = await Course.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'instructor',
          attributes: ['id', 'fullName', 'avatar']
        },
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'slug', 'icon']
        }
      ],
      limit,
      offset,
      order: [['createdAt', 'DESC']],
      distinct: true
    });

    const result = {
      courses: rows,
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    };

    // Cache the result (5 minutes)
    await cacheService.set(cacheKey, result, 300);

    return result;
  }

  /**
   * Upload thumbnail
   */
  async uploadThumbnail(courseId: string, file: Express.Multer.File): Promise<Course> {
    const course = await Course.findByPk(courseId);

    if (!course) {
      throw new NotFoundError('Course not found');
    }

    try {
      // Upload to Cloudinary
      const result = await uploadToCloudinary(file.path, 'course-thumbnails', 'image');

      // Update course thumbnail
      await course.update({ thumbnail: result.secure_url });

      // Invalidate cache
      await cacheService.del(`course:${courseId}`);
      await cacheService.delPattern('courses:list:*');

      return course;
    } catch (error) {
      throw new Error('Failed to upload thumbnail');
    }
  }

  /**
   * Get courses by instructor
   */
  async getInstructorCourses(instructorId: string): Promise<Course[]> {
    const courses = await Course.findAll({
      where: { instructorId },
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'slug']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    return courses;
  }

  /**
   * Publish course
   */
  async publishCourse(courseId: string): Promise<Course> {
    const course = await Course.findByPk(courseId, {
      include: [
        {
          model: Section,
          as: 'sections',
          include: [
            {
              model: Lesson,
              as: 'lessons'
            }
          ]
        }
      ]
    });

    if (!course) {
      throw new NotFoundError('Course not found');
    }

    // Validate course has content
    if (!course.sections || course.sections.length === 0) {
      throw new BadRequestError('Course must have at least one section before publishing');
    }

    const hasLessons = course.sections.some((section: any) => section.lessons && section.lessons.length > 0);
    if (!hasLessons) {
      throw new BadRequestError('Course must have at least one lesson before publishing');
    }

    // Update course status
    await course.update({ status: 'published' });

    // Invalidate cache
    await cacheService.del(`course:${courseId}`);
    await cacheService.delPattern('courses:list:*');

    return course;
  }
}

export default new CourseService();
