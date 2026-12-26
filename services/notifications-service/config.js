import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 4003,
  nodeEnv: process.env.NODE_ENV || 'development',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5433,
    database: process.env.DB_NAME || 'notifications_db',
    user: process.env.DB_USER || 'users_admin',
    password: process.env.DB_PASSWORD || 'password123',
  },
  jwtSecret: process.env.JWT_SECRET || 'secret_rania_2026',
};
