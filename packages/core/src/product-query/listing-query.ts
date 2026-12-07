/**
 * Consulta de un listado (filtros, orden y tanda) sobre productos ya resumidos. Una sola versión
 * de la lógica para los dos sitios que la ejecutan: el navegador, cuando la página trae todos los
 * productos de la categoría (24 o menos), y la dirección propia de resultados
 * (apps/web/src/app/api/listing/), cuando hay más. Así un mismo filtro da el mismo resultado en los
 * dos. Cuando exista la fuente de Supabase, la consulta irá en SQL con estas mismas reglas.
 *
 * Reglas (03 §7.2 y 02-ux): dentro de un grupo, cualquiera de los valores (O); entre grupos, todos
 * (Y). El precio se filtra por valores ya calculados por la fuente (`maxPrice`: tramos que cumple el
 * "desde" válido), así que aquí no se mira la regla de precio. Al ordenar por precio, sin cifra al
 * final, y los empates conservan el orden editorial.
 */

export type ListingSelection = Record<string, string[]>;
export type ListingSort = 'editorial' | 'price_asc' | 'price_desc';

/** Lo mínimo que necesita la consulta de cada producto. */
export type ListingItem = {
  filterValues: Record<string, string[]>;
  price: { kind: 'from'; fromCents: number } | { kind: 'amazon' } | { kind: 'none' };
};

export type ListingGroupShape = { key: string; options: { value: string }[] };

export type ListingQuery = {
  selection: ListingSelection;
  sort: ListingSort;
  /** Primera fila de la tanda (0, 24, 48…). */
  offset: number;
  /** Filas de la tanda; 0 = solo recuentos (drawer de filtros). */
  limit: number;
};

export type ListingResult<T> = {
  /** Productos que cumplen la selección. */
  total: number;
  /** La tanda pedida, ya ordenada. */
  items: T[];
  /**
   * Recuento de cada opción con los demás grupos tal como están (`facets[grupo][valor]`): lo que
   * saldría al elegir esa opción en su grupo. Es el número entre paréntesis del drawer.
   */
  facets: Record<string, Record<string, number>>;
  /** Para el estado vacío: cuántos quedarían quitando cada filtro activo (`"grupo:valor"`). */
  removalCounts: Record<string, number>;
};

/** Tamaño de la primera página y de cada "Ver más" (03 §7.2: 24 productos por página). */
export const LISTING_PAGE_SIZE = 24;

export function matches(item: Pick<ListingItem, 'filterValues'>, selection: ListingSelection) {
  return Object.entries(selection).every(
    ([key, values]) =>
      values.length === 0 || values.some((v) => item.filterValues[key]?.includes(v)),
  );
}

export function countSelected(selection: ListingSelection): number {
  return Object.values(selection).reduce((n, values) => n + values.length, 0);
}

/** Precio para ordenar: solo el "desde" válido; sin cifra (Amazon, ninguna oferta) va al final. */
function sortPrice(item: Pick<ListingItem, 'price'>): number | null {
  return item.price.kind === 'from' ? item.price.fromCents : null;
}

export function sortIndexes(items: Pick<ListingItem, 'price'>[], sort: ListingSort): number[] {
  const indexes = items.map((_, i) => i);
  if (sort === 'editorial') return indexes;
  const dir = sort === 'price_asc' ? 1 : -1;
  return indexes.sort((a, b) => {
    const pa = sortPrice(items[a]!);
    const pb = sortPrice(items[b]!);
    if (pa === null && pb === null) return a - b;
    if (pa === null) return 1;
    if (pb === null) return -1;
    return (pa - pb) * dir || a - b;
  });
}

export function withoutValue(
  selection: ListingSelection,
  key: string,
  value: string,
): ListingSelection {
  return { ...selection, [key]: (selection[key] ?? []).filter((v) => v !== value) };
}

/** Ejecuta la consulta sobre la lista completa de la categoría (en su orden editorial). */
export function runListingQuery<T extends ListingItem>(
  items: T[],
  groups: ListingGroupShape[],
  query: ListingQuery,
): ListingResult<T> {
  const { selection, sort } = query;
  const count = (sel: ListingSelection) => items.filter((item) => matches(item, sel)).length;
  const visible = sortIndexes(items, sort).filter((i) => matches(items[i]!, selection));
  const offset = Math.max(0, Math.floor(query.offset));
  const limit = Math.max(0, Math.floor(query.limit));

  const facets: ListingResult<T>['facets'] = {};
  for (const group of groups) {
    facets[group.key] = Object.fromEntries(
      group.options.map((o) => [o.value, count({ ...selection, [group.key]: [o.value] })]),
    );
  }
  const removalCounts: Record<string, number> = {};
  for (const [key, values] of Object.entries(selection)) {
    for (const value of values) {
      removalCounts[`${key}:${value}`] = count(withoutValue(selection, key, value));
    }
  }

  return {
    total: visible.length,
    items: visible.slice(offset, offset + limit).map((i) => items[i]!),
    facets,
    removalCounts,
  };
}
