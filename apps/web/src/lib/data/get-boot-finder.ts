import { getCatalogSource } from '@repo/db/catalog';
import type { Locale } from '@repo/db/catalog-types';
import { unstable_cache } from 'next/cache';
import { DATA_CACHE_VERSION } from './cache-version';
import { gatePrices } from './get-price-coverage';
import { reportAmazonDisclosure, summaryAmazonOffers } from './amazon-disclosure-guard';

/** Datos del asistente: textos de la página y botas candidatas en orden editorial (02-ux F5). */
export const getBootFinder = (locale: Locale) =>
  unstable_cache(
    async () =>
      gatePrices(
        locale,
        reportAmazonDisclosure(await getCatalogSource().getBootFinder(locale), (data) =>
          summaryAmazonOffers(data.products),
        ),
      ),
    ['boot-finder', DATA_CACHE_VERSION, locale],
    { revalidate: 3600, tags: ['listing'] },
  )();
