import { validateNotificationPayload } from '../domain/notification.schema.js';
import * as notificationRepo from '../repositories/notification.repository.js';

export const getNotifications = async () => {
  return await notificationRepo.findAllNotifications();
};

export const sendNotification = async (payload) => {
  const { isValid, errors } = validateNotificationPayload(payload);
  if (!isValid) {
    const error = new Error(errors.join(' '));
    error.statusCode = 400;
    throw error;
  }
  return await notificationRepo.createNotification(payload);
};

export const readNotification = async (id) => {
  const updated = await notificationRepo.markNotificationAsRead(id);
  if (!updated) {
    const error = new Error('Notification introuvable');
    error.statusCode = 404;
    throw error;
  }
  return updated;
};
