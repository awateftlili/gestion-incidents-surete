import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({
  path: path.join(currentDirectory, '.env')
});

const requiredVariables = [
  'PORT',
  'MONGODB_URI',
  'RABBITMQ_URL',
  'JWT_SECRET',
  'INTERNAL_SERVICE_TOKEN'
];

const missingVariables = requiredVariables.filter(
  (variable) => !process.env[variable]
);

if (missingVariables.length > 0) {
  throw new Error(
    `Missing environment variables: ${missingVariables.join(', ')}`
  );
}

export const config = {
  port: Number(process.env.PORT),
  mongodbUri: process.env.MONGODB_URI,
  rabbitmqUrl: process.env.RABBITMQ_URL,
  jwtSecret: process.env.JWT_SECRET,
  usersServiceUrl: process.env.USERS_SERVICE_URL || 'http://localhost:4001',
  internalServiceToken: process.env.INTERNAL_SERVICE_TOKEN,
  nodeEnv: process.env.NODE_ENV || 'development'
};
