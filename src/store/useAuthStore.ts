import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { setSimulateErrors } from '@/repositories/recipeRepository';
import { zustandMMKVStorage } from '@/store/storage';
import type { AsyncStatus, PublicUser, User } from '@/types';
import { hashPassword, verifyPassword } from '@/utils/crypto';

export interface AuthState {
  users: User[];
  currentUser: PublicUser | null;
  status: AsyncStatus;
  error: string | null;
  simulateErrors: boolean;
  hasHydrated: boolean;
}

export interface AuthActions {
  register: (name: string, email: string, password: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
  toggleSimulateErrors: (enabled: boolean) => void;
  deleteAccount: () => string | null;
  setHasHydrated: (hydrated: boolean) => void;
}

export type AuthStore = AuthState & AuthActions;

function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function smallAsyncDelay(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 250));
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      users: [],
      currentUser: null,
      status: 'idle',
      error: null,
      simulateErrors: false,
      hasHydrated: false,

      register: async (name, email, password) => {
        set({ status: 'loading', error: null });
        await smallAsyncDelay();

        const normalizedEmail = email.trim().toLowerCase();
        const existing = get().users.find(
          (u) => u.email.toLowerCase() === normalizedEmail,
        );
        if (existing) {
          set({
            status: 'error',
            error: 'Cette adresse email est déjà utilisée.',
          });
          return false;
        }

        const newUser: User = {
          id: `u-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          name: name.trim(),
          email: normalizedEmail,
          passwordHash: hashPassword(password),
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          users: [...state.users, newUser],
          currentUser: toPublicUser(newUser),
          status: 'success',
          error: null,
        }));
        return true;
      },

      login: async (email, password) => {
        set({ status: 'loading', error: null });
        await smallAsyncDelay();

        const normalizedEmail = email.trim().toLowerCase();
        const user = get().users.find(
          (u) => u.email.toLowerCase() === normalizedEmail,
        );

        if (!user || !verifyPassword(password, user.passwordHash)) {
          set({
            status: 'error',
            error: 'Identifiants incorrects.',
          });
          return false;
        }

        set({
          currentUser: toPublicUser(user),
          status: 'success',
          error: null,
        });
        return true;
      },

      logout: () => {
        set({
          currentUser: null,
          status: 'idle',
          error: null,
        });
      },

      clearError: () => {
        set({ error: null, status: 'idle' });
      },

      toggleSimulateErrors: (enabled) => {
        setSimulateErrors(enabled);
        set({ simulateErrors: enabled });
      },

      deleteAccount: () => {
        const activeUser = get().currentUser;
        if (!activeUser) {
          return null;
        }
        const deletedId = activeUser.id;
        set((state) => ({
          users: state.users.filter((u) => u.id !== deletedId),
          currentUser: null,
          status: 'idle',
          error: null,
        }));
        return deletedId;
      },

      setHasHydrated: (hydrated) => {
        set({ hasHydrated: hydrated });
      },
    }),
    {
      name: 'cooknote-auth-store',
      storage: zustandMMKVStorage,
      partialize: (state) => ({
        users: state.users,
        currentUser: state.currentUser,
        simulateErrors: state.simulateErrors,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          setSimulateErrors(state.simulateErrors);
          state.setHasHydrated(true);
        }
      },
    },
  ),
);
