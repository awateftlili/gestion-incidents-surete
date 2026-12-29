import express from 'express';
import cors from 'cors';

import notificationRoutes from './routes/notification.routes.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'notifications-service',
    status: 'healthy'
  });
});

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Notifications Service API'
  });
});

// Notifications routes
app.use('/api/notifications', notificationRoutes);

// Not found handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Request error:', error.message);

  const statusCode =
    error.message === 'Notification not found' ? 404 :
    error.message.includes('must be') ||
    error.message.includes('Missing required') ? 400 :
    500;

  res.status(statusCode).json({
    success: false,
    message: statusCode === 500
      ? 'Internal server error'
      : error.message
  });
});

export default app;