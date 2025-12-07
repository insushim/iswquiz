import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User as FirebaseUser } from 'firebase/auth';
import type { User } from '@/types';
import {
  signIn as firebaseSignIn,
  signOut as firebaseSignOut,
  registerUser,
  getUserData,
  onAuthChange,
} from '@/services/firebase/auth';

interface AuthState {
  firebaseUser: FirebaseUser | null;
  user: User | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;

  // Actions
  initialize: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string, role?: 'teacher' | 'student') => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      firebaseUser: null,
      user: null,
      isLoading: true,
      isInitialized: false,
      error: null,

      initialize: () => {
        onAuthChange(async (firebaseUser) => {
          if (firebaseUser) {
            try {
              const userData = await getUserData(firebaseUser.uid);
              set({
                firebaseUser,
                user: userData,
                isLoading: false,
                isInitialized: true,
              });
            } catch (error) {
              console.error('Failed to fetch user data:', error);
              set({
                firebaseUser,
                user: null,
                isLoading: false,
                isInitialized: true,
              });
            }
          } else {
            set({
              firebaseUser: null,
              user: null,
              isLoading: false,
              isInitialized: true,
            });
          }
        });
      },

      signIn: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const firebaseUser = await firebaseSignIn(email, password);
          const userData = await getUserData(firebaseUser.uid);
          set({ firebaseUser, user: userData, isLoading: false });
        } catch (error) {
          const message = error instanceof Error ? error.message : '로그인에 실패했습니다.';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      signUp: async (email: string, password: string, displayName: string, role = 'student') => {
        set({ isLoading: true, error: null });
        try {
          const firebaseUser = await registerUser(email, password, displayName, role);
          const userData = await getUserData(firebaseUser.uid);
          set({ firebaseUser, user: userData, isLoading: false });
        } catch (error: any) {
          console.error('SignUp error:', error);
          let message = '회원가입에 실패했습니다.';
          if (error?.code === 'auth/email-already-in-use') {
            message = '이미 사용 중인 이메일입니다.';
          } else if (error?.code === 'auth/weak-password') {
            message = '비밀번호가 너무 약합니다. 6자 이상 입력해주세요.';
          } else if (error?.code === 'auth/invalid-email') {
            message = '유효하지 않은 이메일 형식입니다.';
          } else if (error?.code === 'auth/operation-not-allowed') {
            message = '이메일/비밀번호 인증이 비활성화되어 있습니다. Firebase Console에서 활성화해주세요.';
          } else if (error instanceof Error) {
            message = error.message;
          }
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      signOut: async () => {
        set({ isLoading: true, error: null });
        try {
          await firebaseSignOut();
          set({ firebaseUser: null, user: null, isLoading: false });
        } catch (error) {
          const message = error instanceof Error ? error.message : '로그아웃에 실패했습니다.';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      refreshUser: async () => {
        const { firebaseUser } = get();
        if (firebaseUser) {
          const userData = await getUserData(firebaseUser.uid);
          set({ user: userData });
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: () => ({}), // Don't persist auth state
    }
  )
);
