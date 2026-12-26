import amqplib from 'amqplib';
import { config } from '../config.js';
import { sendNotification } from '../services/notification.service.js';

export const startRabbitConsumer = async () => {
  if (!config.rabbitmqUrl) {
    console.warn('RABBITMQ_URL not set, skipping RabbitMQ consumer');
    return;
  }

  try {
    const connection = await amqplib.connect(config.rabbitmqUrl);
    const channel = await connection.createChannel();
    const exchange = 'incidents_events';

    await channel.assertExchange(exchange, 'topic', { durable: true });
    const q = await channel.assertQueue('notifications_queue', { durable: true });

    await channel.bindQueue(q.queue, exchange, 'incident.created');
    await channel.bindQueue(q.queue, exchange, 'user.updated');

    console.log('RabbitMQ consumer listening for incident.created & user.updated');

    channel.consume(q.queue, async (msg) => {
      if (!msg) return;
      try {
        const routingKey = msg.fields.routingKey;
        const data = JSON.parse(msg.content.toString());

        if (routingKey === 'incident.created') {
          await sendNotification({
            userId: data.userId || '1',
            title: 'Nouvel incident signalé',
            message: `Un incident (${data.title || 'Sûreté'}) a été déclaré.`,
          });
        } else if (routingKey === 'user.updated') {
          await sendNotification({
            userId: data.userId || '1',
            title: 'Profil mis à jour',
            message: 'Les informations de votre compte ont été modifiées.',
          });
        }

        channel.ack(msg);
      } catch (err) {
        console.error('Error processing RabbitMQ message:', err.message);
        channel.nack(msg, false, false);
      }
    });
  } catch (err) {
    console.warn('RabbitMQ unavailable (running HTTP only):', err.message);
  }
};
