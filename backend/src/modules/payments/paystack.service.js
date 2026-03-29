/**
 * Paystack Service
 * Direct integration with Paystack API
 */

import axios from 'axios';
import env from '../../config/env.js';
import {
  buildPaymentInitPayload,
  buildTransferPayload,
  generateTransferRecipient,
} from '../../utils/paystack.helpers.js';

const ensurePaystackConfigured = () => {
  if (!env.PAYSTACK_SECRET_KEY) {
    throw new Error(
      'Paystack is not configured. Add PAYSTACK_SECRET_KEY to backend/.env.',
    );
  }
};

/**
 * Paystack API client
 */
const paystackClient = axios.create({
  baseURL: 'https://api.paystack.co',
  headers: {
    Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`,
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

/**
 * Initialize a payment on Paystack
 * @param {Object} params - {email, amount, reference, bookingId, userId, professionalId}
 * @returns {Object} Paystack initialization response
 * @throws {Error} If Paystack API fails
 */
export const initializePayment = async (params) => {
  try {
    ensurePaystackConfigured();
    const payload = buildPaymentInitPayload(params);
    
    const response = await paystackClient.post('/transaction/initialize', payload);
    
    if (!response.data.status) {
      throw new Error('Failed to initialize payment on Paystack');
    }
    
    return {
      success: true,
      authorizationUrl: response.data.data.authorization_url,
      accessCode: response.data.data.access_code,
      reference: response.data.data.reference,
      paystackId: response.data.data.reference,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes from now
    };
  } catch (error) {
    console.error('Paystack initialization error:', error.response?.data || error.message);
    throw new Error(
      `Failed to initialize payment: ${
        error.response?.data?.message || error.message
      }`,
    );
  }
};

/**
 * Verify a payment on Paystack
 * @param {string} reference - Payment reference
 * @returns {Object} Payment verification result
 * @throws {Error} If Paystack API fails
 */
export const verifyPayment = async (reference) => {
  try {
    ensurePaystackConfigured();
    const response = await paystackClient.get(
      `/transaction/verify/${reference}`,
    );
    
    if (!response.data.status) {
      throw new Error('Failed to verify payment on Paystack');
    }
    
    const paymentData = response.data.data;
    
    return {
      success: true,
      status: paymentData.status,
      amount: paymentData.amount / 100, // Convert from kobo
      reference: paymentData.reference,
      email: paymentData.customer.email,
      authorizationCode: paymentData.authorization?.authorization_code,
      paidAt: paymentData.paid_at,
      metadata: paymentData.metadata,
      channel: paymentData.channel,
      id: paymentData.id,
    };
  } catch (error) {
    console.error('Paystack verification error:', error.response?.data || error.message);
    throw new Error(
      `Failed to verify payment: ${
        error.response?.data?.message || error.message
      }`,
    );
  }
};

/**
 * Create a transfer recipient on Paystack
 * @param {Object} bankDetails - {accountNumber, bankCode, accountName}
 * @returns {Object} Recipient code
 * @throws {Error} If Paystack API fails
 */
export const createTransferRecipient = async (bankDetails) => {
  try {
    ensurePaystackConfigured();
    const payload = generateTransferRecipient(bankDetails);
    
    const response = await paystackClient.post('/transferrecipient', payload);
    
    if (!response.data.status) {
      throw new Error('Failed to create transfer recipient');
    }
    
    return {
      success: true,
      recipientCode: response.data.data.recipient_code,
      transfersEnabled: response.data.data.transfers_enabled,
      id: response.data.data.id,
    };
  } catch (error) {
    console.error('Transfer recipient creation error:', error.response?.data || error.message);
    throw new Error(
      `Failed to create transfer recipient: ${
        error.response?.data?.message || error.message
      }`,
    );
  }
};

/**
 * Initiate a transfer (withdrawal payout)
 * @param {Object} params - {amount, recipientCode, reference, reason}
 * @returns {Object} Transfer initiation result
 * @throws {Error} If Paystack API fails
 */
export const initiateTransfer = async (params) => {
  try {
    ensurePaystackConfigured();
    const payload = buildTransferPayload({
      ...params,
      recipient: params.recipientCode || params.recipient,
    });
    
    const response = await paystackClient.post('/transfer', payload);
    
    if (!response.data.status) {
      throw new Error('Failed to initiate transfer');
    }
    
    return {
      success: true,
      transferCode: response.data.data.transfer_code,
      reference: response.data.data.reference,
      status: response.data.data.status,
      id: response.data.data.id,
    };
  } catch (error) {
    console.error('Transfer initiation error:', error.response?.data || error.message);
    throw new Error(
      `Failed to initiate transfer: ${
        error.response?.data?.message || error.message
      }`,
    );
  }
};

/**
 * Check transfer status on Paystack
 * @param {string} reference - Transfer reference
 * @returns {Object} Transfer status
 * @throws {Error} If Paystack API fails
 */
export const getTransferStatus = async (reference) => {
  try {
    ensurePaystackConfigured();
    const response = await paystackClient.get(`/transfer/verify/${reference}`);
    
    if (!response.data.status) {
      throw new Error('Failed to get transfer status');
    }
    
    return {
      success: true,
      status: response.data.data.status,
      amount: response.data.data.amount / 100,
      reference: response.data.data.reference,
      recipient: response.data.data.recipient,
      id: response.data.data.id,
    };
  } catch (error) {
    console.error('Transfer status error:', error.response?.data || error.message);
    throw new Error(
      `Failed to get transfer status: ${
        error.response?.data?.message || error.message
      }`,
    );
  }
};

/**
 * Get bank information for validation
 * @param {string} bankCode - Bank code
 * @param {string} accountNumber - Account number
 * @returns {Object} Account information
 * @throws {Error} If validation fails
 */
export const verifyBankAccount = async (bankCode, accountNumber) => {
  try {
    ensurePaystackConfigured();
    const response = await paystackClient.get(
      `/bank/resolve?account_number=${accountNumber}&bank_code=${bankCode}`,
    );
    
    if (!response.data.status) {
      throw new Error('Account could not be verified');
    }
    
    return {
      success: true,
      accountNumber: response.data.data.account_number,
      accountName: response.data.data.account_name,
      bankCode,
    };
  } catch (error) {
    console.error('Bank verification error:', error.response?.data || error.message);
    throw new Error(
      `Failed to verify bank account: ${
        error.response?.data?.message || error.message
      }`,
    );
  }
};

/**
 * Get list of supported banks
 * @returns {Array} List of banks
 * @throws {Error} If Paystack API fails
 */
export const getBankList = async () => {
  try {
    ensurePaystackConfigured();
    const response = await paystackClient.get('/bank?country=NG');
    
    if (!response.data.status) {
      throw new Error('Failed to get bank list');
    }
    
    return {
      success: true,
      banks: response.data.data.map((bank) => ({
        id: bank.id,
        name: bank.name,
        code: bank.code,
      })),
    };
  } catch (error) {
    console.error('Bank list error:', error.response?.data || error.message);
    throw new Error(
      `Failed to get bank list: ${error.response?.data?.message || error.message}`,
    );
  }
};

/**
 * Check account balance on Paystack
 * @returns {Object} Balance information
 * @throws {Error} If Paystack API fails
 */
export const getBalance = async () => {
  try {
    ensurePaystackConfigured();
    const response = await paystackClient.get('/balance');
    
    if (!response.data.status) {
      throw new Error('Failed to get balance');
    }
    
    return {
      success: true,
      balance: response.data.data[0]?.balance / 100 || 0,
      currency: 'NGN',
    };
  } catch (error) {
    console.error('Balance check error:', error.response?.data || error.message);
    throw new Error(
      `Failed to get balance: ${error.response?.data?.message || error.message}`,
    );
  }
};

/**
 * Mock payment verification for testing
 * @param {string} reference - Payment reference
 * @returns {Object} Mock payment data
 */
export const mockVerifyPayment = async (reference) => {
  return {
    success: true,
    status: 'success',
    amount: 50000,
    reference,
    email: 'test@example.com',
    authorizationCode: 'MOCK_AUTH_CODE',
    paidAt: new Date(),
    metadata: { booking_id: 'test' },
    channel: 'card',
    id: Math.floor(Math.random() * 1000000),
  };
};

/**
 * Mock transfer initiation for testing
 * @param {Object} params - Transfer parameters
 * @returns {Object} Mock transfer data
 */
export const mockInitiateTransfer = async (params) => {
  return {
    success: true,
    transferCode: 'TRF_MOCK_' + Date.now(),
    reference: params.reference,
    status: 'pending',
    id: Math.floor(Math.random() * 1000000),
  };
};

export default {
  initializePayment,
  verifyPayment,
  createTransferRecipient,
  initiateTransfer,
  getTransferStatus,
  verifyBankAccount,
  getBankList,
  getBalance,
  mockVerifyPayment,
  mockInitiateTransfer,
};
