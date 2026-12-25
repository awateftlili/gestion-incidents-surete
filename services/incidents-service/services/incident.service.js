import { createIncidentSchema } from '../domain/incident.schema.js';
import * as incidentRepository from '../repositories/incident.repository.js';

export const createIncident = async (data, user) => {
  const { error, value } = createIncidentSchema.validate(data, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const validationError = new Error(
      error.details.map((detail) => detail.message).join(', ')
    );

    validationError.statusCode = 400;
    throw validationError;
  }

  if (!user.siteId) {
    const siteError = new Error(
      'Your account is not assigned to a site'
    );

    siteError.statusCode = 403;
    throw siteError;
  }

  return incidentRepository.createIncident({
    title: value.title,
    description: value.description,
    siteId: user.siteId,
    reportedBy: user.id,
    locationDescription: value.locationDescription,
    occurredAt: value.occurredAt
  });
};
export const getMyIncidents = async (user) => {
  return incidentRepository.findIncidentsByReporter(user.id);
};
export const getIncidents = async (user) => {
  if (user.role === 'ouvrier') {
    return incidentRepository.findIncidentsByReporter(user.id);
  }

  if (user.role === 'responsable_surete') {
    if (!user.siteId) {
      const error = new Error(
        'Your account is not assigned to a site'
      );

      error.statusCode = 403;
      throw error;
    }

    return incidentRepository.findIncidentsBySite(user.siteId);
  }

  if (user.role === 'administrateur') {
    return incidentRepository.findAllIncidents();
  }

  const error = new Error('You do not have permission to view incidents');
  error.statusCode = 403;
  throw error;
};
export const getIncidentById = async (incidentId, user) => {
  const incident = await incidentRepository.findIncidentById(incidentId);

  if (!incident) {
    const error = new Error('Incident not found');
    error.statusCode = 404;
    throw error;
  }

  // Safety officer can only access incidents from their site
  if (user.role === 'responsable_surete') {
    if (!user.siteId || incident.site_id !== user.siteId) {
      const error = new Error(
        'You do not have access to this incident'
      );

      error.statusCode = 403;
      throw error;
    }
  }

  // Admin can access all incidents
  if (user.role !== 'responsable_surete' &&
      user.role !== 'administrateur') {
    const error = new Error(
      'You do not have permission to view this incident'
    );

    error.statusCode = 403;
    throw error;
  }

  return incident;
};
export const changeIncidentStatus = async (
  incidentId,
  newStatus,
  user
) => {
  const allowedStatuses = [
    'nouveau',
    'en_cours',
    'traite',
    'cloture'
  ];

  if (!allowedStatuses.includes(newStatus)) {
    const error = new Error('Invalid incident status');
    error.statusCode = 400;
    throw error;
  }

  if (
    user.role !== 'responsable_surete' &&
    user.role !== 'administrateur'
  ) {
    const error = new Error(
      'You do not have permission to update incident status'
    );
    error.statusCode = 403;
    throw error;
  }

  const incident = await incidentRepository.findIncidentById(incidentId);

  if (!incident) {
    const error = new Error('Incident not found');
    error.statusCode = 404;
    throw error;
  }

  if (
    user.role === 'responsable_surete' &&
    (!user.siteId || incident.site_id !== user.siteId)
  ) {
    const error = new Error(
      'You do not have access to this incident'
    );
    error.statusCode = 403;
    throw error;
  }

  const allowedTransitions = {
    nouveau: ['en_cours'],
    en_cours: ['traite'],
    traite: ['cloture'],
    cloture: []
  };

  if (!allowedTransitions[incident.status].includes(newStatus)) {
    const error = new Error(
      `Cannot change status from ${incident.status} to ${newStatus}`
    );
    error.statusCode = 409;
    throw error;
  }

  return incidentRepository.updateIncidentStatus({
    incidentId,
    status: newStatus,
    changedBy: user.id
  });
};