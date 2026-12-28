import * as notificationRepository from '../repositories/notification.repository.js';

const validatePagination = (page, limit) => {
  const parsedPage = Number(page);
  const parsedLimit = Number(limit);

  if (!Number.isInteger(parsedPage) || parsedPage < 1) {
    throw new Error('Page must be a positive integer');
  }

  if (
    !Number.isInteger(parsedLimit) ||
    parsedLimit < 1 ||
    parsedLimit > 100
  ) {
    throw new Error('Limit must be between 1 and 100');
  }

  return {
    page: parsedPage,
    limit: parsedLimit
  };
};

export const createNotification = async (data) => {
  const {
    recipientId,
    recipientRole,
    type,
    title,
    message,
    eventId
  } = data;

  if (
    !recipientId ||
    !recipientRole ||
    !type ||
    !title ||
    !message ||
    !eventId
  ) {
    throw new Error('Missing required notification fields');
  }

  const existing = await notificationRepository.findByEventId(eventId);

  if (existing) {
    return existing;
  }

  try {
    return await notificationRepository.create(data);
  } catch (error) {
   if (error.code === 11000) {
  const duplicate = await notificationRepository.findByEventId(eventId);

  if (duplicate) {
    return duplicate;
  }
}

    throw error;
  }
};

export const getMyNotifications = async (
  recipientId,
  options = {}
) => {
  const pagination = validatePagination(
    options.page ?? 1,
    options.limit ?? 20
  );

  let isRead;

  if (options.isRead !== undefined) {
    if (options.isRead !== 'true' && options.isRead !== 'false') {
      throw new Error('isRead must be true or false');
    }

    isRead = options.isRead === 'true';
  }

  return notificationRepository.findByRecipient(
    recipientId,
    {
      ...pagination,
      isRead
    }
  );
};

export const getUnreadCount = async (recipientId) => {
  return notificationRepository.countUnread(recipientId);
};

export const markNotificationAsRead = async (id, recipientId) => {
  const notification = await notificationRepository.markAsRead(
    id,
    recipientId
  );

  if (!notification) {
    throw new Error('Notification not found');
  }

  return notification;
};

export const markAllNotificationsAsRead = async (recipientId) => {
  return notificationRepository.markAllAsRead(recipientId);
};

export const deleteNotification = async (id, recipientId) => {
  const notification = await notificationRepository.deleteById(
    id,
    recipientId
  );

  if (!notification) {
    throw new Error('Notification not found');
  }

  return notification;
};