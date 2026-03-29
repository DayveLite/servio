/**
 * Wallets Routes
 */

import express from 'express';
import { authenticate, authorize } from '../../middleware/authenticate.js';
import * as walletsController from './wallets.controller.js';

const router = express.Router();

/**
 * All wallet routes require authentication and PROFESSIONAL role
 */
router.use(authenticate);
router.use(authorize(['PROFESSIONAL']));

// Wallet summary and overview
router.get('/me', walletsController.getWalletSummary);

// Transactions
router.get('/transactions', walletsController.getWalletTransactions);

// Earnings
router.get('/earnings-summary', walletsController.getEarningsSummary);
router.get('/earnings-history', walletsController.getEarningsHistory);

// Calculate
router.post('/calculate-earnings', walletsController.calculateEarnings);

export default router;
