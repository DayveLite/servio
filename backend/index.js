import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { requestLogger } from './src/middleware/requestLogger.js';
import { errorHandler } from './src/middleware/errorHandler.js';
import { generalLimiter } from './src/middleware/rateLimiter.js';
import authRoutes from './src/modules/auth/auth.routes.js';
import notificationsRoutes from './src/modules/notifications/notifications.routes.js';
import paymentRoutes from './src/modules/payments/payments.routes.js';
import walletRoutes from './src/modules/wallets/wallets.routes.js';
import withdrawalRoutes from './src/modules/withdrawals/withdrawals.routes.js';
import disputeRoutes from './src/modules/disputes/disputes.routes.js';
import financeRoutes from './src/modules/admin/finance.routes.js';
import { verifyWebhookSignature, handlePaystackWebhook } from './src/webhooks/paystack.webhook.js';
import env from './src/config/env.js';

const app = express();

// Trust proxy
app.set('trust proxy', 1);

// Security middleware
app.use(helmet());

// CORS
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  })
);

// Logging
app.use(requestLogger);

// Body parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ limit: '1mb', extended: true }));

// Cookie parsing
app.use(cookieParser());

// Rate limiting
app.use(generalLimiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/notifications', notificationsRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/wallets', walletRoutes);
app.use('/api/v1/withdrawals', withdrawalRoutes);
app.use('/api/v1/disputes', disputeRoutes);
app.use('/api/v1/admin/finance', financeRoutes);

// Paystack Webhook (raw body, no JSON parsing for signature verification)
app.post('/webhooks/paystack', express.raw({type: 'application/json'}), verifyWebhookSignature, handlePaystackWebhook);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`,
    },
  });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
const PORT = env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║  Servio Backend Server                 ║
║  Running on http://localhost:${PORT}      ║
║  Environment: ${env.NODE_ENV.toUpperCase()}                 ║
╚════════════════════════════════════════╝
  `);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

export default app;
