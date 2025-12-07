import { useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';

export const useAuth = () => {
  const {
    firebaseUser,
    user,
    isLoading,
    isInitialized,
    error,
    initialize,
    signIn,
    signUp,
    signOut,
    refreshUser,
    clearError,
  } = useAuthStore();

  useEffect(() => {
    if (!isInitialized) {
      initialize();
    }
  }, [initialize, isInitialized]);

  return {
    firebaseUser,
    user,
    isLoading,
    isInitialized,
    isAuthenticated: !!firebaseUser,
    error,
    signIn,
    signUp,
    signOut,
    refreshUser,
    clearError,
  };
};

export const useRequireAuth = (redirectTo = '/login') => {
  const { isAuthenticated, isInitialized, isLoading } = useAuth();

  return {
    isAuthenticated,
    isInitialized,
    isLoading,
    shouldRedirect: isInitialized && !isLoading && !isAuthenticated,
    redirectTo,
  };
};

export const useRole = () => {
  const { user } = useAuth();

  return {
    role: user?.role,
    isSuperAdmin: user?.role === 'super_admin',
    isTeacher: user?.role === 'teacher',
    isStudent: user?.role === 'student',
    isApprovedTeacher: user?.role === 'teacher' && user?.approved === true,
  };
};
