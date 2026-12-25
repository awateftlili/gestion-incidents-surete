
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

import { config } from '../config.js';
import * as userModel from '../models/user.model.js';

// Register a new user
export const register = async ({
  fullName,
  email,
  password,
  role = 'ouvrier',
  siteId = null
}) => {
  const existingUser = await userModel.findByEmail(email);

  if (existingUser) {
    const error = new Error('Email already registered');
    error.statusCode = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await userModel.create({
    fullName,
    email,
    passwordHash,
    role,
    siteId
  });

  return user;
};

// Login an existing user
export const login = async ({ email, password }) => {
  const user = await userModel.findByEmail(email);

  if (!user || !user.is_active) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const passwordIsValid = await bcrypt.compare(
    password,
    user.password_hash
  );

  if (!passwordIsValid) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const token = jwt.sign(
    {
      sub: user.id,
      role: user.role,
      siteId: user.site_id
    },
    config.jwt.secret,
    {
      expiresIn: config.jwt.expiresIn
    }
  );

  return {
    user: {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role,
      siteId: user.site_id
    },
    token
  };
};
