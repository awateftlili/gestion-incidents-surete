import Joi from 'joi';

export const createCorrectiveActionSchema = Joi.object({
  description: Joi.string().trim().min(5).max(1000).required(),
  assignedTo: Joi.string().uuid().optional().allow(null),
  dueDate: Joi.date().iso().optional().allow(null),
  status: Joi.string().valid('a_faire', 'en_cours', 'terminee').default('a_faire'),
});

export const updateCorrectiveActionStatusSchema = Joi.object({
  status: Joi.string().valid('a_faire', 'en_cours', 'terminee').required(),
});
