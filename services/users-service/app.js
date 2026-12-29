import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import authRoutes from './routes/auth.routes.js';
import usersRoutes from './routes/users.routes.js';
import internalRoutes from './routes/internal.routes.js';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'users-service',
    status: 'healthy'
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);

// Internal service-to-service API
app.use('/internal/users', internalRoutes);

export default app;
