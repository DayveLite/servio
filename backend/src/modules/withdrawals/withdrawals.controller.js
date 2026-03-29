/**
 * Withdrawals Controller
 * Handles withdrawal requests and bank account management
 */

import * as withdrawalService from './withdrawals.service.js';
import * as bankAccountService from './bank-accounts.service.js';
import asyncHandler from '../../utils/asyncHandler.js';
import { z } from 'zod';
import db from '../../config/database.js';

/**
 * Request withdrawal
 * POST /api/v1/withdrawals/request
 */
export const requestWithdrawal = asyncHandler(async (req, res) => {
  const { amount, bankAccountId } = z
    .object({
      amount: z.number().positive(),
      bankAccountId: z.string().cuid(),
    })
    .parse(req.body);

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

  const withdrawal = await withdrawalService.requestWithdrawal(professional.id, {
    amount,
    bankAccountId,
  });

  res.status(201).json({
    success: true,
    message: 'Withdrawal request submitted',
    data: withdrawal,
  });
});

/**
 * Get withdrawal history
 * GET /api/v1/withdrawals/history
 */
export const getWithdrawalHistory = asyncHandler(async (req, res) => {
  const { page = '1', limit = '20', status } = z
    .object({
      page: z.coerce.number().int().positive().optional().default(1),
      limit: z.coerce.number().int().positive().optional().default(20),
      status: z.string().optional(),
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

  const result = await withdrawalService.getProfessionalWithdrawals(professional.id, {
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
 * Get withdrawal details
 * GET /api/v1/withdrawals/:id
 */
export const getWithdrawalDetails = asyncHandler(async (req, res) => {
  const { id } = z.object({ id: z.string().cuid() }).parse(req.params);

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

  const withdrawal = await withdrawalService.getWithdrawalDetails(id);

  // Check authorization
  if (withdrawal.professionalId !== professional.id && req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Not authorized',
    });
  }

  res.status(200).json({
    success: true,
    data: withdrawal,
  });
});

/**
 * Add bank account
 * POST /api/v1/bank-accounts
 */
export const addBankAccount = asyncHandler(async (req, res) => {
  const { bankCode, accountNumber, accountName, bankName, country, currency } = z
    .object({
      bankCode: z.string(),
      accountNumber: z.string(),
      accountName: z.string(),
      bankName: z.string(),
      country: z.string().optional().default('NG'),
      currency: z.string().optional().default('NGN'),
    })
    .parse(req.body);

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

  const account = await bankAccountService.addBankAccount(professional.id, {
    bankCode,
    accountNumber,
    accountName,
    bankName,
    country,
    currency,
  });

  res.status(201).json({
    success: true,
    message: 'Bank account added successfully',
    data: account,
  });
});

/**
 * Update bank account
 * PUT /api/v1/bank-accounts/:id
 */
export const updateBankAccount = asyncHandler(async (req, res) => {
  const { id } = z.object({ id: z.string().cuid() }).parse(req.params);
  const { bankName, accountName, isDefault } = z
    .object({
      bankName: z.string().optional(),
      accountName: z.string().optional(),
      isDefault: z.boolean().optional(),
    })
    .parse(req.body);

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

  const account = await bankAccountService.updateBankAccount(id, professional.id, {
    bankName,
    accountName,
    isDefault,
  });

  res.status(200).json({
    success: true,
    message: 'Bank account updated',
    data: account,
  });
});

/**
 * Delete bank account
 * DELETE /api/v1/bank-accounts/:id
 */
export const deleteBankAccount = asyncHandler(async (req, res) => {
  const { id } = z.object({ id: z.string().cuid() }).parse(req.params);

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

  await bankAccountService.deleteBankAccount(id, professional.id);

  res.status(200).json({
    success: true,
    message: 'Bank account deleted',
  });
});

/**
 * Get bank accounts
 * GET /api/v1/bank-accounts
 */
export const getBankAccounts = asyncHandler(async (req, res) => {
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

  const accounts = await bankAccountService.getProfessionalBankAccounts(professional.id);

  res.status(200).json({
    success: true,
    data: accounts,
  });
});

/**
 * Get bank list
 * GET /api/v1/bank-accounts/banks/list
 */
export const getBankList = asyncHandler(async (req, res) => {
  const banks = await bankAccountService.getBankList();

  res.status(200).json({
    success: true,
    data: banks,
  });
});

/**
 * Get all withdrawals (admin only)
 * GET /api/v1/admin/withdrawals
 */
export const getAllWithdrawals = asyncHandler(async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required',
    });
  }

  const { page = '1', limit = '20', status } = z
    .object({
      page: z.coerce.number().int().positive().optional().default(1),
      limit: z.coerce.number().int().positive().optional().default(20),
      status: z.string().optional(),
    })
    .parse(req.query);

  const result = await withdrawalService.getAllWithdrawals({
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
 * Process withdrawal (admin only)
 * POST /api/v1/admin/withdrawals/:id/process
 */
export const processWithdrawal = asyncHandler(async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required',
    });
  }

  const { id } = z.object({ id: z.string().cuid() }).parse(req.params);

  const result = await withdrawalService.processWithdrawal(id);

  res.status(200).json({
    success: result.success,
    message: 'Withdrawal processed',
    data: result.withdrawal,
  });
});

export default {
  requestWithdrawal,
  getWithdrawalHistory,
  getWithdrawalDetails,
  addBankAccount,
  updateBankAccount,
  deleteBankAccount,
  getBankAccounts,
  getBankList,
  getAllWithdrawals,
  processWithdrawal,
};
