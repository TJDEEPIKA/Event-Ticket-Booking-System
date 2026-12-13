import express from 'express';
import cors from 'cors';
import { authRoutes } from './routes/authRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { eventRoutes } from './routes/eventRoutes.js';
import { bookingRoutes } from './routes/bookingRoutes.js';
import { adminRoutes } from './routes/adminRoutes.js';

export const app = express();

const localDevelopmentOrigins = new Set([
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
]);
const configuredClientOrigin = process.env.CLIENT_ORIGIN;

app.use(cors({
  origin(origin, callback) {
    if (!origin || origin === configuredClientOrigin || localDevelopmentOrigins.has(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error('Origin is not allowed by CORS'));
  },
}));
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);
app.use(errorHandler);
