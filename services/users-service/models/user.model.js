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