/**
 * Payments Controller
 * Handles HTTP requests for payment operations
 */

import * as paymentsService from './payments.service.js';
import * as paymentsValidators from './payments.validators.js';
import asyncHandler from '../../utils/asyncHandler.js';

/**
 * Initialize payment
 * POST /api/v1/payments/initialize
 */
export const initializePayment = asyncHandler(async (req, res) => {
  const { bookingId, amount, userEmail } = paymentsValidators.validate(
    paymentsValidators.initializePaymentSchema,
  )(req.body);

  const result = await paymentsService.initializePayment({
    bookingId,
    userId: req.user.id,
    amount,
    userEmail: userEmail || req.user.email,
  });

  res.status(200).json({
    success: true,
    message: 'Payment initialized successfully',
    data: result,
  });
});

/**
 * Verify payment
 * POST /api/v1/payments/verify
 */
export const verifyPayment = asyncHandler(async (req, res) => {
  const { reference } = paymentsValidators.validate(
    paymentsValidators.verifyPaymentSchema,
  )({
    reference: req.body?.reference || req.query?.reference,
  });

  const result = await paymentsService.verifyPayment(reference);

  res.status(200).json({
    success: result.success,
    message: result.success ? 'Payment verified' : 'Payment verification failed',
    data: result.payment,
  });
});

/**
 * Handle Paystack webhook
 * POST /api/v1/payments/webhook
 * Public endpoint - verified by signature
 */
export const handleWebhook = asyncHandler(async (req, res) => {
  // Paystack sends raw body in request for signature verification
  // This should be handled by middleware to capture raw body
  const webhookData = req.body;

  // Process webhook asynchronously
  await paymentsService.handleWebhookEvent(webhookData);

  // Paystack requires 200 response
  res.status(200).json({ success: true });
});

/**
 * Get payment by ID
 * GET /api/v1/payments/:id
 */
export const getPaymentById = asyncHandler(async (req, res) => {
  const { id } = paymentsValidators.validate(
    paymentsValidators.paymentIdParamSchema,
  )(req.params);

  const payment = await paymentsService.getPaymentById(id);

  // Check authorization
  if (payment.userId !== req.user.id && req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to view this payment',
    });
  }

  res.status(200).json({
    success: true,
    data: payment,
  });
});

/**
 * Get payment history
 * GET /api/v1/payments/history
 */
export const getPaymentHistory = asyncHandler(async (req, res) => {
  const { page, limit, status } = paymentsValidators.validate(
    paymentsValidators.paymentHistoryQuerySchema,
  )(req.query);

  const result = await paymentsService.getPaymentHistory(req.user.id, {
    page,
    limit,
    status,
  });

  res.status(200).json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
});

/**
 * Get all payments (admin only)
 * GET /api/v1/admin/payments
 */
export const getAllPayments = asyncHandler(async (req, res) => {
  // Check admin role
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required',
    });
  }

  const { page, limit, status, from, to } = paymentsValidators.validate(
    paymentsValidators.allPaymentsQuerySchema,
  )(req.query);

  const result = await paymentsService.getAllPayments({
    page,
    limit,
    status,
    from,
    to,
  });

  res.status(200).json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
});

export default {
  initializePayment,
  verifyPayment,
  handleWebhook,
  getPaymentById,
  getPaymentHistory,
  getAllPayments,
};
