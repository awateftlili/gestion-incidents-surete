import { Router } from 'express';
import * as notificationController from '../controllers/notification.controller.js';
import { authenticate } from '../middlewares/authenticate.js';

const router = Router();

router.get('/', authenticate, notificationController.listNotifications);
router.post('/', authenticate, notificationController.addNotification);
router.patch('/:id/read', authenticate, notificationController.markAsRead);

export default router;
