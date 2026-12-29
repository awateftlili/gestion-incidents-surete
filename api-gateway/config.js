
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

const port = Number(process.env.PORT);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid port number between 1 and 65535');
}

export const config = {
  port,
  nodeEnv: process.env.NODE_ENV || 'development',

  services: {
    users: process.env.USERS_SERVICE_URL,
    incidents: process.env.INCIDENTS_SERVICE_URL,
    notifications: process.env.NOTIFICATIONS_SERVICE_URL
  }
};
