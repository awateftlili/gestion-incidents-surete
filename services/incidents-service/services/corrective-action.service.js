import {
  createCorrectiveActionSchema,
  updateCorrectiveActionStatusSchema,
} from '../domain/corrective-action.schema.js';
import * as incidentRepository from '../repositories/incident.repository.js';
import * as actionRepository from '../repositories/corrective-action.repository.js';

export const addCorrectiveAction = async (incidentId, data, user) => {
  const { error, value } = createCorrectiveActionSchema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const validationError = new Error(
      error.details.map((detail) => detail.message).join(', ')
    );
    validationError.statusCode = 400;
    throw validationError;
  }

  const incident = await incidentRepository.findIncidentById(incidentId);
  if (!incident) {
    const notFound = new Error('Incident not found');
    notFound.statusCode = 404;
    throw notFound;
  }

  if (user.role === 'responsable_surete' && incident.site_id !== user.siteId) {
    const forbidden = new Error('You do not have access to this incident');
    forbidden.statusCode = 403;
    throw forbidden;
  }

  return actionRepository.createCorrectiveAction({
    incidentId,
    description: value.description,
    assignedTo: value.assignedTo,
    dueDate: value.dueDate,
    status: value.status,
    createdBy: user.id,
  });
};

export const getIncidentCorrectiveActions = async (incidentId, user) => {
  const incident = await incidentRepository.findIncidentById(incidentId);
  if (!incident) {
    const notFound = new Error('Incident not found');
    notFound.statusCode = 404;
    throw notFound;
  }

  if (user.role === 'responsable_surete' && incident.site_id !== user.siteId) {
    const forbidden = new Error('You do not have access to this incident');
    forbidden.statusCode = 403;
    throw forbidden;
  }

  return actionRepository.findActionsByIncidentId(incidentId);
};

export const changeActionStatus = async (actionId, data) => {
  const { error, value } = updateCorrectiveActionStatusSchema.validate(data);
  if (error) {
    const validationError = new Error(error.details[0].message);
    validationError.statusCode = 400;
    throw validationError;
  }

  const updated = await actionRepository.updateActionStatus(actionId, value.status);
  if (!updated) {
    const notFound = new Error('Corrective action not found');
    notFound.statusCode = 404;
    throw notFound;
  }

  return updated;
};
