/**
 * Disputes Routes
 */

import express from 'express';
import { authenticate, authorize } from '../../middleware/authenticate.js';
import * as disputesController from './disputes.controller.js';

const router = express.Router();

/**
 * User/Professional routes
 */
router.post(
  '/',
  authenticate,
  disputesController.fileDispute,
);

router.get(
  '/:id',
  authenticate,
  disputesController.getDisputeDetails,
);

/**
 * Booking cancellation (tied to disputes/refunds)
 */
router.post(
  '/bookings/:id/cancel',
  authenticate,
  disputesController.cancelBooking,
);

/**
 * Admin routes
 */
router.get(
  '/',
  authenticate,
  authorize(['ADMIN']),
  disputesController.getAllDisputes,
);

router.put(
  '/:id/resolve',
  authenticate,
  authorize(['ADMIN']),
  disputesController.resolveDispute,
);

export default router;
