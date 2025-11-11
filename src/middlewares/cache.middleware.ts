import { Request, Response, NextFunction } from 'express';
import { cacheService } from '../config/redis';
import logger from '../utils/logger.util';

/**
 * Cache middleware for GET requests
 */
export const cache = (ttl: number = 300) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    // Skip cache for authenticated users (optional)
    // Uncomment if you want to skip cache for logged-in users
    // if (req.user) {
    //   return next();
    // }

    try {
      // Generate cache key from URL and query params
      const cacheKey = `cache:${req.originalUrl || req.url}`;

      // Try to get cached data
      const cachedData = await cacheService.get(cacheKey);

      if (cachedData) {
        logger.info(`Cache hit for ${cacheKey}`);
        return res.json(cachedData);
      }

      // Store original res.json function
      const originalJson = res.json.bind(res);

      // Override res.json to cache the response
      res.json = function (body: any) {
        // Cache the response
        cacheService.set(cacheKey, body, ttl).catch((err) => {
          logger.error('Cache set error:', err);
        });

        // Send the response
        return originalJson(body);
      };

      next();
    } catch (error) {
      logger.error('Cache middleware error:', error);
      next();
    }
  };
};

/**
 * Clear cache by pattern
 */
export const clearCache = (pattern: string) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await cacheService.delPattern(pattern);
      logger.info(`Cache cleared for pattern: ${pattern}`);
      next();
    } catch (error) {
      logger.error('Clear cache error:', error);
      next();
    }
  };
};

/**
 * Clear cache for specific key
 */
export const clearCacheKey = (key: string) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await cacheService.del(key);
      logger.info(`Cache cleared for key: ${key}`);
      next();
    } catch (error) {
      logger.error('Clear cache key error:', error);
      next();
    }
  };
};

export default { cache, clearCache, clearCacheKey };
