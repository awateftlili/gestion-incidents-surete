import Joi from 'joi';

export const createIncidentSchema = Joi.object({
  title: Joi.string().trim().min(3).max(200).required(),

  description: Joi.string().trim().min(10).required(),

  locationDescription: Joi.string()
    .trim()
    .max(255)
    .allow('', null)
    .optional(),

  occurredAt: Joi.date().iso().required()
}).unknown(false);
