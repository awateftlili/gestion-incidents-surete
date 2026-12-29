
import { Router } from 'express';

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

// Safety officer and Admin: update incident status
router.patch(
  '/:id/status',
  safetyOfficerOrAdmin,
  incidentController.changeIncidentStatus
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
// Safety officer or admin: update incident status
router.patch(
  '/:id/status',
  safetyOfficerOrAdmin,
  incidentController.changeIncidentStatus
);
export default router;
