/**
 * Wallets Controller
 * Handles wallet operations for professionals
 */

import * as walletService from './wallets.service.js';
import asyncHandler from '../../utils/asyncHandler.js';
import { z } from 'zod';
import db from '../../config/database.js';

/**
 * Get wallet summary
 * GET /api/v1/wallets/me
 */
export const getWalletSummary = asyncHandler(async (req, res) => {
  // Get professional profile
  const professional = await db.professionalProfile.findUnique({
    where: { userId: req.user.id },
  });

  if (!professional) {
    return res.status(404).json({
      success: false,
      message: 'Professional profile not found',
    });
  }

  const wallet = await walletService.getWalletSummary(professional.id);

  res.status(200).json({
    success: true,
    data: wallet,
  });
});

/**
 * Get wallet transactions
 * GET /api/v1/wallets/transactions
 */
export const getWalletTransactions = asyncHandler(async (req, res) => {
  const { page = '1', limit = '20', type, from, to } = z
    .object({
      page: z.coerce.number().int().positive().optional().default(1),
      limit: z.coerce.number().int().positive().optional().default(20),
      type: z.string().optional(),
      from: z.string().date().optional(),
      to: z.string().date().optional(),
    })
    .parse(req.query);

  // Get professional profile
  const professional = await db.professionalProfile.findUnique({
    where: { userId: req.user.id },
  });

  if (!professional) {
    return res.status(404).json({
      success: false,
      message: 'Professional profile not found',
    });
  }

  const result = await walletService.getWalletTransactions(professional.id, {
    page,
    limit,
    type,
    from,
    to,
  });

  res.status(200).json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
});

/**
 * Get earnings summary
 * GET /api/v1/wallets/earnings-summary
 */
export const getEarningsSummary = asyncHandler(async (req, res) => {
  // Get professional profile
  const professional = await db.professionalProfile.findUnique({
    where: { userId: req.user.id },
  });

  if (!professional) {
    return res.status(404).json({
      success: false,
      message: 'Professional profile not found',
    });
  }

  const summary = await walletService.getEarningsSummary(professional.id);

  res.status(200).json({
    success: true,
    data: summary,
  });
});

/**
 * Get earnings over time
 * GET /api/v1/wallets/earnings-history
 */
export const getEarningsHistory = asyncHandler(async (req, res) => {
  const { period = 'month' } = z
    .object({
      period: z.enum(['week', 'month', 'year']).default('month'),
    })
    .parse(req.query);

  // Get professional profile
  const professional = await db.professionalProfile.findUnique({
    where: { userId: req.user.id },
  });

  if (!professional) {
    return res.status(404).json({
      success: false,
      message: 'Professional profile not found',
    });
  }

  const history = await walletService.getEarningsOverTime(professional.id, period);

  res.status(200).json({
    success: true,
    data: history,
  });
});

/**
 * Calculate estimated earnings for a session
 * POST /api/v1/wallets/calculate-earnings
 */
export const calculateEarnings = asyncHandler(async (req, res) => {
  const { amount } = z.object({ amount: z.number().positive() }).parse(req.body);

  // Get professional profile
  const professional = await db.professionalProfile.findUnique({
    where: { userId: req.user.id },
  });

  if (!professional) {
    return res.status(404).json({
      success: false,
      message: 'Professional profile not found',
    });
  }

  // Calculate using commission module
  const { calculateBreakdown } = await import('../../utils/commission.calculator.js');

  const breakdown = calculateBreakdown(amount, professional.level);

  res.status(200).json({
    success: true,
    data: breakdown,
  });
});

export default {
  getWalletSummary,
  getWalletTransactions,
  getEarningsSummary,
  getEarningsHistory,
  calculateEarnings,
};
