import { getCatalogSource } from '@repo/db/catalog';
import type { Locale } from '@repo/db/catalog-types';
import { unstable_cache } from 'next/cache';
import { DATA_CACHE_VERSION } from './cache-version';
import { reportAmazonDisclosure, summaryAmazonOffers } from './amazon-disclosure-guard';

export const getHomePage = (locale: Locale) =>
  unstable_cache(
    async () =>
      reportAmazonDisclosure(await getCatalogSource().getHomePage(locale), (home) =>
        summaryAmazonOffers(home.selection),
      ),
    ['home', DATA_CACHE_VERSION, locale],
    {
      revalidate: 3600,
      tags: ['listing'],
    },
  )();
