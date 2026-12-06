import { getCatalogSource } from '@repo/db/catalog';
import type { Locale } from '@repo/db/catalog-types';
import { unstable_cache } from 'next/cache';

export const getHomePage = (locale: Locale) =>
  unstable_cache(() => getCatalogSource().getHomePage(locale), ['home', locale], {
    revalidate: 3600,
    tags: ['listing'],
  })();
