/**
 * Paystack Integration Helpers
 * Utilities for Paystack API interactions
 */

import crypto from 'crypto';
import env from '../config/env.js';

/**
 * Verify Paystack Webhook Signature
 * Ensures webhook is genuinely from Paystack
 * @param {string} body - Raw request body as string
 * @param {string} signature - x-paystack-signature header value
 * @returns {boolean} True if signature is valid
 */
export const verifyPaystackSignature = (body, signature) => {
  const signingSecret = env.PAYSTACK_WEBHOOK_SECRET || env.PAYSTACK_SECRET_KEY;

  if (!signingSecret || !body || !signature) {
    return false;
  }

  const hash = crypto
    .createHmac('sha512', signingSecret)
    .update(body)
    .digest('hex');
  
  return hash === signature;
};

/**
 * Generate unique reference for Paystack
 * Paystack allows alphanumeric references
 * @param {string} prefix - Reference prefix (e.g., 'PAY', 'TRF')
 * @returns {string} Unique reference
 */
export const generatePaystackReference = (prefix = 'PAY') => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}_${timestamp}_${random}`;
};

/**
 * Generate transfer recipient for Paystack
 * Used for withdrawal/payout transfers
 * @param {Object} bankDetails - {accountNumber, bankCode, accountName}
 * @returns {Object} Recipient code request payload
 */
export const generateTransferRecipient = (bankDetails) => {
  const { accountNumber, bankCode, accountName } = bankDetails;
  
  if (!accountNumber || !bankCode || !accountName) {
    throw new Error('Missing required bank details for transfer recipient');
  }
  
  return {
    type: 'nuban',
    account_number: accountNumber,
    bank_code: bankCode,
    name: accountName,
  };
};

/**
 * Format currency for Paystack (in kobo for NGN, cents for others)
 * Paystack expects amounts in subunits (kobo for NGN)
 * @param {number} amount - Amount in main currency unit (e.g., 1000 NGN)
 * @param {string} currency - Currency code (default: NGN)
 * @returns {number} Amount in subunits (kobo)
 */
export const formatAmountForPaystack = (amount, currency = 'NGN') => {
  // NGN uses kobo (1 NGN = 100 kobo)
  if (currency === 'NGN') {
    return Math.round(amount * 100);
  }
  
  // Most currencies use 2 decimal places
  return Math.round(amount * 100);
};

/**
 * Format Paystack amount to user-readable format
 * @param {number} kobo - Amount in kobo/cents
 * @param {string} currency - Currency code
 * @returns {number} Amount in main units
 */
export const formatAmountFromPaystack = (kobo, currency = 'NGN') => {
  return kobo / 100;
};

/**
 * Parse Paystack webhook event
 * @param {Object} data - Webhook event data from Paystack
 * @returns {Object} Parsed event
 */
export const parseWebhookEvent = (data) => {
  return {
    event: data.event,
    reference: data.data?.reference,
    amount: data.data?.amount ? formatAmountFromPaystack(data.data.amount) : null,
    status: data.data?.status,
    Authorization: data.data?.authorization,
    customer: data.data?.customer,
    metadata: data.data?.metadata,
    id: data.data?.id,
    paidAt: data.data?.paid_at,
  };
};

/**
 * Build Paystack payment initialization payload
 * @param {Object} params - {email, amount, reference, metadata}
 * @returns {Object} Payload for Paystack API
 */
export const buildPaymentInitPayload = (params) => {
  const {
    email,
    amount,
    reference,
    bookingId,
    userId,
    professionalId,
    metadata = {},
  } = params;
  
  if (!email || !amount || !reference) {
    throw new Error('Missing required fields: email, amount, reference');
  }
  
  return {
    email,
    amount: formatAmountForPaystack(amount),
    reference,
    metadata: {
      booking_id: bookingId,
      user_id: userId,
      professional_id: professionalId,
      ...metadata,
    },
  };
};

/**
 * Build Paystack transfer payload
 * @param {Object} params - {amount, recipient, reference, reason}
 * @returns {Object} Payload for Paystack transfer API
 */
export const buildTransferPayload = (params) => {
  const {
    amount,
    recipient,
    reference,
    reason = 'Withdrawal',
  } = params;
  
  if (!amount || !recipient || !reference) {
    throw new Error('Missing required fields: amount, recipient, reference');
  }
  
  return {
    source: 'balance',
    amount: formatAmountForPaystack(amount),
    recipient,
    reference,
    reason,
  };
};

/**
 * Determine payment status from Paystack event
 * @param {string} event - Paystack event name
 * @returns {string} Internal payment status
 */
export const mapPaystackEventToStatus = (event) => {
  const statusMap = {
    'charge.success': 'SUCCESS',
    'charge.failed': 'FAILED',
    'charge.pending': 'PROCESSING',
  };
  
  return statusMap[event] || 'PENDING';
};

/**
 * Check if payment event indicates successful payment
 * @param {string} event - Paystack event name
 * @returns {boolean} True if payment is successful
 */
export const isSuccessfulPayment = (event) => {
  return event === 'charge.success';
};

/**
 * Check if payment event indicates failed payment
 * @param {string} event - Paystack event name
 * @returns {boolean} True if payment failed
 */
export const isFailedPayment = (event) => {
  return event === 'charge.failed';
};

/**
 * Build dashboard metrics from payments
 * @param {Array} payments - Payment records
 * @returns {Object} Metrics summary
 */
export const calculatePaymentMetrics = (payments) => {
  const successful = payments.filter((p) => p.status === 'SUCCESS');
  const totalRevenue = successful.reduce((sum, p) => sum + p.commission, 0);
  const totalProcessed = successful.reduce((sum, p) => sum + p.amount, 0);
  
  return {
    totalPayments: payments.length,
    successfulPayments: successful.length,
    successRate: payments.length > 0 ? (successful.length / payments.length) * 100 : 0,
    totalRevenue,
    totalAmountProcessed: totalProcessed,
    averageAmount: payments.length > 0 ? totalProcessed / payments.length : 0,
  };
};

export default {
  verifyPaystackSignature,
  generatePaystackReference,
  generateTransferRecipient,
  formatAmountForPaystack,
  formatAmountFromPaystack,
  parseWebhookEvent,
  buildPaymentInitPayload,
  buildTransferPayload,
  mapPaystackEventToStatus,
  isSuccessfulPayment,
  isFailedPayment,
  calculatePaymentMetrics,
};
