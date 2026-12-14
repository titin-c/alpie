import type { FilterGroup, ProductSummary, SummaryPrice } from '@repo/db/catalog-types';
import { describe, expect, it } from 'vitest';
import {
  countSelected,
  matches,
  parseBatch,
  parseState,
  resultsQuery,
  serializeState,
  sortIndexes,
  type Selection,
} from './filter-state';

const groups: FilterGroup[] = [
  {
    key: 'surface',
    param: 'superficie',
    label: 'Tipo de campo',
    control: 'checkbox',
    options: [
      { value: 'ag', label: 'Césped artificial (AG)', count: 3 },
      { value: 'fg', label: 'Hierba natural (FG)', count: 1 },
    ],
  },
  {
    key: 'closure',
    param: 'cierre',
    label: 'Cierre',
    control: 'checkbox',
    options: [
      { value: 'laces', label: 'Con cordones', count: 3 },
      { value: 'velcro', label: 'Velcro', count: 1 },
    ],
  },
  {
    key: 'budget',
    param: 'precio',
    label: 'Precio máximo',
    control: 'radio',
    options: [
      { value: '30', label: 'Hasta 30 €', count: 2 },
      { value: '50', label: 'Hasta 50 €', count: 4 },
    ],
  },
];

describe('parseState', () => {
  it('sin parámetros: nada seleccionado y nuestro orden', () => {
    expect(parseState('', groups)).toEqual({ selection: {}, sort: 'editorial' });
  });

  it('lee varios valores por grupo con el nombre del parámetro en castellano', () => {
    const { selection } = parseState('?superficie=ag,fg&cierre=velcro', groups);
    expect(selection).toEqual({ surface: ['ag', 'fg'], closure: ['velcro'] });
  });

  it('ignora valores que no existen en el grupo y parámetros que no son de filtro', () => {
    const { selection } = parseState('?superficie=ag,xx&cierre=&utm_source=x&surface=fg', groups);
    expect(selection).toEqual({ surface: ['ag'] });
  });

  it('lee el orden por precio y vuelve a nuestro orden si el valor no existe', () => {
    expect(parseState('?orden=precio-asc', groups).sort).toBe('price_asc');
    expect(parseState('?orden=precio-desc', groups).sort).toBe('price_desc');
    expect(parseState('?orden=barato', groups).sort).toBe('editorial');
  });

  it('un valor repetido en la URL cuenta una sola vez', () => {
    const { selection } = parseState('?cierre=velcro,velcro', groups);
    expect(selection).toEqual({ closure: ['velcro'] });
    expect(countSelected(selection)).toBe(1);
  });

  it('un grupo de opción única (precio máximo) se queda con un solo valor', () => {
    const { selection } = parseState('?precio=30,50', groups);
    expect(selection.budget).toHaveLength(1);
  });
});

describe('serializeState', () => {
  it('escribe filtros y orden en la URL y vuelve a leerse igual', () => {
    const selection: Selection = { surface: ['ag', 'fg'], closure: ['velcro'] };
    const query = serializeState('', groups, selection, 'price_desc');
    expect(query).toBe('?superficie=ag%2Cfg&cierre=velcro&orden=precio-desc');
    expect(parseState(query, groups)).toEqual({ selection, sort: 'price_desc' });
  });

  it('conserva los parámetros que no son de filtro y quita los vacíos', () => {
    const query = serializeState(
      '?utm_source=x&cierre=velcro&orden=precio-asc',
      groups,
      {},
      'editorial',
    );
    expect(query).toBe('?utm_source=x');
  });

  it('sin nada que guardar devuelve una cadena vacía (URL canónica sin "?")', () => {
    expect(serializeState('?cierre=velcro', groups, { closure: [] }, 'editorial')).toBe('');
  });
});

describe('matches', () => {
  const product = { filterValues: { surface: ['ag'], closure: ['laces'] } };

  it('sin selección, todo pasa', () => {
    expect(matches(product, {})).toBe(true);
    expect(matches(product, { surface: [] })).toBe(true);
  });

  it('dentro de un grupo vale cualquiera de los valores (O)', () => {
    expect(matches(product, { surface: ['fg', 'ag'] })).toBe(true);
    expect(matches(product, { surface: ['fg'] })).toBe(false);
  });

  it('entre grupos tienen que cumplirse todos (Y)', () => {
    expect(matches(product, { surface: ['ag'], closure: ['laces'] })).toBe(true);
    expect(matches(product, { surface: ['ag'], closure: ['velcro'] })).toBe(false);
  });

  it('un producto sin ese atributo no pasa el filtro', () => {
    expect(matches({ filterValues: {} }, { closure: ['laces'] })).toBe(false);
  });
});

describe('countSelected', () => {
  it('suma los valores de todos los grupos', () => {
    expect(countSelected({})).toBe(0);
    expect(countSelected({ surface: ['ag', 'fg'], closure: ['velcro'] })).toBe(3);
  });
});

describe('sortIndexes', () => {
  const from = (fromCents: number): SummaryPrice => ({
    kind: 'from',
    fromCents,
    status: 'checked',
    checkedAt: '2026-12-07T08:00:00Z',
  });
  const items: Pick<ProductSummary, 'price'>[] = [
    { price: from(3000) }, // 0
    { price: { kind: 'amazon' } }, // 1: sin cifra
    { price: from(1000) }, // 2
    { price: { kind: 'none' } }, // 3: ninguna oferta que cuente
    { price: from(3000) }, // 4: empate con 0
    { price: from(2000) }, // 5
  ];

  it('nuestro orden no cambia nada', () => {
    expect(sortIndexes(items, 'editorial')).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it('de menor a mayor; sin cifra (Amazon) y sin precio al final, en su orden', () => {
    expect(sortIndexes(items, 'price_asc')).toEqual([2, 5, 0, 4, 1, 3]);
  });

  it('de mayor a menor; sin cifra también al final; los empates conservan nuestro orden', () => {
    expect(sortIndexes(items, 'price_desc')).toEqual([0, 4, 5, 2, 1, 3]);
  });

  it('no modifica la lista recibida y acepta una lista vacía', () => {
    const copy = [...items];
    sortIndexes(items, 'price_asc');
    expect(items).toEqual(copy);
    expect(sortIndexes([], 'price_asc')).toEqual([]);
  });
});

describe('dirección de resultados: parámetros y tanda', () => {
  it('mismos parámetros que la página, en orden fijo, con la tanda', () => {
    expect(resultsQuery(groups, { surface: ['fg', 'ag'] }, 'price_asc', 24, 24)).toBe(
      '?superficie=ag%2Cfg&orden=precio-asc&desde=24&limite=24',
    );
    expect(resultsQuery(groups, {}, 'editorial', 0, 0)).toBe('?limite=0');
  });

  it('tanda: múltiplos de la página y como mucho una página', () => {
    expect(parseBatch('?desde=24&limite=24', 24)).toEqual({ offset: 24, limit: 24 });
    expect(parseBatch('?desde=30&limite=999', 24)).toEqual({ offset: 24, limit: 24 });
    expect(parseBatch('?desde=-5&limite=0', 24)).toEqual({ offset: 0, limit: 0 });
    expect(parseBatch('?desde=abc', 24)).toEqual({ offset: 0, limit: 24 });
  });
});

describe('parseState sin precios válidos (usuario, 14-12-2026)', () => {
  it('ignora la ordenación por precio', () => {
    expect(parseState('?orden=precio-asc', groups).sort).toBe('price_asc');
    expect(parseState('?orden=precio-asc', groups, { priceSort: false }).sort).toBe('editorial');
  });
});
