import { getCatalogSource } from '@repo/db/catalog';
import type { Locale } from '@repo/db/catalog-types';
import { unstable_cache } from 'next/cache';
import { reportAmazonDisclosure, summaryAmazonOffers } from './amazon-disclosure-guard';

/** Datos del asistente: textos de la página y botas candidatas en orden editorial (02-ux F5). */
export const getBootFinder = (locale: Locale) =>
  unstable_cache(
    async () =>
      reportAmazonDisclosure(await getCatalogSource().getBootFinder(locale), (data) =>
        summaryAmazonOffers(data.products),
      ),
    ['boot-finder', 'v1', locale],
    { revalidate: 3600, tags: ['listing'] },
  )();
