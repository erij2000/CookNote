import type { Ingredient, RecipeFormInput } from '@/types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    return 'Le nom est requis.';
  }
  if (trimmed.length < 2) {
    return 'Le nom doit contenir au moins 2 caractères.';
  }
  return null;
}

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (trimmed.length === 0) {
    return "L'adresse email est requise.";
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return "Le format de l'adresse email est invalide.";
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length === 0) {
    return 'Le mot de passe est requis.';
  }
  if (password.length < 8) {
    return 'Le mot de passe doit contenir au moins 8 caractères.';
  }
  return null;
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string,
): string | null {
  if (confirmPassword.length === 0) {
    return 'La confirmation du mot de passe est requise.';
  }
  if (password !== confirmPassword) {
    return 'Les mots de passe ne correspondent pas.';
  }
  return null;
}

export interface RecipeValidationErrors {
  title?: string;
  durationMin?: string;
  servings?: string;
  ingredients?: string;
  steps?: string;
}

export function validateRecipeForm(
  input: Partial<RecipeFormInput>,
): RecipeValidationErrors {
  const errors: RecipeValidationErrors = {};

  if (!input.title || input.title.trim().length < 2) {
    errors.title = 'Le titre doit contenir au moins 2 caractères.';
  }

  if (
    input.durationMin === undefined ||
    !Number.isFinite(input.durationMin) ||
    input.durationMin <= 0
  ) {
    errors.durationMin = 'La durée doit être un nombre supérieur à 0.';
  }

  if (
    input.servings === undefined ||
    !Number.isFinite(input.servings) ||
    input.servings < 1 ||
    input.servings > 20
  ) {
    errors.servings = 'Le nombre de personnes doit être compris entre 1 et 20.';
  }

  const ingredients: Ingredient[] = input.ingredients ?? [];
  if (ingredients.length === 0) {
    errors.ingredients = 'Ajoutez au moins 1 ingrédient.';
  } else {
    const hasInvalidIngredient = ingredients.some(
      (ing) =>
        ing.name.trim().length === 0 ||
        !Number.isFinite(ing.quantity) ||
        ing.quantity <= 0,
    );
    if (hasInvalidIngredient) {
      errors.ingredients =
        'Chaque ingrédient doit avoir un nom et une quantité numérique > 0.';
    }
  }

  const steps: string[] = input.steps ?? [];
  if (steps.length === 0 || steps.some((step) => step.trim().length === 0)) {
    errors.steps = 'Ajoutez au moins 1 étape non vide.';
  }

  return errors;
}

export function parseCookNoteQrCode(rawValue: string): string | null {
  const trimmed = rawValue.trim();
  const match = /^cooknote:\/\/recipe\/([a-zA-Z0-9_-]+)$/.exec(trimmed);
  if (!match || !match[1]) {
    return null;
  }
  return match[1];
}
