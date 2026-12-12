import type { BootFinderProduct } from '@repo/db/catalog-types';
import { describe, expect, it } from 'vitest';
import { answersQuery, answeredCount, isComplete, readAnswers } from './answers';
import { recommend, recommendFor } from './recommend';

const boot = (
  id: string,
  values: Record<string, string[]>,
  family: 'boots' | 'futsal' = 'boots',
): BootFinderProduct => ({
  id,
  slug: id,
  name: id,
  reason: null,
  typeLabel: 'Botas',
  typeId: 'boots',
  sizeKind: 'must_know',
  tags: [],
  image: null,
  price: { kind: 'from', fromCents: 0, status: 'checked', checkedAt: '' },
  filterValues: values,
  isExample: true,
  family,
});

const kidsAg = (id: string, maxPrice: string[], closure: string) =>
  boot(id, { audience: ['girl', 'boy'], surface: ['ag'], closure: [closure], maxPrice });

const products = [
  kidsAg('a', ['30', '50', '100'], 'velcro'),
  kidsAg('b', ['50', '100'], 'velcro'),
  kidsAg('c', ['100'], 'velcro'),
  kidsAg('d', ['30', '50', '100'], 'laces'),
  boot('adult', { audience: ['adult'], surface: ['ag'], closure: ['laces'], maxPrice: ['30'] }),
  boot('fg', { audience: ['girl', 'boy'], surface: ['fg'], closure: ['laces'], maxPrice: ['30'] }),
  boot(
    'sala',
    { audience: ['girl', 'boy'], surface: ['ic'], closure: ['velcro'], maxPrice: ['30'] },
    'futsal',
  ),
];

describe('recomendación del asistente', () => {
  it('cumple todo cuando puede, sin cambiar quién juega ni el campo', () => {
    const picks = recommendFor(
      products,
      { who: 'nino', field: 'ag', budget: 'sin', laces: 'no' },
      'ag',
    );
    expect(picks.map((p) => [p.product.id, p.relaxed])).toEqual([
      ['a', null],
      ['b', null],
      ['c', null],
    ]);
  });

  it('si no llegan a 3, sube al tramo de gasto siguiente y lo dice', () => {
    const picks = recommendFor(
      products,
      { who: 'nino', field: 'ag', budget: '30', laces: 'no' },
      'ag',
    );
    expect(picks.map((p) => [p.product.id, p.relaxed])).toEqual([
      ['a', null],
      ['b', 'budget'],
      ['c', 'budget'],
    ]);
  });

  it('después deja de lado los cordones', () => {
    const picks = recommendFor(
      products,
      { who: 'nino', field: 'ag', budget: '30', laces: 'si' },
      'ag',
    );
    expect(picks.map((p) => p.product.id)).toEqual(['a', 'd', 'b']);
    const strict = recommendFor(
      products.filter((p) => p.id !== 'b' && p.id !== 'c'),
      { who: 'nino', field: 'ag', budget: '30', laces: 'no' },
      'ag',
    );
    expect(strict.map((p) => [p.product.id, p.relaxed])).toEqual([
      ['a', null],
      ['d', 'laces'],
    ]);
  });

  it('con un tope de gasto, nunca lo que no tiene precio en la web (Amazon)', () => {
    const amazon = { ...kidsAg('amz', [], 'velcro'), price: { kind: 'amazon' as const } };
    const picks = recommendFor(
      [amazon, ...products],
      { who: 'nino', field: 'ag', budget: '30', laces: 'no' },
      'ag',
    );
    expect(picks.map((p) => p.product.id)).not.toContain('amz');
  });

  it('para pista, zapatillas de fútbol sala', () => {
    const [result] = recommend(products, {
      who: 'nino',
      field: 'pista',
      budget: 'sin',
      laces: 'igual',
    });
    expect(result!.picks.map((p) => p.product.id)).toEqual(['sala']);
  });

  it('"No lo sé" y "Juega en varios": una sección por tipo de campo', () => {
    const results = recommend(products, {
      who: 'nino',
      field: 'nose',
      budget: 'sin',
      laces: 'igual',
    });
    expect(results.map((r) => [r.surface, r.picks.length])).toEqual([
      ['ag', 3],
      ['fg', 1],
      ['tf', 0],
      ['ic', 1],
    ]);
  });
});

describe('respuestas', () => {
  it('lee solo valores válidos y descarta cordones que no son de su pregunta', () => {
    const params = new URLSearchParams('quien=nino&campo=ag&gasto=99&cordones=con');
    expect(readAnswers((k) => params.get(k))).toEqual({ who: 'nino', field: 'ag' });
  });

  it('cuenta las respondidas seguidas y arma la búsqueda del resultado', () => {
    const answers = { who: 'hombre', field: 'fg', budget: '50', laces: 'sin' } as const;
    expect(isComplete(answers)).toBe(true);
    expect(answeredCount({ who: 'nino', budget: '30' })).toBe(1);
    expect(answersQuery(answers)).toEqual({
      quien: 'hombre',
      campo: 'fg',
      gasto: '50',
      cordones: 'sin',
    });
  });
});
