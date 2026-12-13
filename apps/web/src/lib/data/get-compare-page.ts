import { getCatalogSource } from '@repo/db/catalog';
import type { Locale } from '@repo/db/catalog-types';
import { unstable_cache } from 'next/cache';
import { DATA_CACHE_VERSION } from './cache-version';
import { compareAmazonOffers, reportAmazonDisclosure } from './amazon-disclosure-guard';

/**
 * Comparador por ids (ya limpios: parseCompareIds). Caché de una hora por combinación, como la ficha,
 * etiquetada con `listing` para vaciarse con los precios.
 */
export const getComparePage = (locale: Locale, ids: string[]) =>
  unstable_cache(
    async () =>
      reportAmazonDisclosure(
        await getCatalogSource().getComparePage(locale, ids),
        compareAmazonOffers,
      ),
    ['compare', DATA_CACHE_VERSION, locale, ids.join(',')],
    { revalidate: 3600, tags: ['listing'] },
  )();
