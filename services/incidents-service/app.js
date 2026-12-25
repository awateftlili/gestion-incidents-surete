import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import incidentRoutes from './routes/incident.routes.js';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'incidents-service',
    status: 'healthy'
  });
});

app.use('/api/incidents', incidentRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

app.use((error, req, res, next) => {
  console.error('Request error:', error);

  const statusCode = error.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: statusCode === 500
      ? 'Internal server error'
      : error.message
  });
});

export default app;
