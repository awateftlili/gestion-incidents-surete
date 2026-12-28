import { Router } from 'express';

import {
  getSafetyOfficersBySite,
  getActiveUserById
} from '../controllers/internal.controller.js';

import {
  authenticateInternalService
} from '../middlewares/authenticate-internal.js';

const router = Router();

router.use(authenticateInternalService);

router.get('/safety-officers', getSafetyOfficersBySite);
router.get('/:userId', getActiveUserById);

export default router;