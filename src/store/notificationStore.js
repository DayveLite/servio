/**
 * Notification Store (Zustand)
 * Global state management for notifications and toasts
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export const useNotificationStore = create(
  devtools(
    (set, get) => ({
      // State
      notifications: [],
      toasts: [],

      // Toast Actions
      addToast: (message, type = 'info', duration = 3000) => {
        const id = Date.now();
        const toast = {
          id,
          message,
          type, // 'success', 'error', 'warning', 'info'
          duration,
          timestamp: new Date(),
        };

        set((state) => ({
          toasts: [...state.toasts, toast],
        }));

        if (duration > 0) {
          setTimeout(() => {
            get().removeToast(id);
          }, duration);
        }

        return id;
      },

      removeToast: (id) => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      },

      clearToasts: () => {
        set({ toasts: [] });
      },

      // Success toast
      success: (message, duration = 3000) => {
        return get().addToast(message, 'success', duration);
      },

      // Error toast
      error: (message, duration = 5000) => {
        return get().addToast(message, 'error', duration);
      },

      // Warning toast
      warning: (message, duration = 4000) => {
        return get().addToast(message, 'warning', duration);
      },

      // Info toast
      info: (message, duration = 3000) => {
        return get().addToast(message, 'info', duration);
      },

      // Notification Actions (for payment/wallet events)
      addNotification: (payload) => {
        const id = Date.now();
        const notification = {
          id,
          title: payload.title,
          message: payload.message,
          type: payload.type || 'info', // 'payment', 'wallet', 'withdrawal', 'dispute'
          action: payload.action,
          read: false,
          timestamp: new Date(),
        };

        set((state) => ({
          notifications: [notification, ...state.notifications],
        }));

        // Also show as toast
        get().addToast(payload.message, 'info', 4000);

        return id;
      },

      removeNotification: (id) => {
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        }));
      },

      markNotificationAsRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        }));
      },

      markAllAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        }));
      },

      clearNotifications: () => {
        set({ notifications: [] });
      },

      getUnreadCount: () => {
        return get().notifications.filter((n) => !n.read).length;
      },
    }),
    { name: 'notification-store' }
  )
);
