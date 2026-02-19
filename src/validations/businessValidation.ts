import Joi from 'joi';

export const createBusinessSchema = Joi.object({
  name: Joi.string().required().max(100),
  category: Joi.string().required(),
  whatsappNumber: Joi.string().required().pattern(/^\+?[0-9]{10,15}$/),
  campusLocation: Joi.string().required(),
  description: Joi.string().max(500).optional(),
});

export const updateBusinessSchema = Joi.object({
  name: Joi.string().max(100).optional(),
  category: Joi.string().optional(),
  whatsappNumber: Joi.string().pattern(/^\+?[0-9]{10,15}$/).optional(),
  campusLocation: Joi.string().optional(),
  description: Joi.string().max(500).optional(),
}).min(1);
