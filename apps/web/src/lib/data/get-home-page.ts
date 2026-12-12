import { getCatalogSource } from '@repo/db/catalog';
import type { Locale } from '@repo/db/catalog-types';
import { unstable_cache } from 'next/cache';
import { reportAmazonDisclosure, summaryAmazonOffers } from './amazon-disclosure-guard';

export const getHomePage = (locale: Locale) =>
  unstable_cache(
    async () =>
      reportAmazonDisclosure(await getCatalogSource().getHomePage(locale), (home) =>
        summaryAmazonOffers(home.selection),
      ),
    ['home', locale],
    {
      revalidate: 3600,
      tags: ['listing'],
    },
  )();
