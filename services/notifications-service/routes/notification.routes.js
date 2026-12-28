import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate.js';

import {
  getMyNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification
} from '../controllers/notification.controller.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get current user's notifications
router.get('/', getMyNotifications);

// Get unread notifications count
router.get('/unread-count', getUnreadCount);

// Mark all notifications as read
router.patch('/read-all', markAllAsRead);

// Mark one notification as read
router.patch('/:id/read', markAsRead);

// Delete one notification
router.delete('/:id', deleteNotification);

export default router;