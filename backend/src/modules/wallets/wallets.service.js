/**
 * Wallet Service
 * Manages professional wallets, balances, and wallet transactions
 */

import db from '../../config/database.js';
import {
  calculateCommission,
  calculateProfessionalEarning,
} from '../../utils/commission.calculator.js';

/**
 * Get or create wallet for a professional
 * @param {string} professionalId - Professional Profile ID
 * @returns {Object} Wallet details
 */
export const getOrCreateWallet = async (professionalId) => {
  let wallet = await db.wallet.findUnique({
    where: { professionalId },
  });

  // Create wallet if it doesn't exist
  if (!wallet) {
    wallet = await db.wallet.create({
      data: {
        professionalId,
        pendingBalance: 0,
        availableBalance: 0,
        totalEarned: 0,
        totalWithdrawn: 0,
        currency: 'NGN',
      },
    });
  }

  return wallet;
};

/**
 * Get wallet summary
 * @param {string} professionalId - Professional Profile ID
 * @returns {Object} Wallet summary with balances
 */
export const getWalletSummary = async (professionalId) => {
  const wallet = await getOrCreateWallet(professionalId);

  return {
    id: wallet.id,
    professionalId: wallet.professionalId,
    pendingBalance: wallet.pendingBalance,
    availableBalance: wallet.availableBalance,
    totalBalance: wallet.pendingBalance + wallet.availableBalance,
    totalEarned: wallet.totalEarned,
    totalWithdrawn: wallet.totalWithdrawn,
    currency: wallet.currency,
    createdAt: wallet.createdAt,
    updatedAt: wallet.updatedAt,
  };
};

/**
 * Update wallet balance when payment is received
 * Adds to pending balance and logs transaction
 * @param {string} professionalId - Professional Profile ID
 * @param {Object} params - {pendingAmount, description, paymentId}
 * @returns {Object} Updated wallet
 */
export const updateWalletBalance = async (professionalId, params) => {
  const { pendingAmount, description, paymentId } = params;

  const wallet = await getOrCreateWallet(professionalId);

  // Get current balance before update
  const balanceBefore = wallet.pendingBalance;

  // Update wallet
  const updatedWallet = await db.wallet.update({
    where: { id: wallet.id },
    data: {
      pendingBalance: {
        increment: pendingAmount,
      },
      totalEarned: {
        increment: pendingAmount,
      },
      updatedAt: new Date(),
    },
  });

  // Log transaction
  await db.walletTransaction.create({
    data: {
      walletId: wallet.id,
      type: 'DEPOSIT',
      amount: pendingAmount,
      description: description || 'Payment received',
      balanceBefore,
      balanceAfter: updatedWallet.pendingBalance,
      paymentId,
    },
  });

  return updatedWallet;
};

/**
 * Move funds from pending to available balance
 * Called when session is completed and 24-hour hold expires
 * @param {string} professionalId - Professional Profile ID
 * @param {Object} params - {amount, bookingId}
 * @returns {Object} Updated wallet
 */
export const releaseAvailableBalance = async (professionalId, params) => {
  const { amount, bookingId } = params;

  const wallet = await getOrCreateWallet(professionalId);

  // Validate pending balance
  if (wallet.pendingBalance < amount) {
    throw new Error('Insufficient pending balance');
  }

  // Get pending balance before update
  const pendingBefore = wallet.pendingBalance;
  const availableBefore = wallet.availableBalance;

  // Update wallet
  const updatedWallet = await db.wallet.update({
    where: { id: wallet.id },
    data: {
      pendingBalance: {
        decrement: amount,
      },
      availableBalance: {
        increment: amount,
      },
      updatedAt: new Date(),
    },
  });

  // Log transaction
  await db.walletTransaction.create({
    data: {
      walletId: wallet.id,
      type: 'AVAILABLE_RELEASE',
      amount,
      description: 'Funds released to available balance after 24-hour hold',
      balanceBefore: pendingBefore,
      balanceAfter: pendingBefore - amount, // From pending perspective
      bookingId,
    },
  });

  return updatedWallet;
};

/**
 * Deduct funds when withdrawal is processed
 * @param {string} professionalId - Professional Profile ID
 * @param {Object} params - {amount, withdrawalId}
 * @returns {Object} Updated wallet
 */
export const deductWithdrawal = async (professionalId, params) => {
  const { amount, withdrawalId } = params;

  const wallet = await getOrCreateWallet(professionalId);

  // Validate available balance
  if (wallet.availableBalance < amount) {
    throw new Error('Insufficient available balance for withdrawal');
  }

  // Get current balance before update
  const balanceBefore = wallet.availableBalance;

  // Update wallet
  const updatedWallet = await db.wallet.update({
    where: { id: wallet.id },
    data: {
      availableBalance: {
        decrement: amount,
      },
      totalWithdrawn: {
        increment: amount,
      },
      updatedAt: new Date(),
    },
  });

  // Log transaction
  await db.walletTransaction.create({
    data: {
      walletId: wallet.id,
      type: 'WITHDRAWAL',
      amount,
      description: 'Withdrawal processed',
      balanceBefore,
      balanceAfter: updatedWallet.availableBalance,
      withdrawalId,
    },
  });

  return updatedWallet;
};

/**
 * Restore funds if withdrawal fails
 * @param {string} professionalId - Professional Profile ID
 * @param {Object} params - {amount, withdrawalId}
 * @returns {Object} Updated wallet
 */
export const restoreWithdrawalFunds = async (professionalId, params) => {
  const { amount, withdrawalId } = params;

  const wallet = await getOrCreateWallet(professionalId);

  // Get current balance before update
  const balanceBefore = wallet.availableBalance;

  // Update wallet
  const updatedWallet = await db.wallet.update({
    where: { id: wallet.id },
    data: {
      availableBalance: {
        increment: amount,
      },
      updatedAt: new Date(),
    },
  });

  // Log transaction
  await db.walletTransaction.create({
    data: {
      walletId: wallet.id,
      type: 'ADJUSTMENT',
      amount,
      description: 'Withdrawal funds restored due to failure',
      balanceBefore,
      balanceAfter: updatedWallet.availableBalance,
      withdrawalId,
    },
  });

  return updatedWallet;
};

/**
 * Apply refund to wallet
 * @param {string} professionalId - Professional Profile ID
 * @param {Object} params - {amount, bookingId, reason}
 * @returns {Object} Updated wallet
 */
export const applyRefund = async (professionalId, params) => {
  const { amount, bookingId, reason } = params;

  const wallet = await getOrCreateWallet(professionalId);

  // Get current balance before update
  const balanceBefore = wallet.pendingBalance;

  // Deduct from pending balance
  const updatedWallet = await db.wallet.update({
    where: { id: wallet.id },
    data: {
      pendingBalance: {
        decrement: Math.min(amount, wallet.pendingBalance),
      },
      totalEarned: {
        decrement: Math.min(amount, wallet.pendingBalance),
      },
      updatedAt: new Date(),
    },
  });

  // Log transaction
  await db.walletTransaction.create({
    data: {
      walletId: wallet.id,
      type: 'REFUND',
      amount: Math.min(amount, wallet.pendingBalance),
      description: `Refund: ${reason}`,
      balanceBefore,
      balanceAfter: updatedWallet.pendingBalance,
      bookingId,
    },
  });

  return updatedWallet;
};

/**
 * Get wallet transactions
 * @param {string} professionalId - Professional Profile ID
 * @param {Object} options - {page, limit, type, from, to}
 * @returns {Object} Paginated transactions
 */
export const getWalletTransactions = async (professionalId, options = {}) => {
  const { page = 1, limit = 20, type, from, to } = options;
  const skip = (page - 1) * limit;

  // Get wallet first
  const wallet = await getOrCreateWallet(professionalId);

  // Build where clause
  const where = { walletId: wallet.id };

  if (type) {
    where.type = type;
  }

  if (from || to) {
    where.createdAt = {};
    if (from) where.createdAt.gte = new Date(from);
    if (to) where.createdAt.lte = new Date(to);
  }

  const [transactions, total] = await Promise.all([
    db.walletTransaction.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    db.walletTransaction.count({ where }),
  ]);

  return {
    data: transactions,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get earnings summary
 * @param {string} professionalId - Professional Profile ID
 * @returns {Object} Earnings summary
 */
export const getEarningsSummary = async (professionalId) => {
  const wallet = await getOrCreateWallet(professionalId);

  // Get transaction stats
  const stats = await db.walletTransaction.groupBy({
    by: ['type'],
    where: { walletId: wallet.id },
    _sum: { amount: true },
  });

  const deposits = stats.find((s) => s.type === 'DEPOSIT')?._sum.amount || 0;
  const refunds = stats.find((s) => s.type === 'REFUND')?._sum.amount || 0;
  const withdrawals = stats.find((s) => s.type === 'WITHDRAWAL')?._sum.amount || 0;

  return {
    totalEarned: wallet.totalEarned,
    totalWithdrawn: wallet.totalWithdrawn,
    totalRefunded: refunds,
    pendingBalance: wallet.pendingBalance,
    availableBalance: wallet.availableBalance,
    totalBalance: wallet.pendingBalance + wallet.availableBalance,
    currency: wallet.currency,
  };
};

/**
 * Get earnings over time (for charts/analytics)
 * @param {string} professionalId - Professional Profile ID
 * @param {string} period - 'week', 'month', 'year'
 * @returns {Array} Earnings data points
 */
export const getEarningsOverTime = async (professionalId, period = 'month') => {
  const wallet = await getOrCreateWallet(professionalId);

  // Calculate date range
  const now = new Date();
  let from;

  switch (period) {
    case 'week':
      from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case 'month':
      from = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    case 'year':
      from = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      break;
    default:
      from = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }

  // Get transactions in the period
  const transactions = await db.walletTransaction.findMany({
    where: {
      walletId: wallet.id,
      type: 'DEPOSIT',
      createdAt: { gte: from },
    },
    orderBy: { createdAt: 'asc' },
  });

  // Group by date
  const grouped = transactions.reduce((acc, txn) => {
    const date = txn.createdAt.toISOString().split('T')[0];
    const existing = acc.find((x) => x.date === date);

    if (existing) {
      existing.amount += txn.amount;
    } else {
      acc.push({ date, amount: txn.amount });
    }

    return acc;
  }, []);

  return grouped;
};

export default {
  getOrCreateWallet,
  getWalletSummary,
  updateWalletBalance,
  releaseAvailableBalance,
  deductWithdrawal,
  restoreWithdrawalFunds,
  applyRefund,
  getWalletTransactions,
  getEarningsSummary,
  getEarningsOverTime,
};
