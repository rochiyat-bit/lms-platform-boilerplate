import Joi from 'joi';

export const createCourseSchema = Joi.object({
  title: Joi.string()
    .required()
    .messages({
      'any.required': 'Title is required',
    }),
  description: Joi.string()
    .optional()
    .messages({
      'string.base': 'Description must be a string',
    }),
  categoryId: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'Category ID must be a valid UUID',
      'any.required': 'Category ID is required',
    }),
  level: Joi.string()
    .valid('beginner', 'intermediate', 'advanced')
    .required()
    .messages({
      'any.only': 'Level must be one of: beginner, intermediate, advanced',
      'any.required': 'Level is required',
    }),
  price: Joi.number()
    .min(0)
    .optional()
    .messages({
      'number.min': 'Price must be 0 or greater',
      'number.base': 'Price must be a number',
    }),
  language: Joi.string()
    .optional()
    .messages({
      'string.base': 'Language must be a string',
    }),
});

export const updateCourseSchema = Joi.object({
  title: Joi.string()
    .optional()
    .messages({
      'string.base': 'Title must be a string',
    }),
  description: Joi.string()
    .optional()
    .messages({
      'string.base': 'Description must be a string',
    }),
  categoryId: Joi.string()
    .uuid()
    .optional()
    .messages({
      'string.guid': 'Category ID must be a valid UUID',
    }),
  level: Joi.string()
    .valid('beginner', 'intermediate', 'advanced')
    .optional()
    .messages({
      'any.only': 'Level must be one of: beginner, intermediate, advanced',
    }),
  price: Joi.number()
    .min(0)
    .optional()
    .messages({
      'number.min': 'Price must be 0 or greater',
      'number.base': 'Price must be a number',
    }),
  language: Joi.string()
    .optional()
    .messages({
      'string.base': 'Language must be a string',
    }),
}).min(1).messages({
  'object.min': 'At least one field must be provided',
});

export const courseQuerySchema = Joi.object({
  category: Joi.string()
    .uuid()
    .optional()
    .messages({
      'string.guid': 'Category must be a valid UUID',
    }),
  level: Joi.string()
    .valid('beginner', 'intermediate', 'advanced')
    .optional()
    .messages({
      'any.only': 'Level must be one of: beginner, intermediate, advanced',
    }),
  search: Joi.string()
    .optional()
    .messages({
      'string.base': 'Search must be a string',
    }),
  page: Joi.number()
    .integer()
    .min(1)
    .default(1)
    .optional()
    .messages({
      'number.min': 'Page must be at least 1',
      'number.base': 'Page must be a number',
    }),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(10)
    .optional()
    .messages({
      'number.min': 'Limit must be at least 1',
      'number.max': 'Limit must not exceed 100',
      'number.base': 'Limit must be a number',
    }),
});
