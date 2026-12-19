import { getCatalogSource } from '@repo/db/catalog';
import type { Locale } from '@repo/db/catalog-types';
import { unstable_cache } from 'next/cache';
import { DATA_CACHE_VERSION } from './cache-version';
import { reportAmazonDisclosure, summaryAmazonOffers } from './amazon-disclosure-guard';

/**
 * "Mi lista" (ronda 13): productos guardados por id (ya limpios: parseSavedIds), en el mismo orden, sin
 * los que ya no se ven. Caché de una hora por combinación, etiquetada con `listing` como el comparador.
 * Sin "motivo": el de cada producto es de la lista donde salía, no de esta.
 */
export const getSavedProducts = (locale: Locale, ids: string[]) =>
  unstable_cache(
    async () =>
      reportAmazonDisclosure(
        (await getCatalogSource().getProductSummaries(locale, ids)).map((p) => ({
          ...p,
          reason: null,
        })),
        summaryAmazonOffers,
      ),
    ['saved', DATA_CACHE_VERSION, locale, ids.join(',')],
    { revalidate: 3600, tags: ['listing'] },
  )();
