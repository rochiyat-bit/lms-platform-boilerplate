import { Request, Response, NextFunction } from 'express';
import { Schema } from 'joi';
import { ValidationError } from '../utils/errors.util';

/**
 * Validate request using Joi schema
 */
export const validate = (schema: Schema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const { error, value } = schema.validate(req.body, {
        abortEarly: false,
        stripUnknown: true
      });

      if (error) {
        const errors = error.details.map((detail) => detail.message);
        throw new ValidationError('Validation failed', errors);
      }

      // Replace request body with validated value
      req.body = value;

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Validate query parameters
 */
export const validateQuery = (schema: Schema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const { error, value } = schema.validate(req.query, {
        abortEarly: false,
        stripUnknown: true
      });

      if (error) {
        const errors = error.details.map((detail) => detail.message);
        throw new ValidationError('Query validation failed', errors);
      }

      req.query = value;

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Validate route parameters
 */
export const validateParams = (schema: Schema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const { error, value } = schema.validate(req.params, {
        abortEarly: false,
        stripUnknown: true
      });

      if (error) {
        const errors = error.details.map((detail) => detail.message);
        throw new ValidationError('Params validation failed', errors);
      }

      req.params = value;

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default { validate, validateQuery, validateParams };
