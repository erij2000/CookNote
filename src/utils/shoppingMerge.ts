import type { ShoppingItem } from '@/types';

/**
 * Bonus X2 : Fusionne les articles identiques (même nom normalisé et même unité,
 * insensible à la casse) en additionnant leurs quantités.
 */
export function mergeIdenticalShoppingItems(
  items: ReadonlyArray<ShoppingItem>,
): ShoppingItem[] {
  const map = new Map<string, ShoppingItem>();

  for (const item of items) {
    const normalizedName = item.name.trim().toLowerCase();
    const normalizedUnit = item.unit.trim().toLowerCase();
    const key = `${item.userId}::${normalizedName}::${normalizedUnit}`;

    const existing = map.get(key);
    if (existing) {
      map.set(key, {
        ...existing,
        quantity: Math.round((existing.quantity + item.quantity) * 100) / 100,
        checked: existing.checked && item.checked,
        recipeTitle:
          existing.recipeTitle === item.recipeTitle
            ? existing.recipeTitle
            : 'Plusieurs recettes',
      });
    } else {
      map.set(key, { ...item });
    }
  }

  return Array.from(map.values());
}
