/**
 * Payment Store (Zustand)
 * Global state management for payment flows
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import * as paymentAPI from '../lib/payment-api';

export const usePaymentStore = create(
  devtools(
    (set, get) => ({
      // State
      payments: [],
      currentPayment: null,
      isLoading: false,
      error: null,
      paymentHistory: [],
      pagination: { page: 1, limit: 20, total: 0 },

      // Actions
      initializePayment: async (bookingId, amount, metadata = {}) => {
        set({ isLoading: true, error: null });
        try {
          const payment = await paymentAPI.initializePayment(bookingId, amount, metadata);
          set({ currentPayment: payment, isLoading: false });
          return payment;
        } catch (error) {
          set({ error: error.message || 'Failed to initialize payment', isLoading: false });
          throw error;
        }
      },

      verifyPayment: async (reference) => {
        set({ isLoading: true, error: null });
        try {
          const payment = await paymentAPI.verifyPayment(reference);
          set({ currentPayment: payment, isLoading: false });
          return payment;
        } catch (error) {
          set({ error: error.message || 'Failed to verify payment', isLoading: false });
          throw error;
        }
      },

      getPaymentById: async (paymentId) => {
        set({ isLoading: true, error: null });
        try {
          const payment = await paymentAPI.getPaymentById(paymentId);
          set({ currentPayment: payment, isLoading: false });
          return payment;
        } catch (error) {
          set({ error: error.message || 'Failed to fetch payment', isLoading: false });
          throw error;
        }
      },

      fetchPaymentHistory: async (page = 1, limit = 20) => {
        set({ isLoading: true, error: null });
        try {
          const response = await paymentAPI.getPaymentHistory(page, limit);
          set({
            paymentHistory: response.data,
            pagination: response.pagination,
            isLoading: false,
          });
          return response;
        } catch (error) {
          set({ error: error.message || 'Failed to fetch payment history', isLoading: false });
          throw error;
        }
      },

      getAllPayments: async (page = 1, limit = 20, status = '') => {
        set({ isLoading: true, error: null });
        try {
          const response = await paymentAPI.getAllPayments(page, limit, status);
          set({
            payments: response.data,
            pagination: response.pagination,
            isLoading: false,
          });
          return response;
        } catch (error) {
          set({ error: error.message || 'Failed to fetch payments', isLoading: false });
          throw error;
        }
      },

      clearCurrentPayment: () => {
        set({ currentPayment: null });
      },

      clearError: () => {
        set({ error: null });
      },

      setIsLoading: (isLoading) => {
        set({ isLoading });
      },
    }),
    { name: 'payment-store' }
  )
);
