import { pool } from '../db/pool.js';

export const findAllNotifications = async () => {
  const result = await pool.query(
    'SELECT * FROM notifications ORDER BY created_at DESC'
  );
  return result.rows;
};

export const createNotification = async ({ userId, title, message }) => {
  const result = await pool.query(
    `INSERT INTO notifications (user_id, title, message, is_read)
     VALUES ($1, $2, $3, false)
     RETURNING *`,
    [userId || 1, title, message]
  );
  return result.rows[0];
};

export const markNotificationAsRead = async (id) => {
  const result = await pool.query(
    `UPDATE notifications
     SET is_read = true
     WHERE id = $1
     RETURNING *`,
    [id]
  );
  return result.rows[0];
};
