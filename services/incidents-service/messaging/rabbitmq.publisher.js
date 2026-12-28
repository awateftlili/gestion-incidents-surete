
import amqp from 'amqplib';
import { randomUUID } from 'node:crypto';
import { config } from '../config.js';

const EXCHANGE = 'incidents.events';
const RECONNECT_DELAY = 5000;

let connection = null;
let channel = null;
let connectPromise = null;
let reconnectTimer = null;
let isClosing = false;

const pendingMessages = new Map();

const clearReconnectTimer = () => {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
};

const rejectPendingMessages = (error) => {
  for (const [messageId, pending] of pendingMessages) {
    clearTimeout(pending.timer);
    pending.reject(error);
    pendingMessages.delete(messageId);
  }
};

const scheduleReconnect = () => {
  if (isClosing || reconnectTimer) {
    return;
  }

  reconnectTimer = setTimeout(async () => {
    reconnectTimer = null;

    try {
      await connectRabbitMQPublisher();
    } catch (error) {
      console.error(
        'RabbitMQ publisher reconnection failed:',
        error.message
      );

      scheduleReconnect();
    }
  }, RECONNECT_DELAY);
};

const resetConnection = () => {
  channel = null;
  connection = null;

  rejectPendingMessages(
    new Error('RabbitMQ publisher connection lost')
  );

  if (!isClosing) {
    scheduleReconnect();
  }
};

export const connectRabbitMQPublisher = async () => {
  if (isClosing) {
    throw new Error('RabbitMQ publisher is shutting down');
  }

  if (channel) {
    return channel;
  }

  if (connectPromise) {
    return connectPromise;
  }

  clearReconnectTimer();

  connectPromise = (async () => {
    let newConnection;

    try {
      newConnection = await amqp.connect(config.rabbitmqUrl);

      newConnection.on('error', (error) => {
        console.error(
          'RabbitMQ publisher connection error:',
          error.message
        );
      });

      newConnection.on('close', () => {
        console.log('RabbitMQ publisher connection closed');

        if (connection === newConnection) {
          resetConnection();
        }
      });

      const newChannel = await newConnection.createConfirmChannel();

      newChannel.on('return', (message) => {
        const messageId = message.properties.messageId;
        const pending = pendingMessages.get(messageId);

        if (pending) {
          clearTimeout(pending.timer);
          pendingMessages.delete(messageId);

          pending.reject(
            new Error(
              `RabbitMQ could not route event: ${messageId}`
            )
          );
        }

        console.error(
          'RabbitMQ returned an unroutable message:',
          message.fields.routingKey,
          messageId
        );
      });

      await newChannel.assertExchange(EXCHANGE, 'topic', {
        durable: true
      });

      newChannel.on('error', (error) => {
        console.error(
          'RabbitMQ publisher channel error:',
          error.message
        );
      });

      newChannel.on('close', () => {
  console.log('RabbitMQ publisher channel closed');

  if (channel === newChannel) {
    resetConnection();

    if (!isClosing) {
      newConnection.close().catch((error) => {
        console.error(
          'RabbitMQ connection cleanup error:',
          error.message
        );
      });
    }
  }
});

      connection = newConnection;
      channel = newChannel;

      console.log('Incidents RabbitMQ Publisher connected successfully');

      return channel;
    } catch (error) {
      if (newConnection) {
        await newConnection.close().catch(() => {});
      }

      scheduleReconnect();
      throw error;
    }
  })();

  try {
    return await connectPromise;
  } finally {
    connectPromise = null;
  }
};

export const publishIncidentEvent = async (eventType, data) => {
  const activeChannel = channel;

  if (!activeChannel) {
    throw new Error('RabbitMQ publisher is not connected');
  }

  const event = {
    eventId: randomUUID(),
    eventType,
    occurredAt: new Date().toISOString(),
    data
  };

  const content = Buffer.from(JSON.stringify(event));

  await new Promise((resolve, reject) => {
    if (channel !== activeChannel) {
      reject(new Error('RabbitMQ publisher connection changed'));
      return;
    }

    const messageId = event.eventId;

    const timer = setTimeout(() => {
      pendingMessages.delete(messageId);

      reject(
        new Error(`RabbitMQ confirmation timeout: ${messageId}`)
      );
    }, 15000);

    pendingMessages.set(messageId, {
      resolve,
      reject,
      timer
    });

    try {
      activeChannel.publish(
        EXCHANGE,
        eventType,
        content,
        {
          persistent: true,
          contentType: 'application/json',
          mandatory: true,
          messageId
        },
        (error) => {
          const pending = pendingMessages.get(messageId);

          if (!pending) {
            return;
          }

          clearTimeout(pending.timer);
          pendingMessages.delete(messageId);

          if (error) {
            reject(error);
            return;
          }

          resolve();
        }
      );
    } catch (error) {
      const pending = pendingMessages.get(messageId);

      if (pending) {
        clearTimeout(pending.timer);
        pendingMessages.delete(messageId);
      }

      reject(error);
    }
  });

  console.log(`RabbitMQ event published: ${eventType}`);

  return event;
};

export const closeRabbitMQPublisher = async () => {
  isClosing = true;
  clearReconnectTimer();

  rejectPendingMessages(
    new Error('RabbitMQ publisher is shutting down')
  );

  const activeChannel = channel;
  const activeConnection = connection;

  channel = null;
  connection = null;

  try {
    if (activeChannel) {
      await activeChannel.close();
    }
  } catch (error) {
    console.error('RabbitMQ channel close error:', error.message);
  }

  try {
    if (activeConnection) {
      await activeConnection.close();
    }
  } catch (error) {
    console.error('RabbitMQ connection close error:', error.message);
  }

  console.log('Incidents RabbitMQ Publisher stopped');
};
