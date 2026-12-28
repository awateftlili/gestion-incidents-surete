
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({
  path: path.join(currentDirectory, '.env')
});

const requiredVariables = [
  'PORT',
  'USERS_SERVICE_URL',
  'INCIDENTS_SERVICE_URL',
  'NOTIFICATIONS_SERVICE_URL'
];

for (const variable of requiredVariables) {
  if (!process.env[variable]) {
    throw new Error(`Missing environment variable: ${variable}`);
  }
}

export const config = {
  port: Number(process.env.PORT),
  nodeEnv: process.env.NODE_ENV || 'development',

  services: {
    users: process.env.USERS_SERVICE_URL,
    incidents: process.env.INCIDENTS_SERVICE_URL,
    notifications: process.env.NOTIFICATIONS_SERVICE_URL
  }
};
