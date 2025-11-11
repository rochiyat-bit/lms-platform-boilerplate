import { Request, Response, NextFunction } from 'express';
import { ValidationError as SequelizeValidationError, UniqueConstraintError, ForeignKeyConstraintError } from 'sequelize';
import { AppError, ValidationError } from '../utils/errors.util';
import logger from '../utils/logger.util';

/**
 * Global error handler middleware
 */
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let statusCode = 500;
  let message = 'Internal server error';
  let errors: any[] = [];

  // Handle custom AppError
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;

    if (err instanceof ValidationError) {
      errors = err.errors;
    }
  }
  // Handle Sequelize validation errors
  else if (err instanceof SequelizeValidationError) {
    statusCode = 400;
    message = 'Validation error';
    errors = err.errors.map((e: any) => e.message);
  }
  // Handle Sequelize unique constraint errors
  else if (err instanceof UniqueConstraintError) {
    statusCode = 409;
    message = 'Resource already exists';
    errors = err.errors.map((e: any) => `${e.path} must be unique`);
  }
  // Handle Sequelize foreign key constraint errors
  else if (err instanceof ForeignKeyConstraintError) {
    statusCode = 400;
    message = 'Invalid reference to related resource';
  }
  // Handle JWT errors
  else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }
  // Handle multer errors
  else if (err.name === 'MulterError') {
    statusCode = 400;
    message = `File upload error: ${err.message}`;
  }

  // Log error
  logger.error('Error:', {
    message: err.message,
    stack: err.stack,
    statusCode,
    path: req.path,
    method: req.method
  });

  // Send error response
  const response: any = {
    success: false,
    message,
    statusCode
  };

  if (errors.length > 0) {
    response.errors = errors;
  }

  // Include stack trace in development
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

/**
 * 404 Not Found handler
 */
export const notFoundHandler = (req: Request, res: Response, next: NextFunction): void => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
    statusCode: 404
  });
};

export default { errorHandler, notFoundHandler };
