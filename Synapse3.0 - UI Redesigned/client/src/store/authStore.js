import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: null,
  status: 'loading', // 'loading' | 'authenticated' | 'guest'
  setUser: (user) => set({ user, status: user ? 'authenticated' : 'guest' }),
  clearUser: () => set({ user: null, status: 'guest' }),
}));
