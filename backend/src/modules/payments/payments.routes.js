/**
 * Payments Routes
 */

import express from 'express';
import { authenticate, authorize } from '../../middleware/authenticate.js';
import { generalLimiter } from '../../middleware/rateLimiter.js';
import * as paymentsController from './payments.controller.js';
import {
  verifyWebhookSignature,
  handlePaystackWebhook,
} from '../../webhooks/paystack.webhook.js';

const router = express.Router();

/**
 * Public routes (no auth required for webhook)
 */
router.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  verifyWebhookSignature,
  handlePaystackWebhook,
);

/**
 * Authenticated user routes
 */
router.post(
  '/initialize',
  authenticate,
  generalLimiter,
  paymentsController.initializePayment,
);

router.post(
  '/verify',
  authenticate,
  paymentsController.verifyPayment,
);

router.get(
  '/history',
  authenticate,
  paymentsController.getPaymentHistory,
);

router.get(
  '/:id',
  authenticate,
  paymentsController.getPaymentById,
);

/**
 * Admin routes
 */
router.get(
  '/',
  authenticate,
  authorize(['ADMIN']),
  paymentsController.getAllPayments,
);

export default router;
