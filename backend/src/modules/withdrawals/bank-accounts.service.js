/**
 * Bank Accounts Service
 * Manages professional bank account details for payouts
 */

import db from '../../config/database.js';
import * as paystackService from '../payments/paystack.service.js';

/**
 * Add a bank account for a professional
 * @param {string} professionalId - Professional Profile ID
 * @param {Object} params - {bankCode, accountNumber, accountName, bankName, country, currency}
 * @returns {Object} Bank account created
 */
export const addBankAccount = async (professionalId, params) => {
  const { bankCode, accountNumber, accountName, bankName, country = 'NG', currency = 'NGN' } =
    params;

  // Validate required fields
  if (!bankCode || !accountNumber || !accountName || !bankName) {
    throw new Error('Missing required bank details');
  }

  // Remove spaces from account number
  const cleanAccountNumber = accountNumber.replace(/\s/g, '');

  // Verify account exists on Paystack
  try {
    const verification = await paystackService.verifyBankAccount(bankCode, cleanAccountNumber);

    // Check if account already exists
    const existing = await db.bankAccount.findFirst({
      where: {
        professionalId,
        accountNumber: cleanAccountNumber,
      },
    });

    if (existing) {
      throw new Error('This bank account is already registered');
    }

    // Create bank account
    const bankAccount = await db.bankAccount.create({
      data: {
        professionalId,
        bankCode,
        accountNumber: cleanAccountNumber,
        accountName: verification.accountName || accountName,
        bankName,
        country,
        currency,
        isVerified: true, // Verified via Paystack
      },
    });

    return {
      id: bankAccount.id,
      bankName: bankAccount.bankName,
      accountName: bankAccount.accountName,
      accountNumber: bankAccount.accountNumber.slice(-4).padStart(
        bankAccount.accountNumber.length,
        '*',
      ), // Masked
      isDefault: bankAccount.isDefault,
      isVerified: bankAccount.isVerified,
      createdAt: bankAccount.createdAt,
    };
  } catch (error) {
    console.error('Bank verification error:', error);
    throw new Error(`Failed to verify bank account: ${error.message}`);
  }
};

/**
 * Update a bank account
 * @param {string} bankAccountId - Bank Account ID
 * @param {string} professionalId - Professional Profile ID
 * @param {Object} params - {bankName, accountName, isDefault}
 * @returns {Object} Updated bank account
 */
export const updateBankAccount = async (bankAccountId, professionalId, params) => {
  const { bankName, accountName, isDefault } = params;

  // Verify account belongs to professional
  const account = await db.bankAccount.findUnique({
    where: { id: bankAccountId },
  });

  if (!account || account.professionalId !== professionalId) {
    throw new Error('Bank account not found');
  }

  // If setting as default, unset others
  if (isDefault) {
    await db.bankAccount.updateMany({
      where: {
        professionalId,
        id: { not: bankAccountId },
      },
      data: { isDefault: false },
    });
  }

  const updated = await db.bankAccount.update({
    where: { id: bankAccountId },
    data: {
      ...(bankName && { bankName }),
      ...(accountName && { accountName }),
      ...(isDefault !== undefined && { isDefault }),
    },
  });

  return {
    id: updated.id,
    bankName: updated.bankName,
    accountName: updated.accountName,
    accountNumber: updated.accountNumber.slice(-4).padStart(
      updated.accountNumber.length,
      '*',
    ),
    isDefault: updated.isDefault,
    isVerified: updated.isVerified,
  };
};

/**
 * Delete a bank account
 * @param {string} bankAccountId - Bank Account ID
 * @param {string} professionalId - Professional Profile ID
 */
export const deleteBankAccount = async (bankAccountId, professionalId) => {
  const account = await db.bankAccount.findUnique({
    where: { id: bankAccountId },
  });

  if (!account || account.professionalId !== professionalId) {
    throw new Error('Bank account not found');
  }

  // Check if it's the default account and there are other accounts
  if (account.isDefault) {
    const others = await db.bankAccount.findFirst({
      where: {
        professionalId,
        id: { not: bankAccountId },
      },
    });

    if (!others) {
      throw new Error('Cannot delete your only bank account');
    }

    // Set another as default
    await db.bankAccount.update({
      where: { id: others.id },
      data: { isDefault: true },
    });
  }

  await db.bankAccount.delete({
    where: { id: bankAccountId },
  });

  return { success: true };
};

/**
 * Get bank accounts for a professional
 * @param {string} professionalId - Professional Profile ID
 * @returns {Array} List of bank accounts
 */
export const getProfessionalBankAccounts = async (professionalId) => {
  const accounts = await db.bankAccount.findMany({
    where: { professionalId },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });

  return accounts.map((account) => ({
    id: account.id,
    bankName: account.bankName,
    accountName: account.accountName,
    accountNumber: account.accountNumber.slice(-4).padStart(account.accountNumber.length, '*'),
    country: account.country,
    currency: account.currency,
    isDefault: account.isDefault,
    isVerified: account.isVerified,
    createdAt: account.createdAt,
  }));
};

/**
 * Get default bank account for a professional
 * @param {string} professionalId - Professional Profile ID
 * @returns {Object} Default bank account
 */
export const getDefaultBankAccount = async (professionalId) => {
  const account = await db.bankAccount.findFirst({
    where: {
      professionalId,
      isDefault: true,
    },
  });

  if (!account) {
    throw new Error('No default bank account set');
  }

  return account;
};

/**
 * Get bank list for selection (from Paystack)
 * @returns {Array} Banks list
 */
export const getBankList = async () => {
  try {
    const result = await paystackService.getBankList();
    return result.banks;
  } catch (error) {
    console.error('Failed to get bank list:', error);
    throw error;
  }
};

export default {
  addBankAccount,
  updateBankAccount,
  deleteBankAccount,
  getProfessionalBankAccounts,
  getDefaultBankAccount,
  getBankList,
};
