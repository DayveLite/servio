/**
 * Withdrawals Routes
 */

import express from 'express';
import { authenticate, authorize } from '../../middleware/authenticate.js';
import * as withdrawalsController from './withdrawals.controller.js';

const router = express.Router();

/**
 * Professional withdrawal routes
 */
router.post(
  '/request',
  authenticate,
  authorize(['PROFESSIONAL']),
  withdrawalsController.requestWithdrawal,
);

router.get(
  '/history',
  authenticate,
  authorize(['PROFESSIONAL']),
  withdrawalsController.getWithdrawalHistory,
);

router.get(
  '/:id',
  authenticate,
  withdrawalsController.getWithdrawalDetails,
);

/**
 * Bank account routes
 */
router.post(
  '/bank-accounts',
  authenticate,
  authorize(['PROFESSIONAL']),
  withdrawalsController.addBankAccount,
);

router.get(
  '/bank-accounts',
  authenticate,
  authorize(['PROFESSIONAL']),
  withdrawalsController.getBankAccounts,
);

router.get(
  '/bank-accounts/banks/list',
  authenticate,
  withdrawalsController.getBankList,
);

router.put(
  '/bank-accounts/:id',
  authenticate,
  authorize(['PROFESSIONAL']),
  withdrawalsController.updateBankAccount,
);

router.delete(
  '/bank-accounts/:id',
  authenticate,
  authorize(['PROFESSIONAL']),
  withdrawalsController.deleteBankAccount,
);

/**
 * Admin routes
 */
router.get(
  '/',
  authenticate,
  authorize(['ADMIN']),
  withdrawalsController.getAllWithdrawals,
);

router.post(
  '/:id/process',
  authenticate,
  authorize(['ADMIN']),
  withdrawalsController.processWithdrawal,
);

export default router;
