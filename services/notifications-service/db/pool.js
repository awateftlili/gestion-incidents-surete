import pg from 'pg';
import { config } from '../config.js';

const { Pool } = pg;

export const pool = new Pool(config.db);

export const testDatabaseConnection = async () => {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
  } finally {
    client.release();
  }
};
