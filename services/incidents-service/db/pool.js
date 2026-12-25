import pg from 'pg';
import { config } from '../config.js';

const { Pool } = pg;

export const pool = new Pool({
  ...config.database,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000
});

pool.on('error', (error) => {
  console.error('Unexpected PostgreSQL error:', error.message);
});

export const testDatabaseConnection = async () => {
  const result = await pool.query('SELECT NOW() AS current_time');
  return result.rows[0];
};
