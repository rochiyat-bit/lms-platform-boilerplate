# Noodle LMS API Documentation

Complete API reference for the Noodle Learning Management System.

## Base URL

```
Development: http://localhost:5000/api/v1
Production: https://your-domain.com/api/v1
```

## Authentication

Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": ["Detail 1", "Detail 2"],
  "statusCode": 400
}
```

### Paginated Response
```json
{
  "success": true,
  "message": "Success",
  "data": [...],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

## Authentication Endpoints

### Register User
```http
POST /auth/register
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123!",
  "fullName": "John Doe",
  "role": "student"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "fullName": "John Doe",
      "role": "student",
      "isVerified": false
    },
    "tokens": {
      "accessToken": "jwt_token",
      "refreshToken": "jwt_token"
    }
  }
}
```

### Login
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123!"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "tokens": {
      "accessToken": "jwt_token",
      "refreshToken": "jwt_token"
    }
  }
}
```

### Verify Email
```http
POST /auth/verify-email?token=verification_token
```

**Response:** `200 OK`

### Forgot Password
```http
POST /auth/forgot-password
```

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

### Reset Password
```http
POST /auth/reset-password
```

**Request Body:**
```json
{
  "token": "reset_token",
  "newPassword": "NewPassword123!"
}
```

### Refresh Token
```http
POST /auth/refresh-token
```

**Request Body:**
```json
{
  "refreshToken": "jwt_refresh_token"
}
```

## User Endpoints

### Get Current User Profile
```http
GET /users/me
Authorization: Bearer <token>
```

### Update Profile
```http
PUT /users/me
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "fullName": "Jane Doe",
  "bio": "Learning enthusiast"
}
```

### Change Password
```http
PUT /users/me/password
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "currentPassword": "OldPassword123!",
  "newPassword": "NewPassword123!"
}
```

### Upload Avatar
```http
POST /users/me/avatar
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Form Data:**
- `avatar`: Image file

## Course Endpoints

### List Courses
```http
GET /courses?category=uuid&level=beginner&search=nodejs&page=1&limit=10
```

**Query Parameters:**
- `category` (optional): Category UUID
- `level` (optional): beginner | intermediate | advanced
- `search` (optional): Search in title and description
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)

**Response:** `200 OK` (Paginated)

### Get Course Details
```http
GET /courses/:id
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Full-Stack Web Development",
    "description": "...",
    "thumbnail": "url",
    "level": "intermediate",
    "status": "published",
    "price": 49.99,
    "instructor": {
      "id": "uuid",
      "fullName": "John Instructor"
    },
    "category": {
      "id": "uuid",
      "name": "Web Development"
    },
    "sections": [
      {
        "id": "uuid",
        "title": "Introduction",
        "lessons": [...]
      }
    ]
  }
}
```

### Create Course (Instructor/Admin only)
```http
POST /courses
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "title": "Course Title",
  "description": "Course description",
  "categoryId": "category_uuid",
  "level": "beginner",
  "price": 0,
  "language": "English"
}
```

### Update Course
```http
PUT /courses/:id
Authorization: Bearer <token>
```

### Delete Course
```http
DELETE /courses/:id
Authorization: Bearer <token>
```

### Upload Course Thumbnail
```http
POST /courses/:id/thumbnail
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Form Data:**
- `image`: Image file

## Enrollment Endpoints

### Enroll in Course
```http
POST /enrollments
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "courseId": "course_uuid"
}
```

### Get My Enrollments
```http
GET /enrollments/my-enrollments
Authorization: Bearer <token>
```

### Get Enrollment Progress
```http
GET /enrollments/:id/progress
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "enrollment": {
      "id": "uuid",
      "progress": 45.5,
      "status": "active"
    },
    "stats": {
      "totalLessons": 20,
      "completedLessons": 9,
      "timeSpent": 3600
    }
  }
}
```

### Unenroll from Course
```http
DELETE /enrollments/:id
Authorization: Bearer <token>
```

## Status Codes

- `200 OK` - Request successful
- `201 Created` - Resource created successfully
- `204 No Content` - Request successful, no content to return
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Authentication required or failed
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource already exists
- `422 Unprocessable Entity` - Validation failed
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server error

## Rate Limiting

- General API: 100 requests per 15 minutes
- Login: 5 attempts per 15 minutes
- Registration: 3 attempts per hour
- Password Reset: 3 requests per hour

## Pagination

List endpoints support pagination using `page` and `limit` query parameters.

**Example:**
```
GET /courses?page=2&limit=20
```

## Filtering & Search

Courses can be filtered by:
- `category`: Category UUID
- `level`: beginner, intermediate, advanced
- `search`: Searches in title and description

## Interactive Documentation

For interactive API documentation with request/response examples, visit:
```
http://localhost:5000/api-docs
```

---

For more details, see the [main README](README.md).
