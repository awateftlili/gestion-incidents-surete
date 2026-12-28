
import {
  connectRabbitMQ,
  rabbitMQEvents
} from './rabbitmq.connection.js';

import { config } from '../config.js';
import { createNotification } from '../services/notification.service.js';

const EXCHANGE = 'incidents.events';
const QUEUE = 'notifications.incidents';

const RETRY_QUEUE = 'notifications.incidents.retry';
const DLQ_QUEUE = 'notifications.incidents.dlq';
const RETRY_EXCHANGE = 'notifications.retry.exchange';
const MAX_RETRIES = 3;
const RETRY_DELAY = 10000;
const PREFETCH_COUNT = 10;
const RECONNECT_DELAY = 5000;

const ROUTING_KEYS = [
  'incident.created',
  'incident.status_changed',
  'incident.closed'
];

let currentChannel = null;
let consumerTag = null;
let reconnectTimer = null;
let startPromise = null;
let isStopping = false;
let reconnectListenerRegistered = false;

const getSafetyOfficers = async (siteId) => {
  const url = new URL(
    '/internal/users/safety-officers',
    config.usersServiceUrl
  );

  url.searchParams.set('siteId', siteId);

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'x-internal-service-token': config.internalServiceToken
    },
    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    throw new Error(`Users Service returned HTTP ${response.status}`);
  }

  const result = await response.json();

  if (!result.success || !Array.isArray(result.data)) {
    throw new Error('Invalid response from Users Service');
  }

  return result.data;
};

const getActiveUser = async (userId) => {
  const url = new URL(
    `/internal/users/${encodeURIComponent(userId)}`,
    config.usersServiceUrl
  );

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'x-internal-service-token': config.internalServiceToken
    },
    signal: AbortSignal.timeout(10000)
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Users Service returned HTTP ${response.status}`);
  }

  const result = await response.json();

  if (!result.success || !result.data?.id || !result.data?.role) {
    throw new Error('Invalid user response from Users Service');
  }

  return result.data;
};

const handleIncidentCreated = async (event) => {
  const incident = event.data;

  if (!incident?.incidentId || !incident?.siteId) {
    throw new Error('Invalid incident.created event payload');
  }

  const officers = await getSafetyOfficers(incident.siteId);

  for (const officer of officers) {
    await createNotification({
      recipientId: officer.id,
      recipientRole: officer.role,
      type: 'incident_created',
      title: 'Nouvel incident signalé',
      message: `Un nouvel incident a été signalé : ${incident.title || 'Sans titre'}`,
      incidentId: incident.incidentId,
      siteId: incident.siteId,
      eventId: `${event.eventId}:${officer.id}`
    });
  }

  console.log(
    `Incident ${incident.incidentId}: ${officers.length} notification(s) processed`
  );
};

const handleIncidentStatusChanged = async (event) => {
  const incident = event.data;

  if (
    !incident?.incidentId ||
    !incident?.reportedBy ||
    !incident?.newStatus
  ) {
    throw new Error('Invalid incident.status_changed event payload');
  }

  const reporter = await getActiveUser(incident.reportedBy);

  if (!reporter) {
    console.warn(`Reporter ${incident.reportedBy} not found or inactive`);
    return;
  }

  const isClosed = incident.newStatus === 'cloture';

  await createNotification({
    recipientId: reporter.id,
    recipientRole: reporter.role,
    type: isClosed ? 'incident_closed' : 'incident_status_changed',
    title: isClosed
      ? 'Incident clôturé'
      : 'Statut de votre incident modifié',
    message: isClosed
      ? `Votre incident "${incident.title || 'Sans titre'}" a été clôturé.`
      : `Le statut de votre incident "${incident.title || 'Sans titre'}" est passé de ${incident.previousStatus} à ${incident.newStatus}.`,
    incidentId: incident.incidentId,
    siteId: incident.siteId,
    eventId: `${event.eventId}:${reporter.id}`
  });

  console.log(
    `Incident ${incident.incidentId}: reporter notification processed`
  );
};

const handleIncidentClosed = async () => {
  console.log('incident.closed received; duplicate notification skipped');
};

const publishConfirmed = (channel, exchange, routingKey, content, options) => {
  return new Promise((resolve, reject) => {
    channel.publish(exchange, routingKey, content, options, error => {
      if (error) reject(error);
      else resolve();
    });
  });
};

const acknowledge = (channel, message) => {
  if (channel && channel === currentChannel) {
    channel.ack(message);
  }
};

const sendToRetryOrDLQ = async (channel, message, error) => {
  const headers = message.properties.headers || {};
  const retryCount = Number(headers['x-retry-count'] || 0);

  const options = {
    persistent: true,
    contentType: message.properties.contentType || 'application/json',
    correlationId: message.properties.correlationId,
    messageId: message.properties.messageId,
    headers: {
      ...headers
    }
  };

  if (retryCount < MAX_RETRIES) {
    options.headers['x-retry-count'] = retryCount + 1;

   await publishConfirmed(
  channel,
  RETRY_EXCHANGE,
  message.fields.routingKey,
  message.content,
  options
);
    acknowledge(channel, message);

    console.warn(
      `Event retry ${retryCount + 1}/${MAX_RETRIES}: ${error.message}`
    );

    return;
  }

await publishConfirmed(
  channel,
  '',
  DLQ_QUEUE,
  message.content,
  {
    ...options,
    headers: {
      ...options.headers,
      'x-final-error': error.message,
      'x-failed-at': new Date().toISOString()
    }
  }
);

  acknowledge(channel, message);

  console.error(
    `Event moved to DLQ after ${MAX_RETRIES} retries: ${error.message}`
  );
};

const processMessage = async (channel, message) => {
  if (!message) return;

  try {
    const event = JSON.parse(message.content.toString());

    if (!event.eventId || !event.eventType) {
      throw new Error('Invalid event envelope');
    }

    switch (event.eventType) {
      case 'incident.created':
        await handleIncidentCreated(event);
        break;

      case 'incident.status_changed':
        await handleIncidentStatusChanged(event);
        break;

      case 'incident.closed':
        await handleIncidentClosed(event);
        break;

      default:
        throw new Error(`Unsupported event type: ${event.eventType}`);
    }

    acknowledge(channel, message);
  } catch (error) {
    console.error('Incident event processing failed:', error.message);

    try {
      await sendToRetryOrDLQ(channel, message, error);
    } catch (publishError) {
      console.error(
        'Failed to forward event:',
        publishError.message
      );

      if (channel === currentChannel) {
        try {
          channel.nack(message, false, true);
        } catch (nackError) {
          console.error('Failed to requeue message:', nackError.message);
        }
      }
    }
  }
};

const startConsumer = async () => {
  const channel = await connectRabbitMQ();

  currentChannel = channel;

  await channel.assertExchange(EXCHANGE, 'topic', {
    durable: true
  });

  // Keep the existing main queue unchanged.
  await channel.assertQueue(QUEUE, {
    durable: true
  });

  // Retry queue: messages return to the original topic exchange
  await channel.assertExchange(RETRY_EXCHANGE, 'topic', {
  durable: true
});
  // after the configured TTL.
  await channel.assertQueue(RETRY_QUEUE, {
    durable: true,
    arguments: {
      'x-message-ttl': RETRY_DELAY,
      'x-dead-letter-exchange': EXCHANGE
    }
  });
for (const routingKey of ROUTING_KEYS) {
  await channel.bindQueue(RETRY_QUEUE, RETRY_EXCHANGE, routingKey);
}
  // Failed messages are stored here for manual inspection.
  await channel.assertQueue(DLQ_QUEUE, {
    durable: true
  });

  for (const routingKey of ROUTING_KEYS) {
    await channel.bindQueue(QUEUE, EXCHANGE, routingKey);
  }

  await channel.prefetch(PREFETCH_COUNT);

  const result = await channel.consume(
    QUEUE,
    (message) => processMessage(channel, message),
    { noAck: false }
  );

  consumerTag = result.consumerTag;

  console.log(
    `RabbitMQ consumer listening on: ${ROUTING_KEYS.join(', ')}`
  );

  console.log(`Retry queue: ${RETRY_QUEUE}`);
  console.log(`Dead Letter Queue: ${DLQ_QUEUE}`);
};

const scheduleReconnect = () => {
  if (isStopping || reconnectTimer) return;

  currentChannel = null;
  consumerTag = null;

  console.warn(
    `RabbitMQ reconnect scheduled in ${RECONNECT_DELAY / 1000} seconds`
  );

  reconnectTimer = setTimeout(async () => {
    reconnectTimer = null;

    try {
      await startConsumer();
      console.log('RabbitMQ consumer reconnected successfully');
    } catch (error) {
      console.error('RabbitMQ reconnection failed:', error.message);
      scheduleReconnect();
    }
  }, RECONNECT_DELAY);
};

export const startIncidentConsumer = async () => {
  if (startPromise) {
    return startPromise;
  }

  isStopping = false;

  if (!reconnectListenerRegistered) {
    rabbitMQEvents.on('disconnected', scheduleReconnect);
    reconnectListenerRegistered = true;
  }

  startPromise = startConsumer();

  try {
    await startPromise;
  } finally {
    startPromise = null;
  }
};

export const stopIncidentConsumer = async () => {
  isStopping = true;

  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  if (currentChannel && consumerTag) {
    try {
      await currentChannel.cancel(consumerTag);
    } catch (error) {
      console.warn('Consumer cancellation warning:', error.message);
    }
  }

  consumerTag = null;
  currentChannel = null;

  console.log('RabbitMQ consumer stopped');
};
