import rawRecipes from '../../assets/data/recipes.json';
import type { Category, Recipe } from '@/types';
import { validateRecipeArray } from '@/utils/guards';

export class RecipeNotFoundError extends Error {
  public readonly recipeId: string;

  constructor(recipeId: string) {
    super(`Recette introuvable pour l'identifiant "${recipeId}".`);
    this.name = 'RecipeNotFoundError';
    this.recipeId = recipeId;
  }
}

export class SimulatedRepositoryError extends Error {
  constructor() {
    super('Erreur simulée : impossible de charger les données locales.');
    this.name = 'SimulatedRepositoryError';
  }
}

const VALIDATED_CATALOG: ReadonlyArray<Recipe> = validateRecipeArray(
  rawRecipes as unknown,
);

let simulateErrorsEnabled = false;
let requestCounter = 0;

export function setSimulateErrors(enabled: boolean): void {
  simulateErrorsEnabled = enabled;
  if (!enabled) {
    requestCounter = 0;
  }
}

export function isSimulateErrorsEnabled(): boolean {
  return simulateErrorsEnabled;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function simulateAsyncAccess(): Promise<void> {
  const duration = 300 + Math.floor(Math.random() * 501);
  await delay(duration);

  if (simulateErrorsEnabled) {
    requestCounter += 1;
    if (requestCounter % 3 === 0) {
      throw new SimulatedRepositoryError();
    }
  }
}

export const recipeRepository = {
  async getAll(): Promise<Recipe[]> {
    await simulateAsyncAccess();
    return VALIDATED_CATALOG.map((recipe) => ({ ...recipe }));
  },

  async getById(id: string): Promise<Recipe> {
    await simulateAsyncAccess();
    const found = VALIDATED_CATALOG.find((recipe) => recipe.id === id);
    if (!found) {
      throw new RecipeNotFoundError(id);
    }
    return { ...found };
  },

  async getByCategory(category: Category): Promise<Recipe[]> {
    await simulateAsyncAccess();
    return VALIDATED_CATALOG.filter((recipe) => recipe.category === category);
  },

  async search(text: string): Promise<Recipe[]> {
    await simulateAsyncAccess();
    const query = text.trim().toLowerCase();
    if (!query) {
      return VALIDATED_CATALOG.map((recipe) => ({ ...recipe }));
    }
    return VALIDATED_CATALOG.filter((recipe) => {
      const matchTitle = recipe.title.toLowerCase().includes(query);
      const matchIngredient = recipe.ingredients.some((ing) =>
        ing.name.toLowerCase().includes(query),
      );
      return matchTitle || matchIngredient;
    });
  },

  async getRandom(): Promise<Recipe> {
    await simulateAsyncAccess();
    if (VALIDATED_CATALOG.length === 0) {
      throw new RecipeNotFoundError('random');
    }
    const index = Math.floor(Math.random() * VALIDATED_CATALOG.length);
    const chosen = VALIDATED_CATALOG[index];
    if (!chosen) {
      throw new RecipeNotFoundError('random');
    }
    return { ...chosen };
  },
};
