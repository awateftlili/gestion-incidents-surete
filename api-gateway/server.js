import app from './app.js';
import { config } from './config.js';

const server = app.listen(config.port, () => {
  console.log(`API Gateway running on port ${config.port}`);
  console.log(`Environment: ${config.nodeEnv}`);
});

const shutdown = (signal) => {
  console.log(`${signal} received. Shutting down API Gateway...`);

  server.close(() => {
    console.log('API Gateway stopped.');
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
