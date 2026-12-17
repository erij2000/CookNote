import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { recipeRepository } from '@/repositories/recipeRepository';
import { zustandMMKVStorage } from '@/store/storage';
import type { AsyncStatus, Category, Recipe, RecipeFormInput } from '@/types';
import { isRecipe } from '@/utils/guards';

export interface RecipesState {
  catalog: Recipe[];
  categoryRecipes: Recipe[];
  categoryStatus: AsyncStatus;
  categoryError: string | null;
  customRecipesByUser: Record<string, Recipe[]>;
  dailyRecipe: Recipe | null;
  status: AsyncStatus;
  dailyStatus: AsyncStatus;
  error: string | null;
  dailyError: string | null;
}

export interface RecipesActions {
  loadCatalog: () => Promise<void>;
  loadCategoryRecipes: (category: Category) => Promise<void>;
  loadDailyRecipe: () => Promise<void>;
  getRecipeById: (userId: string, recipeId: string) => Promise<Recipe>;
  createRecipe: (userId: string, input: RecipeFormInput) => Recipe;
  updateRecipe: (
    userId: string,
    recipeId: string,
    input: RecipeFormInput,
  ) => Recipe | null;
  deleteRecipe: (userId: string, recipeId: string) => void;
  exportUserRecipesJson: (userId: string) => string;
  importUserRecipesJson: (
    userId: string,
    rawJson: string,
  ) => { imported: number; rejected: number };
  clearUserRecipes: (userId: string) => void;
}

export type RecipesStore = RecipesState & RecipesActions;

const EMPTY_RECIPES: Recipe[] = [];

export const useRecipesStore = create<RecipesStore>()(
  persist(
    (set, get) => ({
      catalog: [],
      categoryRecipes: [],
      categoryStatus: 'idle',
      categoryError: null,
      customRecipesByUser: {},
      dailyRecipe: null,
      status: 'idle',
      dailyStatus: 'idle',
      error: null,
      dailyError: null,

      loadCatalog: async () => {
        set({ status: 'loading', error: null });
        try {
          const recipes = await recipeRepository.getAll();
          set({ catalog: recipes, status: 'success', error: null });
        } catch (err) {
          const message =
            err instanceof Error
              ? err.message
              : 'Impossible de charger les recettes.';
          set({ status: 'error', error: message });
        }
      },

      loadCategoryRecipes: async (category) => {
        set({ categoryStatus: 'loading', categoryError: null });
        try {
          const recipes = await recipeRepository.getByCategory(category);
          set({
            categoryRecipes: recipes,
            categoryStatus: 'success',
            categoryError: null,
          });
        } catch (err) {
          const message =
            err instanceof Error
              ? err.message
              : 'Impossible de charger cette catégorie.';
          set({ categoryStatus: 'error', categoryError: message });
        }
      },

      loadDailyRecipe: async () => {
        set({ dailyStatus: 'loading', dailyError: null });
        try {
          const recipe = await recipeRepository.getRandom();
          set({ dailyRecipe: recipe, dailyStatus: 'success', dailyError: null });
        } catch (err) {
          const message =
            err instanceof Error
              ? err.message
              : 'Impossible de charger la recette du jour.';
          set({ dailyStatus: 'error', dailyError: message });
        }
      },

      getRecipeById: async (userId, recipeId) => {
        const userRecipes = get().customRecipesByUser[userId] ?? EMPTY_RECIPES;
        const customMatch = userRecipes.find((r) => r.id === recipeId);
        if (customMatch) {
          return customMatch;
        }
        return recipeRepository.getById(recipeId);
      },

      createRecipe: (userId, input) => {
        const newRecipe: Recipe = {
          ...input,
          id: `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          authorId: userId,
        };
        set((state) => {
          const existing = state.customRecipesByUser[userId] ?? EMPTY_RECIPES;
          return {
            customRecipesByUser: {
              ...state.customRecipesByUser,
              [userId]: [newRecipe, ...existing],
            },
          };
        });
        return newRecipe;
      },

      updateRecipe: (userId, recipeId, input) => {
        let updated: Recipe | null = null;
        set((state) => {
          const existing = state.customRecipesByUser[userId] ?? EMPTY_RECIPES;
          const next = existing.map((r) => {
            if (r.id === recipeId) {
              updated = { ...input, id: recipeId, authorId: userId };
              return updated;
            }
            return r;
          });
          return {
            customRecipesByUser: {
              ...state.customRecipesByUser,
              [userId]: next,
            },
          };
        });
        return updated;
      },

      deleteRecipe: (userId, recipeId) => {
        set((state) => {
          const existing = state.customRecipesByUser[userId] ?? EMPTY_RECIPES;
          return {
            customRecipesByUser: {
              ...state.customRecipesByUser,
              [userId]: existing.filter((r) => r.id !== recipeId),
            },
          };
        });
      },

      exportUserRecipesJson: (userId) => {
        const recipes = get().customRecipesByUser[userId] ?? EMPTY_RECIPES;
        return JSON.stringify(recipes, null, 2);
      },

      importUserRecipesJson: (userId, rawJson) => {
        let parsed: unknown;
        try {
          parsed = JSON.parse(rawJson);
        } catch {
          return { imported: 0, rejected: 1 };
        }

        const list = Array.isArray(parsed) ? parsed : [parsed];
        const valid: Recipe[] = [];
        let rejected = 0;

        for (const item of list) {
          if (isRecipe(item)) {
            valid.push({
              ...item,
              id: `import-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
              authorId: userId,
            });
          } else {
            rejected += 1;
          }
        }

        if (valid.length > 0) {
          set((state) => {
            const existing = state.customRecipesByUser[userId] ?? EMPTY_RECIPES;
            return {
              customRecipesByUser: {
                ...state.customRecipesByUser,
                [userId]: [...valid, ...existing],
              },
            };
          });
        }

        return { imported: valid.length, rejected };
      },

      clearUserRecipes: (userId) => {
        set((state) => {
          const next = { ...state.customRecipesByUser };
          delete next[userId];
          return { customRecipesByUser: next };
        });
      },
    }),
    {
      name: 'cooknote-recipes-store',
      storage: zustandMMKVStorage,
      partialize: (state) => ({
        customRecipesByUser: state.customRecipesByUser,
      }),
    },
  ),
);

export function selectUserCustomRecipes(
  state: RecipesStore,
  userId: string,
): Recipe[] {
  return state.customRecipesByUser[userId] ?? EMPTY_RECIPES;
}
