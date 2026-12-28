import mongoose from 'mongoose';
import { config } from '../config.js';
import Notification from '../models/notification.model.js';

const run = async () => {
  try {
    await mongoose.connect(config.mongodbUri);

    const incidentId = '98c28637-61f3-42be-b0e5-7d20a7ce309a';

    const notifications = await Notification.find(
      { incidentId },
      {
        recipientId: 1,
        recipientRole: 1,
        title: 1,
        message: 1,
        incidentId: 1,
        eventId: 1,
        isRead: 1,
        createdAt: 1
      }
    ).lean();

    console.log('Notifications found:', notifications.length);
    console.log(JSON.stringify(notifications, null, 2));
  } catch (error) {
    console.error('Verification failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
