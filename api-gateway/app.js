import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { config } from './config.js';

const app = express();

app.use(helmet());
app.use(cors());

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'api-gateway',
    status: 'healthy'
  });
});

// Users Service - Authentication
app.use(
  '/api/auth',
  createProxyMiddleware({
    target: config.services.users,
    changeOrigin: true,
    pathRewrite: (path) => `/api/auth${path}`
  })
);

// Users Service - User management
app.use(
  '/api/users',
  createProxyMiddleware({
    target: config.services.users,
    changeOrigin: true,
    pathRewrite: (path) => `/api/users${path}`
  })
);

// Users Service - Sites management
app.use(
  '/api/sites',
  createProxyMiddleware({
    target: config.services.users,
    changeOrigin: true,
    pathRewrite: (path) => `/api/sites${path}`
  })
);

// Incidents Service
app.use(
  '/api/incidents',
  createProxyMiddleware({
    target: config.services.incidents,
    changeOrigin: true,
    pathRewrite: (path) => `/api/incidents${path}`
  })
);
// Notifications Service
app.use(
  '/api/notifications',
  createProxyMiddleware({
    target: config.services.notifications,
    changeOrigin: true,
    pathRewrite: (path) => `/api/notifications${path}`
  })
);

// JSON parser for any future Gateway-owned routes
app.use(express.json({ limit: '1mb' }));

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Gateway route not found'
  });
});

export default app;
