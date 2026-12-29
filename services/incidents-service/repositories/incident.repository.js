import { pool } from '../db/pool.js';

export const createIncident = async ({
  title,
  description,
  siteId,
  reportedBy,
  locationDescription,
  occurredAt
}) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const incidentQuery = `
      INSERT INTO incidents (
        title,
        description,
        site_id,
        reported_by,
        location_description,
        occurred_at
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const values = [
      title,
      description,
      siteId,
      reportedBy,
      locationDescription || null,
      occurredAt
    ];

    const incidentResult = await client.query(
      incidentQuery,
      values
    );

    const incident = incidentResult.rows[0];

    await client.query(
      `INSERT INTO incident_history (
        incident_id,
        changed_by,
        action,
        new_values
      )
      VALUES ($1, $2, $3, $4)`,
      [
        incident.id,
        reportedBy,
        'incident.created',
        JSON.stringify(incident)
      ]
    );

    await client.query('COMMIT');

    return incident;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const findIncidentById = async (id) => {
  const result = await pool.query(
    'SELECT * FROM incidents WHERE id = $1',
    [id]
  );

  return result.rows[0] || null;
};

export const findIncidentsByReporter = async (userId) => {
  const result = await pool.query(
    `SELECT * FROM incidents
     WHERE reported_by = $1
     ORDER BY reported_at DESC`,
    [userId]
  );

  return result.rows;
};
export const findIncidentsBySite = async (siteId) => {
  const result = await pool.query(
    `SELECT *
     FROM incidents
     WHERE site_id = $1
     ORDER BY reported_at DESC`,
    [siteId]
  );

  return result.rows;
};

export const findAllIncidents = async () => {
  const result = await pool.query(
    `SELECT *
     FROM incidents
     ORDER BY reported_at DESC`
  );

  return result.rows;
};export const updateIncidentStatus = async ({
  incidentId,
  status,
  changedBy
}) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const currentResult = await client.query(
      'SELECT * FROM incidents WHERE id = $1 FOR UPDATE',
      [incidentId]
    );

    if (currentResult.rows.length === 0) {
      const error = new Error('Incident not found');
      error.statusCode = 404;
      throw error;
    }

       const oldIncident = currentResult.rows[0];

    const updatedResult = await client.query(
      `UPDATE incidents
       SET status = $1::incident_status,
           resolved_at = CASE
             WHEN $1::incident_status = 'traite'::incident_status THEN NOW()
             ELSE resolved_at
           END,
           closed_at = CASE
             WHEN $1::incident_status = 'cloture'::incident_status THEN NOW()
             ELSE closed_at
           END,
           updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [status, incidentId]
    );

    const updatedIncident = updatedResult.rows[0];

    await client.query(
      `INSERT INTO incident_history (
        incident_id,
        changed_by,
        action,
        old_values,
        new_values
      )
      VALUES ($1, $2, $3, $4, $5)`,
      [
        incidentId,
        changedBy,
        'incident.status_changed',
        JSON.stringify({ status: oldIncident.status }),
        JSON.stringify({ status: updatedIncident.status })
      ]
    );

    await client.query('COMMIT');

    return updatedIncident;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};