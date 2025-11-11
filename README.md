# Noodle LMS - Learning Management System Backend API

A production-ready, feature-rich Learning Management System (LMS) backend API built with Node.js, TypeScript, Express, PostgreSQL, and Redis. Inspired by Noodle.so.

## 🚀 Features

### Core Features
- **User Management**: Registration, authentication (JWT), email verification, password reset
- **Role-Based Access Control (RBAC)**: Admin, Instructor, and Student roles
- **Course Management**: Complete CRUD operations for courses, sections, and lessons
- **Enrollment System**: Course enrollment, progress tracking, completion certificates
- **Quizzes & Assessments**: Multiple choice, true/false, and essay questions with auto-grading
- **Assignments**: Create, submit, and grade assignments
- **Discussion Forums**: Course-specific discussions with replies
- **Announcements**: Course announcements for enrolled students
- **Real-time Notifications**: Socket.io for instant updates
- **File Uploads**: Support for images, videos, and documents via Cloudinary
- **Certificate Generation**: Automatic PDF certificate generation on course completion
- **Analytics Dashboard**: Progress tracking, statistics, and insights
- **Caching**: Redis-based caching for improved performance
- **Email Notifications**: Automated emails for key events

### Technical Features
- **TypeScript**: Full type safety and better developer experience
- **RESTful API**: Well-structured REST endpoints
- **API Documentation**: Auto-generated Swagger/OpenAPI documentation
- **Input Validation**: Joi schema validation
- **Error Handling**: Centralized error handling with custom error classes
- **Security**: Helmet, CORS, rate limiting, password hashing (bcrypt)
- **Logging**: Winston logger with daily rotation
- **Database**: PostgreSQL with Sequelize ORM
- **Caching**: Redis for performance optimization
- **Queue System**: Bull for background jobs (emails, certificates)
- **Docker Support**: Multi-stage builds for development and production

## 📋 Prerequisites

- **Node.js**: v18 or higher
- **npm**: v9 or higher
- **PostgreSQL**: v15 or higher
- **Redis**: v7 or higher
- **Cloudinary Account**: For file uploads (optional)
- **SMTP Server**: For email notifications (Gmail, SendGrid, etc.)

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd lms-platform-boilerplate
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Copy the example environment file and configure it:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
# Server
NODE_ENV=development
PORT=5000
API_VERSION=v1

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=lms_db
DB_USER=postgres
DB_PASSWORD=your_password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_ACCESS_SECRET=your-super-secret-access-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
SMTP_FROM=Noodle LMS <noreply@noodle-lms.com>

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### 4. Database Setup
```bash
# Run migrations
npm run migrate

# (Optional) Seed sample data
npm run seed
```

### 5. Start the Server

**Development Mode:**
```bash
npm run dev
```

**Production Mode:**
```bash
npm run build
npm start
```

The server will start on `http://localhost:5000`

## 🐳 Docker Setup

### Development with Docker Compose
```bash
docker-compose up
```

### Production with Docker Compose
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Build Docker Image
```bash
# Development
docker build -f Dockerfile.dev -t lms-api:dev .

# Production
docker build -t lms-api:prod .
```

## 📚 API Documentation

Once the server is running, access the interactive API documentation at:
- **Swagger UI**: http://localhost:5000/api-docs

### Authentication
Most endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## 🔑 API Endpoints Overview

### Authentication (`/api/v1/auth`)
- `POST /register` - Register new user
- `POST /login` - Login user
- `POST /logout` - Logout user
- `POST /verify-email` - Verify email
- `POST /forgot-password` - Request password reset
- `POST /reset-password` - Reset password
- `POST /refresh-token` - Refresh access token

### Users (`/api/v1/users`)
- `GET /me` - Get current user profile
- `PUT /me` - Update profile
- `PUT /me/password` - Change password
- `POST /me/avatar` - Upload avatar
- `DELETE /me` - Delete account

### Courses (`/api/v1/courses`)
- `GET /` - List all courses (with filters)
- `GET /:id` - Get course details
- `POST /` - Create course (instructor)
- `PUT /:id` - Update course (instructor)
- `DELETE /:id` - Delete course (instructor)
- `POST /:id/thumbnail` - Upload thumbnail

### Enrollments (`/api/v1/enrollments`)
- `POST /` - Enroll in course
- `GET /my-enrollments` - Get user enrollments
- `GET /:id/progress` - Get enrollment progress
- `DELETE /:id` - Unenroll from course

## 🗂️ Project Structure

```
noodle-lms/
├── src/
│   ├── config/              # Configuration files
│   │   ├── database.ts      # Sequelize config
│   │   ├── redis.ts         # Redis client
│   │   ├── cloudinary.ts    # Cloudinary config
│   │   ├── email.ts         # Email config
│   │   ├── swagger.ts       # API documentation
│   │   └── socket.ts        # Socket.io setup
│   │
│   ├── models/              # Sequelize models (16 models)
│   │   ├── User.ts
│   │   ├── Course.ts
│   │   ├── Enrollment.ts
│   │   └── ...
│   │
│   ├── services/            # Business logic
│   │   ├── AuthService.ts
│   │   ├── UserService.ts
│   │   ├── CourseService.ts
│   │   └── EnrollmentService.ts
│   │
│   ├── controllers/         # Request handlers
│   │   ├── AuthController.ts
│   │   ├── UserController.ts
│   │   ├── CourseController.ts
│   │   └── EnrollmentController.ts
│   │
│   ├── routes/              # API routes
│   │   ├── auth.routes.ts
│   │   ├── user.routes.ts
│   │   ├── course.routes.ts
│   │   └── index.ts
│   │
│   ├── middlewares/         # Express middlewares
│   │   ├── auth.middleware.ts
│   │   ├── rbac.middleware.ts
│   │   ├── validation.middleware.ts
│   │   ├── upload.middleware.ts
│   │   ├── cache.middleware.ts
│   │   └── errorHandler.middleware.ts
│   │
│   ├── validators/          # Joi schemas
│   │   ├── auth.validator.ts
│   │   ├── user.validator.ts
│   │   └── course.validator.ts
│   │
│   ├── utils/               # Utility functions
│   │   ├── jwt.util.ts
│   │   ├── password.util.ts
│   │   ├── email.util.ts
│   │   ├── response.util.ts
│   │   └── logger.util.ts
│   │
│   ├── types/               # TypeScript types
│   │   └── express.d.ts
│   │
│   ├── app.ts               # Express app setup
│   └── server.ts            # Server entry point
│
├── logs/                    # Application logs
├── uploads/                 # Uploaded files
├── Dockerfile               # Production Dockerfile
├── Dockerfile.dev           # Development Dockerfile
├── docker-compose.yml       # Development compose
├── docker-compose.prod.yml  # Production compose
├── nginx.conf               # Nginx configuration
├── .env.example             # Environment variables example
├── tsconfig.json            # TypeScript config
└── package.json             # Dependencies
```

## 🔒 Security Features

- **Password Hashing**: Bcrypt with salt rounds
- **JWT Authentication**: Access and refresh tokens
- **Rate Limiting**: Protection against brute force attacks
- **Helmet**: Security headers
- **CORS**: Configurable cross-origin requests
- **Input Validation**: Joi schema validation
- **SQL Injection Prevention**: Sequelize ORM
- **XSS Protection**: Input sanitization

## 🧪 Testing

```bash
# Run all tests
npm test

# Run unit tests
npm run test:unit

# Run integration tests
npm run test:integration
```

## 📝 Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm start            # Start production server
npm test             # Run tests
npm run migrate      # Run database migrations
npm run migrate:undo # Undo last migration
npm run seed         # Seed database
npm run seed:undo    # Undo seeds
npm run lint         # Lint code
npm run format       # Format code
```

## 🌍 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment (development/production/test) | development |
| `PORT` | Server port | 5000 |
| `DB_HOST` | PostgreSQL host | localhost |
| `DB_PORT` | PostgreSQL port | 5432 |
| `DB_NAME` | Database name | lms_db |
| `REDIS_HOST` | Redis host | localhost |
| `REDIS_PORT` | Redis port | 6379 |
| `JWT_ACCESS_SECRET` | JWT secret for access tokens | - |
| `JWT_REFRESH_SECRET` | JWT secret for refresh tokens | - |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | - |
| `SMTP_HOST` | Email SMTP host | - |
| `FRONTEND_URL` | Frontend application URL | http://localhost:3000 |

## 📦 Database Models

- **User**: User accounts with roles
- **Category**: Course categories
- **Course**: Course information
- **Section**: Course sections
- **Lesson**: Individual lessons
- **Enrollment**: Student enrollments
- **LessonProgress**: Lesson completion tracking
- **Quiz**: Quizzes for lessons
- **QuizQuestion**: Quiz questions
- **QuizAttempt**: Student quiz attempts
- **Assignment**: Course assignments
- **AssignmentSubmission**: Student submissions
- **Discussion**: Course discussions
- **DiscussionReply**: Discussion replies
- **Announcement**: Course announcements
- **Certificate**: Completion certificates

## 🚦 Performance Optimization

- **Redis Caching**: Cache frequently accessed data
- **Database Indexing**: Optimized queries with indexes
- **Pagination**: Limit data transfer
- **Lazy Loading**: Load related data on demand
- **Connection Pooling**: Efficient database connections

## 📊 Monitoring & Logging

- **Winston Logger**: Structured logging with daily rotation
- **Morgan**: HTTP request logging
- **Health Check**: `/health` endpoint for monitoring
- **Error Tracking**: Centralized error handling

## 🔄 Background Jobs

Uses Bull (Redis-based queue) for:
- Email sending
- Certificate generation
- Notification delivery

## 🌐 Deployment

### Heroku
```bash
heroku create your-app-name
heroku addons:create heroku-postgresql:hobby-dev
heroku addons:create heroku-redis:hobby-dev
git push heroku main
```

### AWS / DigitalOcean / GCP
Use Docker compose for production deployment.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Authors

Your Name - [your-email@example.com](mailto:your-email@example.com)

## 🙏 Acknowledgments

- Inspired by [Noodle.so](https://noodle.so)
- Built with modern Node.js best practices
- Production-ready architecture

## 📞 Support

For support, email support@noodle-lms.com or open an issue in the repository.

---

**Made with ❤️ using TypeScript, Node.js, and PostgreSQL**
