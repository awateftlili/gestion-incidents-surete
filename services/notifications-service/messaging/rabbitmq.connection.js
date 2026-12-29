
import amqp from 'amqplib';
import { EventEmitter } from 'node:events';
import { config } from '../config.js';

let connection = null;
let channel = null;
let connectPromise = null;
let isClosing = false;

export const rabbitMQEvents = new EventEmitter();

export const connectRabbitMQ = async () => {
  if (channel) {
    return channel;
  }

  if (connectPromise) {
    return connectPromise;
  }

  isClosing = false;

  connectPromise = (async () => {
    const newConnection = await amqp.connect(config.rabbitmqUrl);
    connection = newConnection;

    newConnection.on('error', (error) => {
      console.error('RabbitMQ connection error:', error.message);
    });

    newConnection.on('close', () => {
      const unexpectedClose = !isClosing;

      console.log('RabbitMQ connection closed');

      connection = null;
      channel = null;
      connectPromise = null;

      if (unexpectedClose) {
        rabbitMQEvents.emit('disconnected');
      }
    });

    const newChannel = await newConnection.createConfirmChannel();

    newChannel.on('error', (error) => {
      console.error('RabbitMQ channel error:', error.message);
    });

    channel = newChannel;

    console.log('RabbitMQ connected successfully');

    return channel;
  })();

  try {
    return await connectPromise;
  } finally {
    connectPromise = null;
  }
};

export const getRabbitMQChannel = () => {
  if (!channel) {
    throw new Error('RabbitMQ channel is not connected');
  }

  return channel;
};

export const closeRabbitMQ = async () => {
  isClosing = true;

  const currentChannel = channel;
  const currentConnection = connection;

  channel = null;
  connection = null;
  connectPromise = null;

  try {
    if (currentChannel) {
      await currentChannel.close();
    }
  } finally {
    if (currentConnection) {
      await currentConnection.close();
    }
  }

  console.log('RabbitMQ connection closed cleanly');
};
