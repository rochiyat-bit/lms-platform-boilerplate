import Joi from 'joi';

export const updateProfileSchema = Joi.object({
  fullName: Joi.string()
    .optional()
    .messages({
      'string.base': 'Full name must be a string',
    }),
  bio: Joi.string()
    .optional()
    .messages({
      'string.base': 'Bio must be a string',
    }),
}).min(1).messages({
  'object.min': 'At least one field must be provided',
});

export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string()
    .required()
    .messages({
      'any.required': 'Current password is required',
    }),
  newPassword: Joi.string()
    .min(8)
    .required()
    .messages({
      'string.min': 'New password must be at least 8 characters long',
      'any.required': 'New password is required',
    }),
});
