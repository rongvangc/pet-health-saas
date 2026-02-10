/**
 * Custom hook for authentication
 */

import { useEffect } from 'react';
import { useAuthStore } from '../store';

export const useAuth = () => {
  const {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    signup,
    logout,
    loadUser,
    clearError,
  } = useAuthStore();

  // Auto-load user on mount if not loaded
  useEffect(() => {
    if (!user && !isLoading) {
      loadUser();
    }
  }, []);

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    signup,
    logout,
    refresh: loadUser,
    clearError,
  };
};

export default useAuth;
