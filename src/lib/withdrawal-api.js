/**
 * Withdrawal API Client
 * Handles all withdrawal-related API calls
 */

import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

const withdrawalAPI = axios.create({
  baseURL: `${API_BASE_URL}/withdrawals`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
withdrawalAPI.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Request a withdrawal
 */
export const requestWithdrawal = async (amount, bankAccountId) => {
  try {
    const response = await withdrawalAPI.post('/request', {
      amount,
      bankAccountId,
    });
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Get withdrawal history
 */
export const getWithdrawalHistory = async (page = 1, limit = 20) => {
  try {
    const response = await withdrawalAPI.get('/history', {
      params: { page, limit },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Get withdrawal details
 */
export const getWithdrawalDetails = async (withdrawalId) => {
  try {
    const response = await withdrawalAPI.get(`/${withdrawalId}`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Add bank account
 */
export const addBankAccount = async (bankData) => {
  try {
    const response = await withdrawalAPI.post('/bank-accounts', bankData);
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Update bank account
 */
export const updateBankAccount = async (bankAccountId, bankData) => {
  try {
    const response = await withdrawalAPI.put(`/bank-accounts/${bankAccountId}`, bankData);
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Delete bank account
 */
export const deleteBankAccount = async (bankAccountId) => {
  try {
    const response = await withdrawalAPI.delete(`/bank-accounts/${bankAccountId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Get user's bank accounts
 */
export const getBankAccounts = async () => {
  try {
    const response = await withdrawalAPI.get('/bank-accounts/list');
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Get available banks list
 */
export const getBankList = async () => {
  try {
    const response = await withdrawalAPI.get('/bank-list');
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Admin: Get all withdrawals
 */
export const getAllWithdrawals = async (page = 1, limit = 20, status = '') => {
  try {
    const response = await withdrawalAPI.get('/admin/all', {
      params: { page, limit, status },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Admin: Process withdrawal
 */
export const processWithdrawal = async (withdrawalId, action = 'approve') => {
  try {
    const response = await withdrawalAPI.post(`/admin/process/${withdrawalId}`, {
      action,
    });
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export default withdrawalAPI;
