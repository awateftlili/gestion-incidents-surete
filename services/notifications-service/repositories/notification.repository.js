import { Notification } from '../models/notification.model.js';

export const findAllNotifications = async () => {
  return await Notification.find().sort({ createdAt: -1 });
};

export const createNotification = async ({ userId, title, message }) => {
  const notification = new Notification({
    userId: String(userId || '1'),
    title,
    message,
    isRead: false,
  });
  return await notification.save();
};

export const markNotificationAsRead = async (id) => {
  return await Notification.findByIdAndUpdate(
    id,
    { isRead: true },
    { new: true }
  );
};
