import { formatQuantity, scaleQuantity } from '@/utils/scaleQuantity';

describe('scaleQuantity', () => {
  it('recalcule proportionnellement une quantité', () => {
    expect(scaleQuantity(200, 2, 4)).toBe(400);
    expect(scaleQuantity(200, 2, 1)).toBe(100);
    expect(scaleQuantity(100, 3, 2)).toBe(66.67);
  });

  it('retourne 0 pour des entrées invalides ou négatives', () => {
    expect(scaleQuantity(0, 2, 4)).toBe(0);
    expect(scaleQuantity(100, 0, 4)).toBe(0);
    expect(scaleQuantity(100, 2, -1)).toBe(0);
    expect(scaleQuantity(Number.NaN, 2, 4)).toBe(0);
  });

  it('formate proprement les entiers et décimaux', () => {
    expect(formatQuantity(2)).toBe('2');
    expect(formatQuantity(2.5)).toBe('2.5');
    expect(formatQuantity(66.67)).toBe('66.67');
  });
});
