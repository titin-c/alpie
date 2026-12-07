import type { FilterGroup, ProductSummary } from '@repo/db/catalog-types';

/**
 * Estado de filtros y orden del listado, leído y escrito en la URL (`?superficie=ag,fg&orden=precio-asc`).
 * Los nombres de parámetro vienen de los datos (FilterGroup.param), en el idioma de la web; proxy.ts
 * marca noindex cualquier URL con ellos (03 §7.2).
 */
export type SortKey = 'editorial' | 'price_asc' | 'price_desc';
export type Selection = Record<string, string[]>; // por FilterGroup.key

export const SORT_PARAM = 'orden';
const sortToParam: Record<Exclude<SortKey, 'editorial'>, string> = {
  price_asc: 'precio-asc',
  price_desc: 'precio-desc',
};

export function parseState(
  search: string,
  groups: FilterGroup[],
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
  const sortParam = params.get(SORT_PARAM);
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

/** Dentro de un grupo, cualquiera de los valores (O); entre grupos, todos (Y). */
export function matches(
  product: Pick<ProductSummary, 'filterValues'>,
  selection: Selection,
): boolean {
  return Object.entries(selection).every(
    ([key, values]) =>
      values.length === 0 || values.some((v) => product.filterValues[key]?.includes(v)),
  );
}

export function countSelected(selection: Selection): number {
  return Object.values(selection).reduce((n, values) => n + values.length, 0);
}

/** Precio para ordenar: solo el "desde" válido; sin cifra (Amazon, ninguna oferta) va al final. */
function sortPrice(product: Pick<ProductSummary, 'price'>): number | null {
  return product.price.kind === 'from' ? product.price.fromCents : null;
}

export function sortIndexes(products: Pick<ProductSummary, 'price'>[], sort: SortKey): number[] {
  const indexes = products.map((_, i) => i);
  if (sort === 'editorial') return indexes;
  const dir = sort === 'price_asc' ? 1 : -1;
  return indexes.sort((a, b) => {
    const pa = sortPrice(products[a]!);
    const pb = sortPrice(products[b]!);
    if (pa === null && pb === null) return a - b;
    if (pa === null) return 1;
    if (pb === null) return -1;
    return (pa - pb) * dir || a - b;
  });
}
