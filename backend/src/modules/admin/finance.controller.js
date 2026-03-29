/**
 * Admin Finance Controller
 * Handles finance dashboard and reporting for admins
 */

import db from '../../config/database.js';
import asyncHandler from '../../utils/asyncHandler.js';
import { z } from 'zod';

/**
 * Get finance overview
 * GET /api/v1/admin/finance/overview
 */
export const getFinanceOverview = asyncHandler(async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required',
    });
  }

  // Get payment stats
  const payments = await db.payment.findMany({
    where: { status: 'SUCCESS' },
  });

  const totalRevenue = payments.reduce((sum, p) => sum + p.commission, 0);
  const totalProcessed = payments.reduce((sum, p) => sum + p.amount, 0);
  const failedPayments = await db.payment.count({ where: { status: 'FAILED' } });

  // Get wallet stats
  const wallets = await db.wallet.findMany();
  const totalPending = wallets.reduce((sum, w) => sum + w.pendingBalance, 0);
  const totalAvailable = wallets.reduce((sum, w) => sum + w.availableBalance, 0);

  // Get withdrawal stats
  const withdrawals = await db.withdrawal.findMany({
    where: { status: 'SUCCESS' },
  });
  const totalWithdrawn = withdrawals.reduce((sum, w) => sum + w.amount, 0);

  // Get dispute stats
  const disputes = await db.dispute.findMany();
  const resolvedDisputes = disputes.filter((d) => d.status === 'RESOLVED').length;

  // Get booking stats
  const bookings = await db.booking.findMany();
  const completedBookings = bookings.filter((b) => b.status === 'COMPLETED').length;
  const cancelledBookings = bookings.filter((b) => b.status === 'CANCELLED').length;

  res.status(200).json({
    success: true,
    data: {
      payments: {
        total: payments.length,
        totalAmount: totalProcessed,
        totalRevenue,
        failedCount: failedPayments,
      },
      wallets: {
        totalPending,
        totalAvailable,
        activeWallets: wallets.length,
      },
      withdrawals: {
        total: withdrawals.length,
        totalAmount: totalWithdrawn,
      },
      disputes: {
        total: disputes.length,
        resolved: resolvedDisputes,
        pending: disputes.filter((d) => d.status === 'PENDING').length,
      },
      bookings: {
        total: bookings.length,
        completed: completedBookings,
        cancelled: cancelledBookings,
      },
    },
  });
});

/**
 * Get commission report
 * GET /api/v1/admin/finance/commissions
 */
export const getCommissionReport = asyncHandler(async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required',
    });
  }

  const { page = '1', limit = '20' } = z
    .object({
      page: z.coerce.number().int().positive().optional().default(1),
      limit: z.coerce.number().int().positive().optional().default(20),
    })
    .parse(req.query);

  const skip = (page - 1) * limit;

  // Get commission breakdown by professional level
  const professionals = await db.professionalProfile.findMany({
    include: {
      user: true,
      payments: {
        where: { status: 'SUCCESS' },
      },
    },
    skip,
    take: limit,
  });

  const data = professionals.map((prof) => {
    const totalCommission = prof.payments.reduce((sum, p) => sum + p.commission, 0);
    const totalAmount = prof.payments.reduce((sum, p) => sum + p.amount, 0);

    return {
      id: prof.id,
      name: prof.user?.fullName,
      level: prof.level,
      sessionsCount: prof.payments.length,
      totalAmount,
      totalCommission,
      earningRate: `${(1 - prof.payments[0]?.commission / prof.payments[0]?.amount) * 100 || 0}%`,
    };
  });

  const total = await db.professionalProfile.count();

  res.status(200).json({
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

/**
 * Get all transactions (admin)
 * GET /api/v1/admin/finance/transactions
 */
export const getAllTransactions = asyncHandler(async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required',
    });
  }

  const { page = '1', limit = '50', type, from, to } = z
    .object({
      page: z.coerce.number().int().positive().optional().default(1),
      limit: z.coerce.number().int().positive().optional().default(50),
      type: z.string().optional(),
      from: z.string().datetime().optional(),
      to: z.string().datetime().optional(),
    })
    .parse(req.query);

  const skip = (page - 1) * limit;

  const where = {};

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
      include: {
        wallet: {
          include: {
            professional: {
              include: { user: true },
            },
          },
        },
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    db.walletTransaction.count({ where }),
  ]);

  res.status(200).json({
    success: true,
    data: transactions,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

/**
 * Get payment failure report
 * GET /api/v1/admin/finance/payment-failures
 */
export const getPaymentFailureReport = asyncHandler(async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required',
    });
  }

  const failures = await db.payment.findMany({
    where: { status: 'FAILED' },
    include: {
      user: true,
      booking: true,
      events: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  res.status(200).json({
    success: true,
    data: failures,
    total: failures.length,
  });
});

/**
 * Get professional earnings report
 * GET /api/v1/admin/finance/professionals/:id
 */
export const getProfessionalEarningsReport = asyncHandler(async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required',
    });
  }

  const { id } = z.object({ id: z.string().cuid() }).parse(req.params);

  const professional = await db.professionalProfile.findUnique({
    where: { id },
    include: {
      user: true,
      wallet: {
        include: {
          transactions: {
            orderBy: { createdAt: 'desc' },
          },
        },
      },
      payments: {
        include: {
          booking: true,
        },
      },
      withdrawals: true,
    },
  });

  if (!professional) {
    return res.status(404).json({
      success: false,
      message: 'Professional not found',
    });
  }

  res.status(200).json({
    success: true,
    data: professional,
  });
});

export default {
  getFinanceOverview,
  getCommissionReport,
  getAllTransactions,
  getPaymentFailureReport,
  getProfessionalEarningsReport,
};
