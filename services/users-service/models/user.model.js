import { pool } from '../db/pool.js';

// البحث عن مستخدم باستعمال البريد الإلكتروني
export const findByEmail = async (email) => {
  const query = `
    SELECT
      id,
      full_name,
      email,
      password_hash,
      role,
      site_id,
      is_active,
      created_at
    FROM users
    WHERE LOWER(email) = LOWER($1)
    LIMIT 1
  `;

  const result = await pool.query(query, [email]);

  return result.rows[0] || null;
};

// البحث عن مستخدم باستعمال ID
export const findById = async (id) => {
  const query = `
    SELECT
      id,
      full_name,
      email,
      role,
      site_id,
      is_active,
      created_at
    FROM users
    WHERE id = $1
    LIMIT 1
  `;

  const result = await pool.query(query, [id]);

  return result.rows[0] || null;
};

// إنشاء مستخدم جديد
export const create = async ({
  fullName,
  email,
  passwordHash,
  role = 'ouvrier',
  siteId = null
}) => {
  const query = `
    INSERT INTO users (
      full_name,
      email,
      password_hash,
      role,
      site_id
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING
      id,
      full_name,
      email,
      role,
      site_id,
      is_active,
      created_at
  `;

  const values = [
    fullName,
    email,
    passwordHash,
    role,
    siteId
  ];

  const result = await pool.query(query, values);

  return result.rows[0];
};

// عرض جميع المستخدمين
export const findAll = async () => {
  const query = `
    SELECT
      id,
      full_name,
      email,
      role,
      site_id,
      is_active,
      created_at
    FROM users
    ORDER BY created_at DESC
  `;

  const result = await pool.query(query);

  return result.rows;
};
// Find active safety officers assigned to a specific site
export const findActiveSafetyOfficersBySite = async (siteId) => {
  const query = `
    SELECT
      id,
      full_name,
      email,
      role,
      site_id
    FROM users
    WHERE role = 'responsable_surete'
      AND site_id = $1
      AND is_active = true
    ORDER BY full_name ASC
  `;

  const result = await pool.query(query, [siteId]);

  return result.rows;
};
// Find an active user by ID for internal services
export const findActiveUserById = async (userId) => {
  const query = `
    SELECT
      id,
      full_name,
      role,
      site_id
    FROM users
    WHERE id = $1
      AND is_active = true
    LIMIT 1
  `;

  const result = await pool.query(query, [userId]);

  return result.rows[0] || null;
};
