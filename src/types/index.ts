export type Category =
  | 'entree'
  | 'plat'
  | 'dessert'
  | 'petit-dejeuner'
  | 'snack';

export type Difficulty = 'facile' | 'moyen' | 'difficile';

export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
}

export interface Recipe {
  id: string;
  title: string;
  category: Category;
  difficulty: Difficulty;
  durationMin: number;
  servings: number;
  image: string;
  ingredients: Ingredient[];
  steps: string[];
  authorId?: string;
}

export type RecipeFormInput = Omit<Recipe, 'id'>;

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export type PublicUser = Omit<User, 'passwordHash'>;

export interface ShoppingItem {
  id: string;
  userId: string;
  recipeId: string;
  recipeTitle: string;
  name: string;
  quantity: number;
  unit: string;
  checked: boolean;
}

export interface JournalEntry {
  id: string;
  userId: string;
  recipeId: string;
  recipeTitle: string;
  photoUri: string;
  date: string;
  rating: number;
  comment: string;
}

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

export const CATEGORY_LABELS: Record<Category, string> = {
  entree: 'Entrées',
  plat: 'Plats',
  dessert: 'Desserts',
  'petit-dejeuner': 'Petit-déjeuner',
  snack: 'Snacks',
};

export const CATEGORY_LIST: Category[] = [
  'entree',
  'plat',
  'dessert',
  'petit-dejeuner',
  'snack',
];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  facile: 'Facile',
  moyen: 'Moyen',
  difficile: 'Difficile',
};
