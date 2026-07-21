import swaggerJsdoc from 'swagger-jsdoc';
import dotenv from 'dotenv';

dotenv.config();

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Noodle LMS API Documentation',
      version: '1.0.0',
      description: 'Complete API documentation for Noodle Learning Management System',
      contact: {
        name: 'API Support',
        email: 'support@noodle-lms.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 5000}/api/${process.env.API_VERSION || 'v1'}`,
        description: 'Development server'
      },
      {
        url: `https://api.noodle-lms.com/api/${process.env.API_VERSION || 'v1'}`,
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token'
        }
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              example: 'Error message'
            },
            errors: {
              type: 'array',
              items: {
                type: 'string'
              }
            },
            statusCode: {
              type: 'integer',
              example: 400
            }
          }
        },
        Success: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              example: 'Operation successful'
            },
            data: {
              type: 'object'
            }
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ],
    tags: [
      { name: 'Authentication', description: 'Authentication endpoints' },
      { name: 'Users', description: 'User management endpoints' },
      { name: 'Categories', description: 'Category management endpoints' },
      { name: 'Courses', description: 'Course management endpoints' },
      { name: 'Sections', description: 'Section management endpoints' },
      { name: 'Lessons', description: 'Lesson management endpoints' },
      { name: 'Enrollments', description: 'Enrollment management endpoints' },
      { name: 'Quizzes', description: 'Quiz management endpoints' },
      { name: 'Assignments', description: 'Assignment management endpoints' },
      { name: 'Discussions', description: 'Discussion forum endpoints' },
      { name: 'Announcements', description: 'Announcement endpoints' },
      { name: 'Analytics', description: 'Analytics and reporting endpoints' },
      { name: 'Certificates', description: 'Certificate management endpoints' }
    ]
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts']
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
