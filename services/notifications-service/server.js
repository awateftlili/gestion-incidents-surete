import app from './app.js';
import mongoose from 'mongoose';
import { config } from './config.js';
import {
  startIncidentConsumer,
  stopIncidentConsumer
} from './messaging/incident.consumer.js';
import { closeRabbitMQ } from './messaging/rabbitmq.connection.js';

const startServer = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(config.mongodbUri);
    console.log('MongoDB connected successfully');

    // Start RabbitMQ Consumer
    await startIncidentConsumer();

    // Start HTTP Server
    const server = app.listen(config.port, () => {
      console.log(
        `Notifications Service running on port ${config.port}`
      );
    });

    let isShuttingDown = false;

    const shutdown = async (signal) => {
      if (isShuttingDown) return;
      isShuttingDown = true;

      console.log(`${signal} received. Shutting down...`);

      server.close(async () => {
        try {
          await stopIncidentConsumer();
await closeRabbitMQ();
await mongoose.connection.close();
          console.log('Notifications Service stopped');
          process.exit(0);
        } catch (error) {
          console.error('Shutdown error:', error.message);
          process.exit(1);
        }
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

  } catch (error) {
    console.error('Failed to start Notifications Service:', error.message);

   try {
  await stopIncidentConsumer();
  await closeRabbitMQ();
  await mongoose.connection.close();
} catch (shutdownError) {
  console.error('Cleanup error:', shutdownError.message);
}

    process.exit(1);
  }
};

startServer();
