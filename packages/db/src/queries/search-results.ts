import { related, search, type SearchIndex, type SynonymGroup } from '@repo/core/search/search';
import type { ProductSummary, SearchHit, SearchResults } from './catalog-types';

/** Documento del índice del buscador: página (colección o categoría), guía o producto. */
export type SearchEntry =
  | { kind: 'page'; hit: SearchHit; products: ProductSummary[]; isHub: boolean }
  | { kind: 'guide'; hit: SearchHit }
  | { kind: 'product'; product: ProductSummary };

export const SEARCH_PRODUCTS_LIMIT = 24;

/**
 * Resultados del buscador (02-ux F6; ronda 7) sobre un índice ya montado. Lo comparten las dos fuentes
 * (ejemplo y Supabase): mismas reglas de sinónimos, corrección y "Mira en".
 */
export function searchResults(
  index: SearchIndex<SearchEntry>,
  synonyms: SynonymGroup[],
  query: string,
  exact: boolean,
): SearchResults {
  const outcome = search(index, query, synonyms, { exact });
  const pages = outcome.matches.flatMap((m) => (m.kind === 'page' ? [m] : []));
  const guides = outcome.matches.flatMap((m) => (m.kind === 'guide' ? [m.hit] : []));
  const featured = pages[0] ?? null;
  let found = outcome.matches.flatMap((m) => (m.kind === 'product' ? [m.product] : []));
  // Sin productos que coincidan, los de la página destacada (02 F6: primero esa colección).
  if (found.length === 0 && featured) found = featured.products;
  const unique = [...new Map(found.map((p) => [p.id, p])).values()].slice(0, SEARCH_PRODUCTS_LIMIT);
  const empty = outcome.matches.length === 0;
  const relatedPages = empty
    ? related(index, query, 6).flatMap((m) => (m.kind === 'page' ? [m.hit] : []))
    : [];
  const hubs = index.docs.flatMap((d) =>
    d.data.kind === 'page' && d.data.isHub ? [d.data.hit] : [],
  );
  const fallback = empty && exact ? search(index, query, synonyms) : null;
  return {
    synonym: outcome.synonym,
    correction: outcome.correction,
    featured: featured?.hit ?? null,
    pages: pages.map((p) => p.hit),
    products: unique,
    guides,
    related: empty ? (relatedPages.length > 0 ? relatedPages : hubs).slice(0, 3) : [],
    didYouMean: fallback?.correction ?? null,
  };
}
