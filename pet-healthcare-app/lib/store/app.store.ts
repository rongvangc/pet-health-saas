/**
 * App Store
 * Global app state and UI state management
 */

import { create } from 'zustand';

interface AppState {
  // UI State
  isOnline: boolean;
  theme: 'light' | 'dark' | 'auto';
  
  // Navigation
  isNavigationReady: boolean;
  
  // Loading states
  globalLoading: boolean;
  
  // Actions
  setOnlineStatus: (isOnline: boolean) => void;
  setTheme: (theme: 'light' | 'dark' | 'auto') => void;
  setNavigationReady: (ready: boolean) => void;
  setGlobalLoading: (loading: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Initial state
  isOnline: true,
  theme: 'auto',
  isNavigationReady: false,
  globalLoading: false,

  // Actions
  setOnlineStatus: (isOnline) => set({ isOnline }),
  
  setTheme: (theme) => set({ theme }),
  
  setNavigationReady: (ready) => set({ isNavigationReady: ready }),
  
  setGlobalLoading: (loading) => set({ globalLoading: loading }),
}));

export default useAppStore;
