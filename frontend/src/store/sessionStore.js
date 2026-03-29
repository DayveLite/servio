import { create } from 'zustand';

export const useSessionStore = create((set) => ({
  session: null,
  isLoading: false,
  
  setSession: (session) => set({ session }),
  setLoading: (loading) => set({ isLoading: loading }),
  clearSession: () => set({ session: null }),
}));
