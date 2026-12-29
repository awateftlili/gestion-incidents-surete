
import { pool } from '../db/pool.js';

export const findAllActive = async () => {
  const query = `
    SELECT
      id,
      name,
      code,
      is_active,
      created_at
    FROM sites
    WHERE is_active = TRUE
    ORDER BY name ASC
  `;

  const result = await pool.query(query);

  return result.rows;
};
