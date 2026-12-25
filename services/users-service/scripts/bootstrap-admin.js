
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcrypt';

import { pool } from '../db/pool.js';

const createFirstAdmin = async () => {
  const fullName = process.env.ADMIN_FULL_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (!fullName || !email) {
    throw new Error('ADMIN_FULL_NAME and ADMIN_EMAIL are required');
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Invalid administrator email');
  }

  const password = randomBytes(24).toString('base64url');
  const passwordHash = await bcrypt.hash(password, 12);

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Prevent concurrent bootstrap operations
    await client.query(
      'SELECT pg_advisory_xact_lock($1)',
      [20261224]
    );

    const existingAdmin = await client.query(
      `SELECT id FROM users
       WHERE role = 'administrateur'
       LIMIT 1`
    );

    if (existingAdmin.rowCount > 0) {
      throw new Error('An administrator already exists. Bootstrap refused.');
    }

    const result = await client.query(
      `INSERT INTO users (
        full_name,
        email,
        password_hash,
        role
      )
      VALUES ($1, $2, $3, 'administrateur')
      RETURNING id, full_name, email, role`,
      [fullName, email, passwordHash]
    );

    await client.query('COMMIT');

    console.log('\nFirst administrator created successfully.');
    console.log('User:', result.rows[0]);
    console.log('Temporary password:', password);
    console.log('Save this password securely. It will not be displayed again.\n');

  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

try {
  await createFirstAdmin();
} catch (error) {
  console.error('Bootstrap failed:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
