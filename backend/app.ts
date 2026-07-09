import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// import authRoutes from './routes/authRoutes';
// import { betterAuthHandler } from './routes/betterAuthRoutes';

// Better Auth routes - TEMPORARILY COMMENTED FOR DEBUGGING
// import schoolAuthRoutes from './routes/betterAuth/schoolRoutes';
// import teacherAuthRoutes from './routes/betterAuth/teacherRoutes';
// import parentAuthRoutes from './routes/betterAuth/parentRoutes';
// import passwordResetRoutes from './routes/betterAuth/passwordRoutes';

// import paymentRoutes from './routes/paymentRoutes';
// import webhookRoutes from './routes/webhookRoutes';
// import schoolDataRoutes from './routes/schoolDataRoutes';
// import classRoutes from './routes/classRoutes';
// import materialsRoutes from './routes/materialRoutes';
// import taskRoutes from './routes/taskRoutes';
// import chatRoutes from './routes/chatRoutes';
// import attendanceRoutes from './routes/attendanceRoutes';
// import gradeRoutes from './routes/gradeRoutes';
// import calendarRoutes from './routes/calendarRoutes';
// import notificationRoutes from './routes/notificationRoutes';
// import schoolRoutes from './routes/schoolRoutes';
// import mobileAuthRoutes from './routes/mobile/auth';

dotenv.config();

const app = express();

// Configure CORS properly
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'https://talk2school.netlify.app'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// app.use(
//   '/api/webhook',
//   express.raw({ type: 'application/json' }),
//   webhookRoutes
// );

app.use(express.json());

// Mount Better Auth handler at root - it will handle /api/auth/* based on its basePath config
// TEMPORARILY DISABLED FOR DEBUGGING
// app.use(betterAuthHandler);

// Legacy auth routes (keep for backward compatibility during migration)
// app.use('/api/auth', authRoutes);

// New Better Auth routes
// console.log('Mounting Better Auth routes...');
// app.use('/api/v2/school', schoolAuthRoutes);
// app.use('/api/v2/teacher', teacherAuthRoutes);
// app.use('/api/v2/parent', parentAuthRoutes);
// app.use('/api/v2/password', passwordResetRoutes);
// console.log('Better Auth routes mounted successfully');

// app.use('/api/payment', paymentRoutes);
// app.use('/api', schoolDataRoutes);
// app.use('/api', classRoutes);
// app.use('/api/materials', materialsRoutes);
// app.use('/api/tasks', taskRoutes);
// app.use('/api/chat', chatRoutes);
// app.use('/api/attendance', attendanceRoutes);
// app.use('/api', gradeRoutes);
// app.use('/api', calendarRoutes);
// app.use('/api/notifications', notificationRoutes);
// app.use('/api', schoolRoutes);
// app.use('/api/mobile/auth', mobileAuthRoutes);

app.get('/', (_req, res) => {
  res.send('Unified Backend API for Website and Mobile');
});

// Debug middleware to log all routes
app.use('*', (req, res, next) => {
  console.log(`${req.method} ${req.originalUrl} - Route not found`);
  next();
});

app.use((err: any, _req: any, res: any, _next: any) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

export default app;
