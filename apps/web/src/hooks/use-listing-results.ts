import {
  LISTING_PAGE_SIZE,
  countSelected,
  runListingQuery,
} from '@repo/core/product-query/listing-query';
import type { CatalogListingResult, FilterGroup, ProductSummary } from '@repo/db/catalog-types';
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { resultsQuery, type Selection, type SortKey } from '@/lib/listing/filter-state';

// Resultados del listado cuando la categoría tiene más productos de los que trae la página (usuario,
// 07-12-2026, pregunta 2 B): se piden a la dirección de resultados (app/api/listing/), que también
// sale de la caché. Las respuestas se guardan aquí por URL mientras dura la visita: volver a una
// combinación ya vista no repite la petición.

type Entry =
  { status: 'loading' } | { status: 'ready'; data: CatalogListingResult } | { status: 'error' };

const entries = new Map<string, Entry>();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Pide una URL de resultados (una vez; tras un error, solo si se pide de nuevo con `retry`). */
export function loadResults(url: string, retry = false) {
  const current = entries.get(url);
  if (current && !(retry && current.status === 'error')) return;
  entries.set(url, { status: 'loading' });
  emit();
  fetch(url, { headers: { accept: 'application/json' } })
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json() as Promise<CatalogListingResult>;
    })
    .then(
      (data) => entries.set(url, { status: 'ready', data }),
      (error: unknown) => {
        console.error('Listado: no se pudieron cargar los resultados', url, error);
        entries.set(url, { status: 'error' });
      },
    )
    .finally(emit);
}

/** Solo para las pruebas: vacía lo guardado. */
export function resetListingResults() {
  entries.clear();
}

function useEntries(urls: (string | null)[]): (Entry | undefined)[] {
  const key = urls.join('|');
  // La instantánea es el estado de cada URL: cambia al pasar de "cargando" a "lista" o "error".
  useSyncExternalStore(
    subscribe,
    () => urls.map((u) => (u ? (entries.get(u)?.status ?? '') : '')).join(),
    () => '',
  );
  useEffect(() => {
    for (const url of key.split('|')) if (url) loadResults(url);
  }, [key]);
  return urls.map((u) => (u ? entries.get(u) : undefined));
}

type Options = {
  /** Primera página que trae el HTML (orden editorial, sin filtros). */
  products: ProductSummary[];
  /** Productos de la categoría sin filtros. */
  productCount: number;
  /**
   * Fila de la categoría con la que empieza `products` (página numerada `/pagina/2/` → 24). Solo
   * vale para la vista sin filtros y en nuestro orden; con filtros, los resultados empiezan en 0.
   */
  firstOffset?: number;
  groups: FilterGroup[];
  selection: Selection;
  sort: SortKey;
  /** Dirección de resultados de esta página (`/api/listing/es/botas-de-futbol/`). */
  resultsUrl: string;
};

export type ListingView = {
  /** loading: aún no hay filas que enseñar (esqueleto); error: no se pudieron cargar. */
  status: 'ready' | 'loading' | 'error';
  items: ProductSummary[];
  total: number;
  removalCounts: Record<string, number>;
  /** Hay más filas que pedir con "Ver más". */
  hasMore: boolean;
  moreStatus: 'idle' | 'loading' | 'error';
  seeMore: () => void;
  retry: () => void;
};

/**
 * Filas del listado para la selección y el orden actuales. Si la página trae todos los productos
 * (24 o menos), se calcula en el navegador con la misma consulta que la dirección de resultados
 * (@repo/core); si no, se pide por tandas de 24.
 */
export function useListingResults({
  products,
  productCount,
  firstOffset = 0,
  groups,
  selection,
  sort,
  resultsUrl,
}: Options): ListingView {
  // La página trae toda la categoría: solo en la página 1 de una categoría de 24 o menos.
  const complete = firstOffset === 0 && products.length >= productCount;
  const base = resultsQuery(groups, selection, sort, 0, LISTING_PAGE_SIZE);
  // Tandas mostradas para esta selección; vuelve a 1 al cambiar de filtros u orden.
  const [batches, setBatches] = useState({ key: base, count: 1 });
  const count = batches.key === base ? batches.count : 1;
  const seeMore = useCallback(() => setBatches({ key: base, count: count + 1 }), [base, count]);

  const local = useMemo(
    () =>
      complete
        ? runListingQuery(products, groups, {
            selection,
            sort,
            offset: 0,
            limit: count * LISTING_PAGE_SIZE,
          })
        : null,
    [complete, products, groups, selection, sort, count],
  );

  // Sin filtros y en nuestro orden, la primera tanda es la que ya trae la página y las siguientes
  // empiezan donde acaba (en /pagina/2/, en la fila 48). Con filtros, desde la fila 0.
  const isBase = countSelected(selection) === 0 && sort === 'editorial';
  const start = isBase ? firstOffset : 0;
  const urls = complete
    ? []
    : Array.from({ length: count }, (_, i) =>
        i === 0 && isBase
          ? null
          : `${resultsUrl}${resultsQuery(groups, selection, sort, start + i * LISTING_PAGE_SIZE, LISTING_PAGE_SIZE)}`,
      );
  const remote = useEntries(urls);
  const retry = () =>
    urls.forEach((url, i) => url && remote[i]?.status === 'error' && loadResults(url, true));

  if (local) {
    return {
      status: 'ready',
      items: local.items,
      total: local.total,
      removalCounts: local.removalCounts,
      hasMore: local.items.length < local.total,
      moreStatus: 'idle',
      seeMore,
      retry,
    };
  }

  const first = isBase
    ? ({
        status: 'ready',
        data: { total: productCount, items: products, facets: {}, removalCounts: {} },
      } as const)
    : remote[0];
  if (!first || first.status !== 'ready') {
    return {
      status: first?.status === 'error' ? 'error' : 'loading',
      items: [],
      total: 0,
      removalCounts: {},
      hasMore: false,
      moreStatus: 'idle',
      seeMore,
      retry,
    };
  }
  const items = [...first.data.items];
  let moreStatus: ListingView['moreStatus'] = 'idle';
  for (const entry of remote.slice(1)) {
    if (entry?.status === 'ready') items.push(...entry.data.items);
    else moreStatus = entry?.status === 'error' ? 'error' : 'loading';
  }
  return {
    status: 'ready',
    items,
    total: first.data.total,
    removalCounts: first.data.removalCounts,
    hasMore: moreStatus === 'idle' && start + items.length < first.data.total,
    moreStatus,
    seeMore,
    retry,
  };
}

/**
 * Recuentos del drawer de filtros para el borrador (lo que saldría al aplicarlo). En el navegador
 * si la página trae todo; si no, con la dirección de resultados (`limite=0`: solo recuentos). Mientras
 * llega la respuesta se mantienen los últimos recuentos conocidos.
 */
export function useListingFacets({
  products,
  productCount,
  groups,
  selection,
  resultsUrl,
  enabled,
}: Omit<Options, 'sort'> & { enabled: boolean }): {
  total: number;
  facets: Record<string, Record<string, number>>;
} {
  const complete = products.length >= productCount;
  const empty = countSelected(selection) === 0;
  const url =
    enabled && !complete && !empty
      ? `${resultsUrl}${resultsQuery(groups, selection, 'editorial', 0, 0)}`
      : null;
  const [entry] = useEntries([url]);
  const [last, setLast] = useState<{
    total: number;
    facets: Record<string, Record<string, number>>;
  }>();

  const local = useMemo(
    () =>
      complete
        ? runListingQuery(products, groups, { selection, sort: 'editorial', offset: 0, limit: 0 })
        : null,
    [complete, products, groups, selection],
  );
  if (local) return local;
  if (empty) {
    // Los recuentos de la página sin filtros ya vienen con los grupos.
    return {
      total: productCount,
      facets: Object.fromEntries(
        groups.map((g) => [g.key, Object.fromEntries(g.options.map((o) => [o.value, o.count]))]),
      ),
    };
  }
  if (entry?.status === 'ready') {
    const value = { total: entry.data.total, facets: entry.data.facets };
    if (last?.total !== value.total || last?.facets !== value.facets) setLast(value);
    return value;
  }
  return last ?? { total: productCount, facets: {} };
}
