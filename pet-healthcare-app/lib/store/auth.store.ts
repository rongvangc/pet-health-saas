/**
 * Authentication Store
 * Manages auth state using Zustand
 */

import { create } from 'zustand';
import { authAPI } from '../api';
import { clearTokens, setTokens } from '../api/client';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setUser: (user: User | null) => void;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  setUser: (user) => {
    set({ 
      user, 
      isAuthenticated: user !== null,
      error: null,
    });
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await authAPI.login({ email, password });
      const { user, tokens } = response.data;
      
      // Store tokens securely
      await setTokens(tokens.accessToken, tokens.refreshToken);
      
      set({ 
        user, 
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      set({ 
        error: error.message || 'Login failed',
        isLoading: false,
      });
      throw error;
    }
  },

  signup: async (data) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await authAPI.signup(data);
      const { user, tokens } = response.data;
      
      // Store tokens securely
      await setTokens(tokens.accessToken, tokens.refreshToken);
      
      set({ 
        user, 
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      set({ 
        error: error.message || 'Signup failed',
        isLoading: false,
      });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      // Clear local state regardless of API result
      await clearTokens();
      set({ 
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    }
  },

  loadUser: async () => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await authAPI.getCurrentUser();
      const user = response.data;
      
      set({ 
        user, 
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      // If loading user fails, clear auth state
      await clearTokens();
      set({ 
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null, // Don't show error for auto-load failure
      });
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));

export default useAuthStore;
