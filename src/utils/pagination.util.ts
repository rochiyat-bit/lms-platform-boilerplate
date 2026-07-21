import { PaginationMeta } from './response.util';

export interface PaginationOptions {
  page?: number;
  limit?: number;
}

export interface PaginationResult {
  offset: number;
  limit: number;
  page: number;
}

/**
 * Calculate pagination offset and limit
 */
export const calculatePagination = (
  page: number = 1,
  limit: number = 10
): PaginationResult => {
  const validPage = Math.max(1, page);
  const validLimit = Math.min(Math.max(1, limit), 100); // Max 100 items per page
  const offset = (validPage - 1) * validLimit;

  return {
    offset,
    limit: validLimit,
    page: validPage
  };
};

/**
 * Get pagination metadata
 */
export const getPaginationMeta = (
  total: number,
  page: number,
  limit: number
): PaginationMeta => {
  const totalPages = Math.ceil(total / limit);

  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1
  };
};

/**
 * Parse pagination from query params
 */
export const parsePaginationParams = (query: any): PaginationResult => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 10;

  return calculatePagination(page, limit);
};

export default {
  calculatePagination,
  getPaginationMeta,
  parsePaginationParams
};
