import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { zustandMMKVStorage } from '@/store/storage';

export interface FavoritesState {
  favoritesByUser: Record<string, string[]>;
}

export interface FavoritesActions {
  toggleFavorite: (userId: string, recipeId: string) => void;
  clearUserFavorites: (userId: string) => void;
}

export type FavoritesStore = FavoritesState & FavoritesActions;

const EMPTY_IDS: string[] = [];

export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    (set) => ({
      favoritesByUser: {},

      toggleFavorite: (userId, recipeId) => {
        set((state) => {
          const current = state.favoritesByUser[userId] ?? EMPTY_IDS;
          const exists = current.includes(recipeId);
          const next = exists
            ? current.filter((id) => id !== recipeId)
            : [...current, recipeId];
          return {
            favoritesByUser: {
              ...state.favoritesByUser,
              [userId]: next,
            },
          };
        });
      },

      clearUserFavorites: (userId) => {
        set((state) => {
          const next = { ...state.favoritesByUser };
          delete next[userId];
          return { favoritesByUser: next };
        });
      },
    }),
    {
      name: 'cooknote-favorites-store',
      storage: zustandMMKVStorage,
    },
  ),
);

export function selectUserFavoriteIds(
  state: FavoritesStore,
  userId: string,
): string[] {
  return state.favoritesByUser[userId] ?? EMPTY_IDS;
}
