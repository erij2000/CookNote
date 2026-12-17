import {
  RecipeNotFoundError,
  recipeRepository,
  setSimulateErrors,
} from '@/repositories/recipeRepository';

describe('recipeRepository', () => {
  afterEach(() => {
    setSimulateErrors(false);
  });

  it('retourne les 25 recettes du catalogue via getAll()', async () => {
    const recipes = await recipeRepository.getAll();
    expect(recipes).toHaveLength(25);
  });

  it('lève RecipeNotFoundError pour un identifiant inconnu', async () => {
    await expect(recipeRepository.getById('r-999')).rejects.toThrow(
      RecipeNotFoundError,
    );
  });

  it('filtre par catégorie et recherche par titre ou ingrédient', async () => {
    const desserts = await recipeRepository.getByCategory('dessert');
    expect(desserts).toHaveLength(5);

    const thonResults = await recipeRepository.search('thon');
    expect(thonResults.length).toBeGreaterThanOrEqual(2);
  });
});
