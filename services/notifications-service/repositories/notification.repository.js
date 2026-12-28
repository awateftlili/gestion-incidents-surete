
import Notification from '../models/notification.model.js';

export const create = async (notificationData) => {
  return Notification.create(notificationData);
};

export const findById = async (id, recipientId) => {
  return Notification.findOne({
    _id: id,
    recipientId
  });
};

export const findByEventId = async (eventId) => {
  return Notification.findOne({ eventId });
};

export const findByRecipient = async (
  recipientId,
  { page = 1, limit = 20, isRead } = {}
) => {
  const filter = { recipientId };

  if (typeof isRead === 'boolean') {
    filter.isRead = isRead;
  }

  const skip = (page - 1) * limit;

  const [notifications, total] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Notification.countDocuments(filter)
  ]);

  return {
    notifications,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
};

export const countUnread = async (recipientId) => {
  return Notification.countDocuments({
    recipientId,
    isRead: false
  });
};

export const markAsRead = async (id, recipientId) => {
  return Notification.findOneAndUpdate(
    {
      _id: id,
      recipientId
    },
    {
      $set: {
        isRead: true,
        readAt: new Date()
      }
    },
    {
  returnDocument: 'after',
  runValidators: true
}
  );
};

export const markAllAsRead = async (recipientId) => {
  return Notification.updateMany(
    {
      recipientId,
      isRead: false
    },
    {
      $set: {
        isRead: true,
        readAt: new Date()
      }
    }
  );
};

export const deleteById = async (id, recipientId) => {
  return Notification.findOneAndDelete({
    _id: id,
    recipientId
  });
};
