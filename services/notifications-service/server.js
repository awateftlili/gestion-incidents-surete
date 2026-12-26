import app from './app.js';
import { config } from './config.js';
import { pool, testDatabaseConnection } from './db/pool.js';

let server;

const startServer = async () => {
  try {
    await testDatabaseConnection();
    server = app.listen(config.port, () => {
      console.log(`Notifications Service running on port ${config.port}`);
    });
  } catch (err) {
    console.error('Failed to start Notifications Service:', err.message);
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down Notifications Service...`);
  if (server) {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  } else {
    await pool.end();
    process.exit(0);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
