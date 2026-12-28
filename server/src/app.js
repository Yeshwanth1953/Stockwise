import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';

import authRoutes from './routes/authRoutes.js';
import itemRoutes from './routes/itemRoutes.js';
import activityRoutes from './routes/activityRoutes.js';
import equipmentLogRoutes from './routes/equipmentLogRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(mongoSanitize());

app.get('/api/health', (req, res) =>
  res.json({ success: true, message: 'GAAC StockWise API is running' })
);

app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/equipment-logs', equipmentLogRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
