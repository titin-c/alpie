import type { FilterGroup } from '@repo/db/catalog-types';
import type { ListingSelection, ListingSort } from '@repo/core/product-query/listing-query';

// La lógica de filtrar y ordenar vive en @repo/core (la misma en el navegador y en la dirección de
// resultados); aquí solo se lee y se escribe la URL.
export {
  countSelected,
  matches,
  sortIndexes,
  withoutValue,
} from '@repo/core/product-query/listing-query';

/**
 * Estado de filtros y orden del listado, leído y escrito en la URL (`?superficie=ag,fg&orden=precio-asc`).
 * Los nombres de parámetro vienen de los datos (FilterGroup.param), en el idioma de la web; proxy.ts
 * marca noindex cualquier URL con ellos (03 §7.2).
 */
export type SortKey = ListingSort;
export type Selection = ListingSelection; // por FilterGroup.key

export const SORT_PARAM = 'orden';
const sortToParam: Record<Exclude<SortKey, 'editorial'>, string> = {
  price_asc: 'precio-asc',
  price_desc: 'precio-desc',
};

export function parseState(
  search: string,
  groups: FilterGroup[],
  /** `priceSort: false`: sin precios válidos en la web, `?orden=precio-…` se ignora (price-gate.ts). */
  { priceSort = true }: { priceSort?: boolean } = {},
): { selection: Selection; sort: SortKey } {
  const params = new URLSearchParams(search);
  const selection: Selection = {};
  for (const group of groups) {
    const allowed = new Set(group.options.map((o) => o.value));
    // Sin repetidos (?cierre=velcro,velcro) y, en los de opción única (radio), un solo valor.
    const values = [
      ...new Set((params.get(group.param) ?? '').split(',').filter((v) => allowed.has(v))),
    ].slice(0, group.control === 'radio' ? 1 : undefined);
    if (values.length) selection[group.key] = values;
  }
  const sortParam = priceSort ? params.get(SORT_PARAM) : null;
  const sort =
    (Object.entries(sortToParam).find(([, v]) => v === sortParam)?.[0] as SortKey | undefined) ??
    'editorial';
  return { selection, sort };
}

/** Devuelve la query string con el estado (conserva otros parámetros que no son de filtro). */
export function serializeState(
  search: string,
  groups: FilterGroup[],
  selection: Selection,
  sort: SortKey,
): string {
  const params = new URLSearchParams(search);
  for (const group of groups) {
    const values = selection[group.key] ?? [];
    if (values.length) params.set(group.param, values.join(','));
    else params.delete(group.param);
  }
  if (sort === 'editorial') params.delete(SORT_PARAM);
  else params.set(SORT_PARAM, sortToParam[sort]);
  const query = params.toString();
  return query ? `?${query}` : '';
}

/** Primera fila de una tanda en la dirección de resultados (`?desde=24`). */
export const OFFSET_PARAM = 'desde';
/** Filas pedidas a la dirección de resultados (`?limite=0`: solo recuentos). */
export const LIMIT_PARAM = 'limite';

/**
 * Parámetros que se mandan a la dirección de resultados: los mismos de la URL de la página, en un
 * orden fijo (una sola entrada de caché por combinación), más la tanda.
 */
export function resultsQuery(
  groups: FilterGroup[],
  selection: Selection,
  sort: SortKey,
  offset: number,
  limit: number,
): string {
  const params = new URLSearchParams();
  for (const group of groups) {
    const values = [...(selection[group.key] ?? [])].sort();
    if (values.length) params.set(group.param, values.join(','));
  }
  if (sort !== 'editorial') params.set(SORT_PARAM, sortToParam[sort]);
  if (offset > 0) params.set(OFFSET_PARAM, String(offset));
  params.set(LIMIT_PARAM, String(limit));
  return `?${params.toString()}`;
}

/**
 * Tanda pedida a la dirección de resultados. Solo admite múltiplos de la página y como mucho una
 * página por petición (lo demás se normaliza): así nadie llena la caché con tandas inventadas.
 */
export function parseBatch(search: string, pageSize: number): { offset: number; limit: number } {
  const params = new URLSearchParams(search);
  const offset = Number.parseInt(params.get(OFFSET_PARAM) ?? '0', 10);
  const limit = Number.parseInt(params.get(LIMIT_PARAM) ?? String(pageSize), 10);
  return {
    offset: Number.isFinite(offset) && offset > 0 ? Math.floor(offset / pageSize) * pageSize : 0,
    limit: limit === 0 ? 0 : pageSize,
  };
}
