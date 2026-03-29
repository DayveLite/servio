/**
 * Payment API Client
 * Handles all payment-related API calls
 */

import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

const paymentAPI = axios.create({
  baseURL: `${API_BASE_URL}/payments`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
paymentAPI.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Initialize payment for a booking
 */
export const initializePayment = async (bookingId, amount, metadata = {}) => {
  try {
    const response = await paymentAPI.post('/initialize', {
      bookingId,
      amount,
      metadata,
    });
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Verify payment status
 */
export const verifyPayment = async (reference) => {
  try {
    const response = await paymentAPI.get(`/verify/${reference}`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Get payment by ID
 */
export const getPaymentById = async (paymentId) => {
  try {
    const response = await paymentAPI.get(`/${paymentId}`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Get payment history for user
 */
export const getPaymentHistory = async (page = 1, limit = 20) => {
  try {
    const response = await paymentAPI.get('/history', {
      params: { page, limit },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Get all payments (admin only)
 */
export const getAllPayments = async (page = 1, limit = 20, status = '') => {
  try {
    const response = await paymentAPI.get('/', {
      params: { page, limit, status },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Handle webhook callback (frontend notifies backend of Paystack completion)
 */
export const confirmPaymentCallback = async (reference, status) => {
  try {
    const response = await paymentAPI.post('/callback', {
      reference,
      status,
    });
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export default paymentAPI;
