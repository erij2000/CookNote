import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { zustandMMKVStorage } from '@/store/storage';
import type { Recipe, ShoppingItem } from '@/types';
import { scaleQuantity } from '@/utils/scaleQuantity';
import { mergeIdenticalShoppingItems } from '@/utils/shoppingMerge';

export interface ShoppingState {
  itemsByUser: Record<string, ShoppingItem[]>;
}

export interface ShoppingActions {
  addIngredientsFromRecipe: (
    userId: string,
    recipe: Recipe,
    servings: number,
  ) => void;
  toggleItem: (userId: string, itemId: string) => void;
  removeChecked: (userId: string) => void;
  clearAll: (userId: string) => void;
  mergeDuplicates: (userId: string) => number;
  clearUserShopping: (userId: string) => void;
}

export type ShoppingStore = ShoppingState & ShoppingActions;

const EMPTY_ITEMS: ShoppingItem[] = [];

export const useShoppingStore = create<ShoppingStore>()(
  persist(
    (set, get) => ({
      itemsByUser: {},

      addIngredientsFromRecipe: (userId, recipe, servings) => {
        const timestamp = Date.now();
        const newItems: ShoppingItem[] = recipe.ingredients.map(
          (ingredient, index) => ({
            id: `shop-${timestamp}-${index}-${Math.floor(Math.random() * 1000)}`,
            userId,
            recipeId: recipe.id,
            recipeTitle: recipe.title,
            name: ingredient.name,
            quantity: scaleQuantity(
              ingredient.quantity,
              recipe.servings,
              servings,
            ),
            unit: ingredient.unit,
            checked: false,
          }),
        );

        set((state) => {
          const existing = state.itemsByUser[userId] ?? EMPTY_ITEMS;
          return {
            itemsByUser: {
              ...state.itemsByUser,
              [userId]: [...existing, ...newItems],
            },
          };
        });
      },

      toggleItem: (userId, itemId) => {
        set((state) => {
          const existing = state.itemsByUser[userId] ?? EMPTY_ITEMS;
          return {
            itemsByUser: {
              ...state.itemsByUser,
              [userId]: existing.map((item) =>
                item.id === itemId ? { ...item, checked: !item.checked } : item,
              ),
            },
          };
        });
      },

      removeChecked: (userId) => {
        set((state) => {
          const existing = state.itemsByUser[userId] ?? EMPTY_ITEMS;
          return {
            itemsByUser: {
              ...state.itemsByUser,
              [userId]: existing.filter((item) => !item.checked),
            },
          };
        });
      },

      clearAll: (userId) => {
        set((state) => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: [],
          },
        }));
      },

      mergeDuplicates: (userId) => {
        const existing = get().itemsByUser[userId] ?? EMPTY_ITEMS;
        const merged = mergeIdenticalShoppingItems(existing);
        const reducedCount = existing.length - merged.length;
        set((state) => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: merged,
          },
        }));
        return reducedCount;
      },

      clearUserShopping: (userId) => {
        set((state) => {
          const next = { ...state.itemsByUser };
          delete next[userId];
          return { itemsByUser: next };
        });
      },
    }),
    {
      name: 'cooknote-shopping-store',
      storage: zustandMMKVStorage,
    },
  ),
);

export function selectUserShoppingItems(
  state: ShoppingStore,
  userId: string,
): ShoppingItem[] {
  return state.itemsByUser[userId] ?? EMPTY_ITEMS;
}

export interface ShoppingProgress {
  boughtCount: number;
  totalCount: number;
}

export function selectShoppingProgress(
  state: ShoppingStore,
  userId: string,
): ShoppingProgress {
  const items = state.itemsByUser[userId] ?? EMPTY_ITEMS;
  const boughtCount = items.reduce(
    (acc, item) => (item.checked ? acc + 1 : acc),
    0,
  );
  return {
    boughtCount,
    totalCount: items.length,
  };
}
