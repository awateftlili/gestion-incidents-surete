import app from './app.js';
import { config } from './config.js';
import { pool, testDatabaseConnection } from './db/pool.js';
import {
  connectRabbitMQPublisher,
  closeRabbitMQPublisher
} from './messaging/rabbitmq.publisher.js';

let server;
let isShuttingDown = false;

const startServer = async () => {
  try {
    // Connect to PostgreSQL
    await testDatabaseConnection();
    console.log('PostgreSQL connected successfully');

    // Connect to RabbitMQ
    await connectRabbitMQPublisher();

    // Start HTTP Server
    server = app.listen(config.port, () => {
      console.log(`Incidents Service running on port ${config.port}`);
    });

  } catch (error) {
    console.error('Failed to start Incidents Service:', error.message);

    try {
      await closeRabbitMQPublisher();
      await pool.end();
    } catch (shutdownError) {
      console.error('Startup cleanup error:', shutdownError.message);
    }

    process.exit(1);
  }
};

const shutdown = async (signal) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`${signal} received. Shutting down...`);

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      });
    }

    await closeRabbitMQPublisher();
    await pool.end();

    console.log('Incidents Service stopped');
    process.exit(0);

  } catch (error) {
    console.error('Shutdown error:', error.message);
    process.exit(1);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
