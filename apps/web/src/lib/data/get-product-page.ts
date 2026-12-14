import { getCatalogSource } from '@repo/db/catalog';
import type { Locale } from '@repo/db/catalog-types';
import { unstable_cache } from 'next/cache';
import { DATA_CACHE_VERSION } from './cache-version';
import { gatePrices } from './get-price-coverage';
import { productAmazonOffers, reportAmazonDisclosure } from './amazon-disclosure-guard';

/**
 * Ficha por slug. La etiqueta product:{id} necesita el id, que se conoce tras leer: la caché se
 * etiqueta por slug y por `listing`; al conectar Supabase, el resolutor pasará a buscar el id primero.
 */
export const getProductPage = (locale: Locale, slug: string) =>
  unstable_cache(
    async () =>
      gatePrices(
        locale,
        reportAmazonDisclosure(
          await getCatalogSource().getProductPage(locale, slug),
          productAmazonOffers,
        ),
      ),
    ['product', DATA_CACHE_VERSION, locale, slug],
    {
      revalidate: 3600,
      tags: ['listing'],
    },
  )();
