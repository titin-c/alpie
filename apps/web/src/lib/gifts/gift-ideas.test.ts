import type { ProductSummary } from '@repo/db/catalog-types';
import { describe, expect, it } from 'vitest';
import {
  filterGiftIdeas,
  neighbourTiers,
  pickIdea,
  ROULETTE_MIN_IDEAS,
  roulettePool,
} from './gift-ideas';

const idea = (id: string, giftTier?: string[]): ProductSummary => ({
  id,
  slug: id,
  name: `Idea ${id}`,
  reason: null,
  typeLabel: 'Regalo',
  typeId: 'gift',
  sizeKind: 'not_needed',
  tags: [],
  image: null,
  price: giftTier
    ? { kind: 'from', fromCents: 0, status: 'checked', checkedAt: '' }
    : { kind: 'amazon' },
  filterValues: giftTier ? { giftTier } : {},
  isExample: true,
});

const tiers = ['hasta-10', '10-20', '20-40', '40-70', 'mas-70'].map((value) => ({
  value,
  label: value,
}));

describe('ideas de regalo por tramo', () => {
  const data = {
    featured: [idea('a', ['hasta-10'])],
    sections: [
      { id: 's1', title: 'S1', note: null, products: [idea('b', ['10-20']), idea('c')] },
      { id: 's2', title: 'S2', note: null, products: [idea('d', ['hasta-10'])] },
    ],
    rouletteIds: ['a', 'b', 'c', 'd', 'x'],
  };

  it('sin tramo, todas; con tramo, solo las que entran y sin secciones vacías', () => {
    expect(filterGiftIdeas(data, null).sections).toHaveLength(2);
    const filtered = filterGiftIdeas(data, '10-20');
    expect(filtered.featured).toEqual([]);
    expect(filtered.sections.map((s) => s.products.map((p) => p.id))).toEqual([['b']]);
  });

  it('las ideas sin precio en la web (Amazon) no salen al elegir un tramo', () => {
    expect(
      filterGiftIdeas(data, 'hasta-10').sections.flatMap((s) => s.products.map((p) => p.id)),
    ).toEqual(['d']);
  });

  it('sin ideas en el tramo, la página queda vacía', () => {
    expect(filterGiftIdeas(data, 'mas-70').isEmpty).toBe(true);
  });

  it('la ruleta solo usa las ideas seguras que existen y entran en el tramo', () => {
    expect(roulettePool(data, null).map((p) => p.id)).toEqual(['a', 'b', 'c', 'd']);
    expect(roulettePool(data, 'hasta-10').map((p) => p.id)).toEqual(['a', 'd']);
  });
});

describe('ruleta', () => {
  const pool = Array.from({ length: ROULETTE_MIN_IDEAS }, (_, i) => idea(`p${i}`, ['hasta-10']));

  it('necesita más de 6 ideas', () => {
    expect(ROULETTE_MIN_IDEAS).toBe(7);
  });

  it('nunca repite la idea anterior', () => {
    for (let i = 0; i < 200; i++) {
      const previous = pool[i % pool.length]!.id;
      expect(pickIdea(pool, previous)?.id).not.toBe(previous);
    }
  });

  it('elige entre todas las demás', () => {
    expect(pickIdea(pool, 'p0', () => 0)?.id).toBe('p1');
    expect(pickIdea(pool, 'p0', () => 0.999)?.id).toBe('p6');
  });

  it('sin ideas, ninguna', () => {
    expect(pickIdea([], null)).toBeNull();
  });
});

describe('tramos de al lado', () => {
  it('propone el más cercano con ideas por debajo y por encima', () => {
    const withIdeas = new Set(['10-20', 'mas-70']);
    expect(neighbourTiers(tiers, '40-70', (t) => withIdeas.has(t)).map((t) => t.value)).toEqual([
      '10-20',
      'mas-70',
    ]);
  });

  it('sin ninguno con ideas, nada', () => {
    expect(neighbourTiers(tiers, '40-70', () => false)).toEqual([]);
  });
});
