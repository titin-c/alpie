import { describe, expect, it } from 'vitest';
import { listingsToDemote, orderByLowestTier, overlapShare } from './listing-overlap';

const tiers = [30, 50, 100];
const products = [
  { id: 'a', cents: 2500 },
  { id: 'b', cents: 4500 },
  { id: 'c', cents: 2900 },
  { id: 'd', cents: 9000 },
  { id: 'e', cents: null },
];
const price = (p: { cents: number | null }) => p.cents;

describe('orderByLowestTier (C1)', () => {
  it('en su tramo más bajo, el producto va arriba', () => {
    expect(orderByLowestTier(products, price, 30, tiers).map((p) => p.id)).toEqual(['a', 'c']);
  });
  it('en los superiores, detrás de los propios del tramo', () => {
    expect(orderByLowestTier(products, price, 50, tiers).map((p) => p.id)).toEqual(['b', 'a', 'c']);
    expect(orderByLowestTier(products, price, 100, tiers).map((p) => p.id)).toEqual([
      'd',
      'a',
      'b',
      'c',
    ]);
  });
  it('sin precio válido, fuera de toda lista por precio', () => {
    expect(orderByLowestTier(products, price, 100, tiers).some((p) => p.id === 'e')).toBe(false);
  });
});

describe('solapamiento entre listas', () => {
  it('cuenta sobre la lista más corta', () => {
    expect(overlapShare(['a', 'b'], ['a', 'b', 'c', 'd'])).toBe(1);
    expect(overlapShare(['a', 'b', 'c', 'd'], ['a', 'x', 'y', 'z'])).toBe(0.25);
    expect(overlapShare([], ['a'])).toBe(0);
  });
  it('más de la mitad compartida: la más genérica sale del índice', () => {
    const demoted = listingsToDemote([
      { id: 'baratas', title: 'Botas baratas', items: ['a', 'b', 'c'], genericity: 1000 },
      { id: '30', title: 'Por menos de 30 €', items: ['a', 'b', 'c'], genericity: 30 },
      { id: '50', title: 'Por menos de 50 €', items: ['d', 'e', 'a'], genericity: 50 },
    ]);
    expect(demoted.get('baratas')).toBe('Por menos de 30 €');
    expect(demoted.has('30')).toBe(false);
    expect(demoted.has('50')).toBe(false);
  });
  it('exactamente la mitad no cuenta', () => {
    expect(
      listingsToDemote([
        { id: 'x', title: 'X', items: ['a', 'b'], genericity: 1 },
        { id: 'y', title: 'Y', items: ['a', 'c'], genericity: 2 },
      ]).size,
    ).toBe(0);
  });
});
