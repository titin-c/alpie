import type { ListingQuery } from '@repo/core/product-query/listing-query';
import { getCatalogSource } from '@repo/db/catalog';
import type { Locale } from '@repo/db/catalog-types';
import { unstable_cache } from 'next/cache';
import { DATA_CACHE_VERSION } from './cache-version';
import { gatePrices } from './get-price-coverage';
import { reportAmazonDisclosure, summaryAmazonOffers } from './amazon-disclosure-guard';

/** Clave estable de una consulta: grupos y valores en orden, para una sola entrada por combinación. */
export function listingQueryKey({ selection, sort, offset, limit }: ListingQuery): string {
  const groups = Object.keys(selection)
    .filter((key) => selection[key]!.length > 0)
    .sort()
    .map((key) => `${key}=${[...selection[key]!].sort().join(',')}`);
  return [...groups, `sort=${sort}`, `offset=${offset}`, `limit=${limit}`].join('&');
}

/**
 * Resultados de un listado con filtros, orden y tanda (dirección de resultados). En caché como el
 * resto del catálogo: etiqueta `listing` (la revalidan el importador y la tarea horaria) y una hora
 * como red de seguridad (ARCHITECTURE.md §4.9).
 */
export const getListingResults = (locale: Locale, path: string[], query: ListingQuery) =>
  unstable_cache(
    async () =>
      gatePrices(
        locale,
        reportAmazonDisclosure(
          await getCatalogSource().queryCatalogListing(locale, path, query),
          (result) => (result ? summaryAmazonOffers(result.items) : []),
        ),
      ),
    ['listing-results', DATA_CACHE_VERSION, locale, ...path, listingQueryKey(query)],
    { revalidate: 3600, tags: ['listing'] },
  )();
