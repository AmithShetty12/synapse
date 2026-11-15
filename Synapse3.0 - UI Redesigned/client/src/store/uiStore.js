import { create } from 'zustand';

const THEME_KEY = 'synapse-theme';

function getInitialTheme() {
  if (typeof window === 'undefined') return 'dark';
  const stored = window.localStorage.getItem(THEME_KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function applyTheme(theme) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

const initialTheme = getInitialTheme();
applyTheme(initialTheme);

export const useUIStore = create((set, get) => ({
  theme: initialTheme,
  sidebarOpen: false,
  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    window.localStorage.setItem(THEME_KEY, next);
    set({ theme: next });
  },
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
}));
