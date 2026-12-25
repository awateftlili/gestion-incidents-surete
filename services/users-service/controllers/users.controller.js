
import Joi from 'joi';

import * as userModel from '../models/user.model.js';
import * as authService from '../services/auth.service.js';

const createUserSchema = Joi.object({
  fullName: Joi.string().trim().min(3).max(150).required(),
  email: Joi.string().trim().email().max(255).required(),
  password: Joi.string().min(12).max(128).required(),
  siteId: Joi.string().uuid().allow(null).optional()
}).unknown(false);

const createSafetyOfficerSchema = Joi.object({
  fullName: Joi.string().trim().min(3).max(150).required(),
  email: Joi.string().trim().email().max(255).required(),
  password: Joi.string().min(12).max(128).required(),
  siteId: Joi.string().uuid().required()
}).unknown(false);

// List all users
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await userModel.findAll();

    return res.status(200).json({
      success: true,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

// Create an employee account
export const createUser = async (req, res, next) => {
  try {
    const { error, value } = createUserSchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user data',
        details: error.details.map((detail) => detail.message)
      });
    }

    const user = await authService.register({
      ...value,
      role: 'ouvrier'
    });

    return res.status(201).json({
      success: true,
      message: 'Employee account created successfully',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// Create a safety officer account
export const createSafetyOfficer = async (req, res, next) => {
  try {
    const { error, value } = createSafetyOfficerSchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Invalid safety officer data',
        details: error.details.map((detail) => detail.message)
      });
    }

    const user = await authService.register({
      ...value,
      role: 'responsable_surete'
    });

    return res.status(201).json({
      success: true,
      message: 'Safety officer account created successfully',
      data: user
    });
  } catch (error) {
    next(error);
  }
};
