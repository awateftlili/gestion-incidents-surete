import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';

const router = Router();

// User login
router.post('/login', authController.login);

export default router;