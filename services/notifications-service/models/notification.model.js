
import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipientId: {
      type: String,
      required: true,
      index: true
    },

    recipientRole: {
      type: String,
      enum: ['ouvrier', 'responsable_surete', 'administrateur'],
      required: true
    },

    type: {
      type: String,
      required: true,
      trim: true
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },

    incidentId: {
      type: String,
      default: null,
      index: true
    },

    siteId: {
      type: String,
      default: null,
      index: true
    },

    eventId: {
      type: String,
      required: true,
      unique: true
    },

    isRead: {
      type: Boolean,
      default: false,
      index: true
    },

    readAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

notificationSchema.index({
  recipientId: 1,
  createdAt: -1
});

notificationSchema.index({
  recipientId: 1,
  isRead: 1,
  createdAt: -1
});

const Notification = mongoose.model(
  'Notification',
  notificationSchema
);

export default Notification;
