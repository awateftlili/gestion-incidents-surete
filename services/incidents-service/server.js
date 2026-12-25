import app from './app.js';
import { config } from './config.js';
import { pool, testDatabaseConnection } from './db/pool.js';

let server;

const startServer = async () => {
  try {
    await testDatabaseConnection();

    console.log('PostgreSQL connected successfully');

    server = app.listen(config.port, () => {
      console.log(`Incidents Service running on port ${config.port}`);
    });
  } catch (error) {
    console.error('Failed to start Incidents Service:', error);
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down...`);

  if (server) {
    server.close();
  }

  await pool.end();
  process.exit(0);
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
