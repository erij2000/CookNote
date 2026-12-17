import rawRecipes from '../assets/data/recipes.json';
import { isRecipe, validateRecipeArray } from '@/utils/guards';

describe('guards (isRecipe)', () => {
  it('valide les 25 recettes du catalogue JSON', () => {
    const validated = validateRecipeArray(rawRecipes as unknown);
    expect(validated.length).toBeGreaterThanOrEqual(20);
    expect(validated).toHaveLength(25);
  });

  it('rejette un objet incomplet ou avec une catégorie inconnue', () => {
    expect(isRecipe(null)).toBe(false);
    expect(isRecipe({ id: '1', title: 'Test' })).toBe(false);
    expect(
      isRecipe({
        id: 'r-x',
        title: 'Test',
        category: 'inconnue',
        difficulty: 'facile',
        durationMin: 10,
        servings: 2,
        image: 'a.jpg',
        ingredients: [{ name: 'Eau', quantity: 100, unit: 'ml' }],
        steps: ['Boire'],
      }),
    ).toBe(false);
  });
});
