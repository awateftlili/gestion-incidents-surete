import app from './app.js';
import { config } from './config.js';

const server = app.listen(config.port, () => {
  console.log(`Notifications Service running on port ${config.port}`);
});

const shutdown = (signal) => {
  console.log(`${signal} received. Shutting down Notifications Service...`);
  server.close(() => {
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
