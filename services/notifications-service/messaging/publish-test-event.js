import amqp from 'amqplib';
import { randomUUID } from 'node:crypto';
import { config } from '../config.js';

const EXCHANGE = 'incidents.events';
const ROUTING_KEY = 'incident.created';

const run = async () => {
  let connection;
  let channel;

  try {
    connection = await amqp.connect(config.rabbitmqUrl);
    channel = await connection.createConfirmChannel();

    await channel.assertExchange(EXCHANGE, 'topic', {
      durable: true
    });

    const event = {
      eventId: randomUUID(),
      eventType: 'incident.created',
      occurredAt: new Date().toISOString(),
      data: {
        incidentId: randomUUID(),
        title: 'TEST - Colis suspect détecté',
        description: 'Test du système de notifications',
        siteId: '5a41537f-7b83-4780-8929-f289a478b980',
        reportedBy: 'test-user-id',
        status: 'nouveau'
      }
    };

    channel.publish(
      EXCHANGE,
      ROUTING_KEY,
      Buffer.from(JSON.stringify(event)),
      {
        persistent: true,
        contentType: 'application/json'
      }
    );

    await channel.waitForConfirms();

    console.log('Test event published successfully');
    console.log('Event type:', event.eventType);
    console.log('Test incident ID:', event.data.incidentId);
  } finally {
    if (channel) await channel.close();
    if (connection) await connection.close();
  }
};

run().catch((error) => {
  console.error('Test publisher failed:', error.message);
  process.exitCode = 1;
});
