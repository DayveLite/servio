/**
 * Admin Finance Routes
 */

import express from 'express';
import { authenticate, authorize } from '../../middleware/authenticate.js';
import * as financeController from './finance.controller.js';

const router = express.Router();

/**
 * All admin finance routes require ADMIN role
 */
router.use(authenticate);
router.use(authorize(['ADMIN']));

// Overview and dashboards
router.get('/overview', financeController.getFinanceOverview);

// Commission reports
router.get('/commissions', financeController.getCommissionReport);

// All transactions
router.get('/transactions', financeController.getAllTransactions);

// Payment failures
router.get('/payment-failures', financeController.getPaymentFailureReport);

// Individual professional report
router.get('/professionals/:id', financeController.getProfessionalEarningsReport);

export default router;
