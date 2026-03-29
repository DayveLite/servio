/**
 * Wallet Store (Zustand)
 * Global state management for wallet and earnings
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import * as walletAPI from '../lib/wallet-api';

export const useWalletStore = create(
  devtools(
    (set, get) => ({
      // State
      wallet: null,
      transactions: [],
      earnings: null,
      earningsHistory: [],
      isLoading: false,
      error: null,
      pagination: { page: 1, limit: 20, total: 0 },

      // Actions
      fetchWalletSummary: async () => {
        set({ isLoading: true, error: null });
        try {
          const wallet = await walletAPI.getWalletSummary();
          set({ wallet, isLoading: false });
          return wallet;
        } catch (error) {
          set({ error: error.message || 'Failed to fetch wallet', isLoading: false });
          throw error;
        }
      },

      fetchTransactions: async (page = 1, limit = 20, type = '') => {
        set({ isLoading: true, error: null });
        try {
          const response = await walletAPI.getWalletTransactions(page, limit, type);
          set({
            transactions: response.data,
            pagination: response.pagination,
            isLoading: false,
          });
          return response;
        } catch (error) {
          set({ error: error.message || 'Failed to fetch transactions', isLoading: false });
          throw error;
        }
      },

      fetchEarningsSummary: async () => {
        set({ isLoading: true, error: null });
        try {
          const earnings = await walletAPI.getEarningsSummary();
          set({ earnings, isLoading: false });
          return earnings;
        } catch (error) {
          set({ error: error.message || 'Failed to fetch earnings', isLoading: false });
          throw error;
        }
      },

      fetchEarningsHistory: async (period = '30days') => {
        set({ isLoading: true, error: null });
        try {
          const history = await walletAPI.getEarningsHistory(period);
          set({ earningsHistory: history, isLoading: false });
          return history;
        } catch (error) {
          set({ error: error.message || 'Failed to fetch earnings history', isLoading: false });
          throw error;
        }
      },

      calculateEarnings: async (bookingAmount) => {
        set({ isLoading: true, error: null });
        try {
          const breakdown = await walletAPI.calculateEarnings(bookingAmount);
          return breakdown;
        } catch (error) {
          set({ error: error.message || 'Failed to calculate earnings', isLoading: false });
          throw error;
        }
      },

      refreshBalance: async () => {
        return get().fetchWalletSummary();
      },

      clearError: () => {
        set({ error: null });
      },

      setIsLoading: (isLoading) => {
        set({ isLoading });
      },
    }),
    { name: 'wallet-store' }
  )
);
