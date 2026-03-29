/**
 * Withdrawals Service
 * Manages withdrawal requests, processing, and payouts
 */

import db from '../../config/database.js';
import env from '../../config/env.js';
import * as paystackService from '../payments/paystack.service.js';
import * as walletService from '../wallets/wallets.service.js';
import * as notificationService from '../notifications/notifications.service.js';
import { generatePaystackReference } from '../../utils/paystack.helpers.js';

const MINIMUM_WITHDRAWAL = env.MINIMUM_WITHDRAWAL_AMOUNT;
const FUNDS_HOLD_HOURS = env.FUNDS_HOLD_HOURS;

/**
 * Request a withdrawal
 * Validates balance and creates withdrawal request
 * @param {string} professionalId - Professional Profile ID
 * @param {Object} params - {amount, bankAccountId}
 * @returns {Object} Withdrawal request
 */
export const requestWithdrawal = async (professionalId, params) => {
  const { amount, bankAccountId } = params;

  // Validate withdrawal amount
  if (amount < MINIMUM_WITHDRAWAL) {
    throw new Error(
      `Minimum withdrawal amount is ₦${MINIMUM_WITHDRAWAL.toLocaleString()}`,
    );
  }

  // Get wallet
  const wallet = await walletService.getOrCreateWallet(professionalId);

  // Validate available balance
  if (wallet.availableBalance < amount) {
    throw new Error('Insufficient available balance for withdrawal');
  }

  // Validate bank account exists and belongs to professional
  const bankAccount = await db.bankAccount.findUnique({
    where: { id: bankAccountId },
  });

  if (!bankAccount || bankAccount.professionalId !== professionalId) {
    throw new Error('Bank account not found or does not belong to you');
  }

  if (!bankAccount.isVerified) {
    throw new Error('Bank account is not verified');
  }

  // Get professional info for notifications
  const professional = await db.professionalProfile.findUnique({
    where: { id: professionalId },
    include: { user: true },
  });

  // Create withdrawal record
  const withdrawalRef = `WTH_${Date.now().toString(36).toUpperCase()}_${Math.random()
    .toString(36)
    .substring(2, 8)
    .toUpperCase()}`;

  const withdrawal = await db.withdrawal.create({
    data: {
      withdrawalRef,
      professionalId,
      bankAccountId,
      amount,
      status: 'PENDING',
      requestedAt: new Date(),
    },
    include: {
      bankAccount: true,
      professional: {
        include: { user: true },
      },
    },
  });

  // Deduct from available balance (lock funds)
  await walletService.deductWithdrawal(professionalId, {
    amount,
    withdrawalId: withdrawal.id,
  });

  // Send notification
  await notificationService.sendNotification(professional.userId, 'WITHDRAWAL_REQUESTED', {
    title: 'Withdrawal Request Submitted',
    message: `Your withdrawal request of ₦${amount.toLocaleString()} has been submitted and is pending processing.`,
    withdrawalId: withdrawal.id,
  });

  return {
    id: withdrawal.id,
    withdrawalRef: withdrawal.withdrawalRef,
    amount: withdrawal.amount,
    status: withdrawal.status,
    bankAccount: {
      accountName: withdrawal.bankAccount.accountName,
      accountNumber: withdrawal.bankAccount.accountNumber,
      bankName: withdrawal.bankAccount.bankName,
    },
    requestedAt: withdrawal.requestedAt,
  };
};

/**
 * Process a withdrawal (admin function)
 * Initiates Paystack transfer
 * @param {string} withdrawalId - Withdrawal ID
 * @returns {Object} Processing result
 */
export const processWithdrawal = async (withdrawalId) => {
  // Get withdrawal with full details
  const withdrawal = await db.withdrawal.findUnique({
    where: { id: withdrawalId },
    include: {
      professional: {
        include: {
          user: true,
        },
      },
      bankAccount: true,
    },
  });

  if (!withdrawal) {
    throw new Error('Withdrawal not found');
  }

  if (withdrawal.status !== 'PENDING') {
    throw new Error('Withdrawal is not in pending status');
  }

  try {
    // Update status to processing
    await db.withdrawal.update({
      where: { id: withdrawalId },
      data: { status: 'PROCESSING' },
    });

    const recipient = await paystackService.createTransferRecipient({
      accountNumber: withdrawal.bankAccount.accountNumber,
      bankCode: withdrawal.bankAccount.bankCode,
      accountName: withdrawal.bankAccount.accountName,
    });
    const recipientCode = recipient.recipientCode;

    // Initiate transfer with Paystack (or mock)
    const reference = generatePaystackReference('TRF');
    const transfer = await paystackService.initiateTransfer({
      amount: withdrawal.amount,
      recipientCode,
      reference,
      reason: `Professional Withdrawal - Ref: ${withdrawal.withdrawalRef}`,
    });

    // Update withdrawal with Paystack reference
    const finalWithdrawal = await db.withdrawal.update({
      where: { id: withdrawalId },
      data: {
        paystackReference: transfer.reference,
      },
    });

    // Send notification
    await notificationService.sendNotification(
      withdrawal.professional.userId,
      'WITHDRAWAL_PROCESSED',
      {
        title: 'Withdrawal Processed',
        message: `Your withdrawal of ₦${withdrawal.amount.toLocaleString()} is being processed. You should receive it within 1-3 business days.`,
        withdrawalId: finalWithdrawal.id,
      },
    );

    return {
      success: true,
      withdrawal: {
        id: finalWithdrawal.id,
        status: finalWithdrawal.status,
        paystackReference: finalWithdrawal.paystackReference,
      },
    };
  } catch (error) {
    console.error('Withdrawal processing error:', error);

    // Mark as failed
    await db.withdrawal.update({
      where: { id: withdrawalId },
      data: {
        status: 'FAILED',
        failureReason: error.message,
      },
    });

    // Restore funds to balance
    await walletService.restoreWithdrawalFunds(withdrawal.professionalId, {
      amount: withdrawal.amount,
      withdrawalId,
    });

    // Send failure notification
    await notificationService.sendNotification(
      withdrawal.professional.userId,
      'WITHDRAWAL_FAILED',
      {
        title: 'Withdrawal Failed',
        message: `Your withdrawal request failed: ${error.message}. Funds have been restored to your wallet.`,
        withdrawalId,
      },
    );

    throw error;
  }
};

/**
 * Complete withdrawal (when transfer is confirmed)
 * @param {string} withdrawalId - Withdrawal ID
 * @returns {Object} Confirmation result
 */
export const completeWithdrawal = async (withdrawalId) => {
  const withdrawal = await db.withdrawal.findUnique({
    where: { id: withdrawalId },
    include: {
      professional: {
        include: { user: true },
      },
    },
  });

  if (!withdrawal) {
    throw new Error('Withdrawal not found');
  }

  // Update status to success
  const completed = await db.withdrawal.update({
    where: { id: withdrawalId },
    data: {
      status: 'SUCCESS',
      processedAt: new Date(),
    },
  });

  // Send success notification
  await notificationService.sendNotification(
    withdrawal.professional.userId,
    'WITHDRAWAL_PROCESSED',
    {
      title: 'Withdrawal Completed',
      message: `Your withdrawal of ₦${withdrawal.amount.toLocaleString()} has been successfully transferred.`,
      withdrawalId: completed.id,
    },
  );

  return completed;
};

/**
 * Cancel a withdrawal
 * @param {string} withdrawalId - Withdrawal ID
 * @returns {Object} Cancellation result
 */
export const cancelWithdrawal = async (withdrawalId) => {
  const withdrawal = await db.withdrawal.findUnique({
    where: { id: withdrawalId },
    include: {
      professional: {
        include: { user: true },
      },
    },
  });

  if (!withdrawal) {
    throw new Error('Withdrawal not found');
  }

  if (!['PENDING', 'PROCESSING'].includes(withdrawal.status)) {
    throw new Error('Can only cancel pending or processing withdrawals');
  }

  // Update status
  const cancelled = await db.withdrawal.update({
    where: { id: withdrawalId },
    data: {
      status: 'CANCELLED',
    },
  });

  // Restore funds
  await walletService.restoreWithdrawalFunds(withdrawal.professionalId, {
    amount: withdrawal.amount,
    withdrawalId,
  });

  // Send notification
  await notificationService.sendNotification(
    withdrawal.professional.userId,
    'WITHDRAWAL_FAILED',
    {
      title: 'Withdrawal Cancelled',
      message: `Your withdrawal of ₦${withdrawal.amount.toLocaleString()} has been cancelled. Funds have been restored to your wallet.`,
      withdrawalId: cancelled.id,
    },
  );

  return cancelled;
};

/**
 * Get withdrawal details
 * @param {string} withdrawalId - Withdrawal ID
 * @returns {Object} Withdrawal details
 */
export const getWithdrawalDetails = async (withdrawalId) => {
  const withdrawal = await db.withdrawal.findUnique({
    where: { id: withdrawalId },
    include: {
      professional: {
        include: { user: true },
      },
      bankAccount: true,
    },
  });

  if (!withdrawal) {
    throw new Error('Withdrawal not found');
  }

  return withdrawal;
};

/**
 * Get withdrawal history for a professional
 * @param {string} professionalId - Professional Profile ID
 * @param {Object} options - {page, limit, status}
 * @returns {Object} Paginated withdrawals
 */
export const getProfessionalWithdrawals = async (professionalId, options = {}) => {
  const { page = 1, limit = 20, status } = options;
  const skip = (page - 1) * limit;

  const where = { professionalId };

  if (status) {
    where.status = status;
  }

  const [withdrawals, total] = await Promise.all([
    db.withdrawal.findMany({
      where,
      include: {
        bankAccount: true,
      },
      skip,
      take: limit,
      orderBy: { requestedAt: 'desc' },
    }),
    db.withdrawal.count({ where }),
  ]);

  return {
    data: withdrawals,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get all withdrawals (admin)
 * @param {Object} options - {page, limit, status}
 * @returns {Object} Paginated withdrawals
 */
export const getAllWithdrawals = async (options = {}) => {
  const { page = 1, limit = 20, status } = options;
  const skip = (page - 1) * limit;

  const where = {};

  if (status) {
    where.status = status;
  }

  const [withdrawals, total] = await Promise.all([
    db.withdrawal.findMany({
      where,
      include: {
        professional: {
          include: { user: true },
        },
        bankAccount: true,
      },
      skip,
      take: limit,
      orderBy: { requestedAt: 'desc' },
    }),
    db.withdrawal.count({ where }),
  ]);

  return {
    data: withdrawals,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

export default {
  requestWithdrawal,
  processWithdrawal,
  completeWithdrawal,
  cancelWithdrawal,
  getWithdrawalDetails,
  getProfessionalWithdrawals,
  getAllWithdrawals,
};
