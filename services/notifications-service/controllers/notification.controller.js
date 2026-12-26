import * as notificationService from '../services/notification.service.js';

export const listNotifications = async (req, res, next) => {
  try {
    const data = await notificationService.getNotifications();
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const addNotification = async (req, res, next) => {
  try {
    const data = await notificationService.sendNotification(req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    const data = await notificationService.readNotification(Number(req.params.id));
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};
