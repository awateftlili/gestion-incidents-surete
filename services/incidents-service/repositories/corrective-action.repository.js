import { pool } from '../db/pool.js';

export const createCorrectiveAction = async ({
  incidentId,
  description,
  assignedTo,
  dueDate,
  status,
  createdBy,
}) => {
  const result = await pool.query(
    `INSERT INTO corrective_actions (
      incident_id, description, assigned_to, due_date, status, created_by
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *`,
    [incidentId, description, assignedTo || null, dueDate || null, status || 'a_faire', createdBy]
  );
  return result.rows[0];
};

export const findActionsByIncidentId = async (incidentId) => {
  const result = await pool.query(
    `SELECT * FROM corrective_actions
     WHERE incident_id = $1
     ORDER BY created_at DESC`,
    [incidentId]
  );
  return result.rows;
};

export const updateActionStatus = async (actionId, status) => {
  const completedAt = status === 'terminee' ? new Date() : null;
  const result = await pool.query(
    `UPDATE corrective_actions
     SET status = $1, completed_at = $2, updated_at = NOW()
     WHERE id = $3
     RETURNING *`,
    [status, completedAt, actionId]
  );
  return result.rows[0];
};
