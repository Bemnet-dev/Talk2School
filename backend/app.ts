import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import authRoutes from './routes/authRoutes';
import betterAuthRoutes from './routes/betterAuthRoutes';
import paymentRoutes from './routes/paymentRoutes';
import webhookRoutes from './routes/webhookRoutes';
import schoolDataRoutes from './routes/schoolDataRoutes';
import classRoutes from './routes/classRoutes';
import materialsRoutes from './routes/materialRoutes';
import taskRoutes from './routes/taskRoutes';
import chatRoutes from './routes/chatRoutes';
import attendanceRoutes from './routes/attendanceRoutes';
import gradeRoutes from './routes/gradeRoutes';
import calendarRoutes from './routes/calendarRoutes';
import notificationRoutes from './routes/notificationRoutes';
import schoolRoutes from './routes/schoolRoutes';
import mobileAuthRoutes from './routes/mobile/auth';

dotenv.config();

const app = express();

app.use(cors());

app.use(
  '/api/webhook',
  express.raw({ type: 'application/json' }),
  webhookRoutes
);

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use(betterAuthRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api', schoolDataRoutes);
app.use('/api', classRoutes);
app.use('/api/materials', materialsRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api', gradeRoutes);
app.use('/api', calendarRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api', schoolRoutes);
app.use('/api/mobile/auth', mobileAuthRoutes);

app.get('/', (_req, res) => {
  res.send('Unified Backend API for Website and Mobile');
});

app.use((err: any, _req: any, res: any, _next: any) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

export default app;
