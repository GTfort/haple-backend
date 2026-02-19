import Joi from 'joi';

export const trackEventSchema = Joi.object({
  businessId: Joi.string().uuid().required(),
});
