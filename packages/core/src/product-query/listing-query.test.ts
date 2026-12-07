import { describe, expect, it } from 'vitest';
import {
  countSelected,
  matches,
  runListingQuery,
  sortIndexes,
  withoutValue,
  type ListingItem,
} from './listing-query';

const item = (
  id: string,
  filterValues: Record<string, string[]>,
  cents: number | null,
): ListingItem & { id: string } => ({
  id,
  filterValues,
  price: cents === null ? { kind: 'amazon' } : { kind: 'from', fromCents: cents },
});

const items = [
  item('a', { surface: ['ag'], closure: ['velcro'] }, 3000),
  item('b', { surface: ['fg'], closure: ['laces'] }, 1000),
  item('c', { surface: ['ag'], closure: ['laces'] }, null),
  item('d', { surface: ['tf'], closure: ['velcro'] }, 1000),
];
const groups = [
  { key: 'surface', options: [{ value: 'ag' }, { value: 'fg' }, { value: 'tf' }, { value: 'ic' }] },
  { key: 'closure', options: [{ value: 'velcro' }, { value: 'laces' }] },
];
const run = (q: Partial<Parameters<typeof runListingQuery>[2]>) =>
  runListingQuery(items, groups, { selection: {}, sort: 'editorial', offset: 0, limit: 24, ...q });

describe('consulta de listado (@repo/core)', () => {
  it('O dentro del grupo, Y entre grupos', () => {
    expect(matches(items[0]!, { surface: ['ag', 'fg'], closure: ['velcro'] })).toBe(true);
    expect(matches(items[1]!, { surface: ['ag', 'fg'], closure: ['velcro'] })).toBe(false);
    expect(matches(items[1]!, { surface: [] })).toBe(true);
  });

  it('orden por precio: sin cifra al final y empates en orden editorial', () => {
    expect(sortIndexes(items, 'price_asc')).toEqual([1, 3, 0, 2]);
    expect(sortIndexes(items, 'price_desc')).toEqual([0, 1, 3, 2]);
    expect(sortIndexes(items, 'editorial')).toEqual([0, 1, 2, 3]);
  });

  it('tanda: total de la selección y solo las filas pedidas', () => {
    const r = run({ sort: 'price_asc', offset: 1, limit: 2 });
    expect(r.total).toBe(4);
    expect(r.items.map((i) => i.id)).toEqual(['d', 'a']);
    expect(run({ limit: 0 }).items).toEqual([]);
    expect(run({ offset: 10 }).items).toEqual([]);
  });

  it('recuentos de cada opción con los demás grupos como están', () => {
    const r = run({ selection: { closure: ['laces'] } });
    expect(r.total).toBe(2);
    expect(r.facets.surface).toEqual({ ag: 1, fg: 1, tf: 0, ic: 0 });
    // En su propio grupo, la opción sustituye a lo elegido (lo que saldría al elegir solo esa).
    expect(r.facets.closure).toEqual({ velcro: 2, laces: 2 });
  });

  it('estado vacío: cuántos quedarían quitando cada filtro', () => {
    const r = run({ selection: { surface: ['fg'], closure: ['velcro'] } });
    expect(r.total).toBe(0);
    expect(r.removalCounts).toEqual({ 'surface:fg': 2, 'closure:velcro': 1 });
  });

  it('utilidades', () => {
    expect(countSelected({ a: ['1', '2'], b: [] })).toBe(2);
    expect(withoutValue({ a: ['1', '2'] }, 'a', '1')).toEqual({ a: ['2'] });
  });
});
