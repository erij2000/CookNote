import type { ShoppingItem } from '@/types';
import { mergeIdenticalShoppingItems } from '@/utils/shoppingMerge';

describe('mergeIdenticalShoppingItems', () => {
  it('fusionne les ingrédients identiques (nom + unité) et additionne les quantités', () => {
    const items: ShoppingItem[] = [
      {
        id: '1',
        userId: 'u1',
        recipeId: 'r-001',
        recipeTitle: 'Pâtes au thon',
        name: 'Pâtes',
        quantity: 200,
        unit: 'g',
        checked: false,
      },
      {
        id: '2',
        userId: 'u1',
        recipeId: 'r-002',
        recipeTitle: 'Gratin',
        name: ' pâtes ',
        quantity: 150,
        unit: 'G',
        checked: false,
      },
      {
        id: '3',
        userId: 'u1',
        recipeId: 'r-001',
        recipeTitle: 'Pâtes au thon',
        name: 'Thon',
        quantity: 1,
        unit: 'boîte',
        checked: true,
      },
    ];

    const merged = mergeIdenticalShoppingItems(items);
    expect(merged).toHaveLength(2);
    expect(merged[0]?.quantity).toBe(350);
    expect(merged[0]?.recipeTitle).toBe('Plusieurs recettes');
    expect(merged[1]?.name).toBe('Thon');
  });
});
