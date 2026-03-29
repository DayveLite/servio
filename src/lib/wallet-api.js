/**
 * Wallet API Client
 * Handles all wallet-related API calls
 */

import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

const walletAPI = axios.create({
  baseURL: `${API_BASE_URL}/wallets`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
walletAPI.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Get wallet summary
 */
export const getWalletSummary = async () => {
  try {
    const response = await walletAPI.get('/summary');
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Get wallet transactions
 */
export const getWalletTransactions = async (page = 1, limit = 20, type = '') => {
  try {
    const response = await walletAPI.get('/transactions', {
      params: { page, limit, type },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Get earnings summary
 */
export const getEarningsSummary = async () => {
  try {
    const response = await walletAPI.get('/earnings/summary');
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Get earnings history with charts data
 */
export const getEarningsHistory = async (period = '30days') => {
  try {
    const response = await walletAPI.get('/earnings/history', {
      params: { period },
    });
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Calculate projected earnings
 */
export const calculateEarnings = async (bookingAmount) => {
  try {
    const response = await walletAPI.post('/earnings/calculate', {
      amount: bookingAmount,
    });
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export default walletAPI;
