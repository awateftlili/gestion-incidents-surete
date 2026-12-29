
import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate.js';
import { adminOnly } from '../middlewares/authorize.js';
import * as siteController from '../controllers/site.controller.js';

const router = Router();

router.use(authenticate, adminOnly);

router.get('/', siteController.getAllSites);

export default router;
