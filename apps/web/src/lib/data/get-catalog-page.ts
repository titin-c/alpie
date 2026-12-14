import { getCatalogSource } from '@repo/db/catalog';
import type { Locale } from '@repo/db/catalog-types';
import { unstable_cache } from 'next/cache';
import { DATA_CACHE_VERSION } from './cache-version';
import { gatePrices } from './get-price-coverage';
import { catalogAmazonOffers, reportAmazonDisclosure } from './amazon-disclosure-guard';

/** Página de catálogo por su ruta (resolutor [...path]). */
export const getCatalogPage = (locale: Locale, path: string[]) =>
  unstable_cache(
    async () =>
      gatePrices(
        locale,
        reportAmazonDisclosure(
          await getCatalogSource().getCatalogPage(locale, path),
          catalogAmazonOffers,
        ),
      ),
    ['catalog', DATA_CACHE_VERSION, locale, ...path],
    {
      revalidate: 3600,
      tags: ['listing'],
    },
  )();

/** Rutas de catálogo que se compilan por adelantado (hubs y servicio; ARCHITECTURE.md §4.9). */
export const listPrebuiltCatalogPaths = (locale: Locale) =>
  getCatalogSource().listPrebuiltCatalogPaths(locale);
