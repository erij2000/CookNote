import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import {
  selectUserFavoriteIds,
  useFavoritesStore,
} from '@/store/useFavoritesStore';
import {
  selectJournalAverageRating,
  selectUserJournalEntries,
  useJournalStore,
} from '@/store/useJournalStore';
import {
  selectUserCustomRecipes,
  useRecipesStore,
} from '@/store/useRecipesStore';
import {
  type ShoppingProgress,
  selectUserShoppingItems,
  useShoppingStore,
} from '@/store/useShoppingStore';

export interface UserStats {
  favoritesCount: number;
  customRecipesCount: number;
  journalCount: number;
  averageRating: number;
  shoppingProgress: ShoppingProgress;
}

export function useUserStats(userId: string): UserStats {
  const favoriteIds = useFavoritesStore(
    useShallow((state) => selectUserFavoriteIds(state, userId)),
  );
  const customRecipes = useRecipesStore(
    useShallow((state) => selectUserCustomRecipes(state, userId)),
  );
  const journalEntries = useJournalStore(
    useShallow((state) => selectUserJournalEntries(state, userId)),
  );
  const averageRating = useJournalStore((state) =>
    selectJournalAverageRating(state, userId),
  );
  const shoppingItems = useShoppingStore(
    useShallow((state) => selectUserShoppingItems(state, userId)),
  );

  return useMemo(
    () => ({
      favoritesCount: favoriteIds.length,
      customRecipesCount: customRecipes.length,
      journalCount: journalEntries.length,
      averageRating,
      shoppingProgress: {
        boughtCount: shoppingItems.reduce(
          (acc, item) => (item.checked ? acc + 1 : acc),
          0,
        ),
        totalCount: shoppingItems.length,
      },
    }),
    [
      favoriteIds.length,
      customRecipes.length,
      journalEntries.length,
      averageRating,
      shoppingItems,
    ],
  );
}
