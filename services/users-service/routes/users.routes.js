
import { Router } from 'express';

import * as usersController from '../controllers/users.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { adminOnly } from '../middlewares/authorize.js';

const router = Router();

// All routes require an authenticated administrator
router.use(authenticate, adminOnly);

// Create an employee account
router.post('/', usersController.createUser);

// Create a safety officer account
router.post('/safety-officers', usersController.createSafetyOfficer);

// List all users
router.get('/', usersController.getAllUsers);

export default router;
