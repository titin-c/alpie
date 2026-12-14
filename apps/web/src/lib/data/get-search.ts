import { getCatalogSource } from '@repo/db/catalog';
import type { Locale } from '@repo/db/catalog-types';
import { unstable_cache } from 'next/cache';
import { DATA_CACHE_VERSION } from './cache-version';
import { gatePrices } from './get-price-coverage';

/** Largo máximo de una búsqueda (lo demás se corta: nadie busca párrafos). */
export const MAX_QUERY_LENGTH = 80;

export const cleanQuery = (q: string | string[] | undefined | null) =>
  ((Array.isArray(q) ? q[0] : q) ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_QUERY_LENGTH);

/** Resultados del buscador (02-ux F6), en la caché de datos una hora por búsqueda. */
export const searchCatalog = (locale: Locale, query: string, exact: boolean) =>
  unstable_cache(
    async () => gatePrices(locale, await getCatalogSource().search(locale, query, { exact })),
    ['search', DATA_CACHE_VERSION, locale, exact ? 'exact' : 'fuzzy', query.toLowerCase()],
    { revalidate: 3600, tags: ['listing'] },
  )();

/** Búsquedas populares (las define el equipo; hoy, ejemplo). */
export const getSearchSettings = (locale: Locale) =>
  unstable_cache(
    async () => gatePrices(locale, await getCatalogSource().getSearchSettings(locale)),
    ['search-settings', DATA_CACHE_VERSION, locale],
    {
      revalidate: 3600,
      tags: ['listing'],
    },
  )();
