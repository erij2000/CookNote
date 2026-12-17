/**
 * Recalcule la quantité d'un ingrédient en fonction du nombre de portions souhaité.
 * Arrondit proprement à 2 décimales maximum pour éviter les artefacts flottants.
 */
export function scaleQuantity(
  baseQuantity: number,
  baseServings: number,
  targetServings: number,
): number {
  if (
    !Number.isFinite(baseQuantity) ||
    !Number.isFinite(baseServings) ||
    !Number.isFinite(targetServings) ||
    baseQuantity <= 0 ||
    baseServings <= 0 ||
    targetServings <= 0
  ) {
    return 0;
  }

  const scaled = (baseQuantity * targetServings) / baseServings;
  return Math.round(scaled * 100) / 100;
}

export function formatQuantity(quantity: number): string {
  if (!Number.isFinite(quantity)) {
    return '0';
  }
  if (Number.isInteger(quantity)) {
    return String(quantity);
  }
  return quantity.toFixed(2).replace(/\.?0+$/, '');
}
