import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Stockage temporaire des notifications en mémoire (pour tester facilement)
let notifications = [
  {
    id: 1,
    userId: 1,
    title: 'Nouvel incident déclaré',
    message: 'Un incident de sûreté a été signalé dans la zone A.',
    isRead: false,
    createdAt: new Date().toISOString(),
  },
];

// Route de vérification (Health check)
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'notifications-service',
    status: 'healthy',
  });
});

// 1. GET : Récupérer toutes les notifications
app.get('/api/notifications', (req, res) => {
  res.status(200).json({
    success: true,
    data: notifications,
  });
});

// 2. POST : Créer une nouvelle notification (appelé quand un incident arrive)
app.post('/api/notifications', (req, res) => {
  const { userId, title, message } = req.body;

  if (!title || !message) {
    return res.status(400).json({
      success: false,
      message: 'Title and message are required',
    });
  }

  const newNotif = {
    id: notifications.length + 1,
    userId: userId || 1,
    title,
    message,
    isRead: false,
    createdAt: new Date().toISOString(),
  };

  notifications.push(newNotif);

  res.status(201).json({
    success: true,
    data: newNotif,
  });
});

// 3. PATCH : Marquer une notification comme lue
app.patch('/api/notifications/:id/read', (req, res) => {
  const notif = notifications.find((n) => n.id === Number(req.params.id));

  if (!notif) {
    return res.status(404).json({
      success: false,
      message: 'Notification not found',
    });
  }

  notif.isRead = true;

  res.status(200).json({
    success: true,
    data: notif,
  });
});

// Gestion des routes introuvables (404)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

export default app;
