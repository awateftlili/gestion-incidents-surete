
import app from './app.js';
import { config } from './config.js';
import { pool } from './db/pool.js';

const startServer = async () => {
  try {
    // Verify PostgreSQL connection
    await pool.query('SELECT 1');

    console.log('PostgreSQL connected successfully');

    const server = app.listen(config.port, () => {
      console.log(`Users Service running on port ${config.port}`);
    });

    const shutdown = async (signal) => {
      console.log(`${signal} received. Shutting down...`);

      server.close(async () => {
        await pool.end();
        console.log('Users Service stopped');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

  } catch (error) {
    console.error('Failed to start Users Service:', error.message);
    await pool.end();
    process.exit(1);
  }
};

startServer();
