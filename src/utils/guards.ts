import type { Category, Difficulty, Ingredient, Recipe } from '@/types';

const VALID_CATEGORIES: ReadonlyArray<Category> = [
  'entree',
  'plat',
  'dessert',
  'petit-dejeuner',
  'snack',
];

const VALID_DIFFICULTIES: ReadonlyArray<Difficulty> = [
  'facile',
  'moyen',
  'difficile',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isCategory(value: unknown): value is Category {
  return (
    typeof value === 'string' &&
    (VALID_CATEGORIES as ReadonlyArray<string>).includes(value)
  );
}

export function isDifficulty(value: unknown): value is Difficulty {
  return (
    typeof value === 'string' &&
    (VALID_DIFFICULTIES as ReadonlyArray<string>).includes(value)
  );
}

export function isIngredient(value: unknown): value is Ingredient {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    typeof value.quantity === 'number' &&
    Number.isFinite(value.quantity) &&
    value.quantity > 0 &&
    typeof value.unit === 'string'
  );
}

export function isRecipe(value: unknown): value is Recipe {
  if (!isRecord(value)) {
    return false;
  }

  if (
    typeof value.id !== 'string' ||
    value.id.trim().length === 0 ||
    typeof value.title !== 'string' ||
    value.title.trim().length === 0 ||
    !isCategory(value.category) ||
    !isDifficulty(value.difficulty) ||
    typeof value.durationMin !== 'number' ||
    !Number.isFinite(value.durationMin) ||
    value.durationMin <= 0 ||
    typeof value.servings !== 'number' ||
    !Number.isFinite(value.servings) ||
    value.servings <= 0 ||
    typeof value.image !== 'string'
  ) {
    return false;
  }

  if (!Array.isArray(value.ingredients) || value.ingredients.length === 0) {
    return false;
  }
  if (!value.ingredients.every(isIngredient)) {
    return false;
  }

  if (!Array.isArray(value.steps) || value.steps.length === 0) {
    return false;
  }
  if (
    !value.steps.every(
      (step): step is string => typeof step === 'string' && step.trim().length > 0,
    )
  ) {
    return false;
  }

  if (value.authorId !== undefined && typeof value.authorId !== 'string') {
    return false;
  }

  return true;
}

export function validateRecipeArray(data: unknown): Recipe[] {
  if (!Array.isArray(data)) {
    return [];
  }
  return data.filter(isRecipe);
}
