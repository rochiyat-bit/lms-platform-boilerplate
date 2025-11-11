import { Response } from 'express';

export interface ApiResponse {
  success: boolean;
  message?: string;
  data?: any;
  errors?: any[];
  statusCode?: number;
  pagination?: PaginationMeta;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

/**
 * Send success response
 */
export const success = (
  res: Response,
  data: any = null,
  message: string = 'Success',
  statusCode: number = 200
): Response => {
  const response: ApiResponse = {
    success: true,
    message,
    data,
    statusCode
  };

  return res.status(statusCode).json(response);
};

/**
 * Send error response
 */
export const error = (
  res: Response,
  message: string = 'Error occurred',
  statusCode: number = 500,
  errors: any[] = []
): Response => {
  const response: ApiResponse = {
    success: false,
    message,
    errors,
    statusCode
  };

  return res.status(statusCode).json(response);
};

/**
 * Send paginated response
 */
export const paginated = (
  res: Response,
  data: any[],
  pagination: PaginationMeta,
  message: string = 'Success',
  statusCode: number = 200
): Response => {
  const response: ApiResponse = {
    success: true,
    message,
    data,
    pagination,
    statusCode
  };

  return res.status(statusCode).json(response);
};

/**
 * Send created response
 */
export const created = (
  res: Response,
  data: any = null,
  message: string = 'Resource created successfully'
): Response => {
  return success(res, data, message, 201);
};

/**
 * Send no content response
 */
export const noContent = (res: Response): Response => {
  return res.status(204).send();
};

export default {
  success,
  error,
  paginated,
  created,
  noContent
};
