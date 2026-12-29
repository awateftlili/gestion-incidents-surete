
import { Router } from 'express';

import * as actionController from '../controllers/corrective-action.controller.js';

import { authenticate } from '../middlewares/authenticate.js';

import {
  workerOrAbove,
  safetyOfficerOrAdmin,
  adminOnly
} from '../middlewares/authorize.js';

import * as incidentController from '../controllers/incident.controller.js';

const router = Router();

router.use(authenticate);

// Worker: view only their own incidents
router.get(
  '/my',
  workerOrAbove,
  incidentController.getMyIncidents
);

// Safety officer: view incidents from their assigned site
router.get(
  '/site',
  safetyOfficerOrAdmin,
  incidentController.getIncidents
);
// Get incident details by ID
router.get(
  '/:id',
  safetyOfficerOrAdmin,
  incidentController.getIncidentById
);
// Admin: view all incidents
router.get(
  '/',
  adminOnly,
  incidentController.getIncidents
);

// Workers and higher roles: report an incident
router.post(
  '/',
  workerOrAbove,
  incidentController.createIncident
);

// Corrective actions routes
router.post('/:id/actions', safetyOfficerOrAdmin, actionController.createCorrectiveAction);
router.get('/:id/actions', safetyOfficerOrAdmin, actionController.listCorrectiveActions);
router.patch('/actions/:actionId/status', safetyOfficerOrAdmin, actionController.updateCorrectiveActionStatus);

export default router;
