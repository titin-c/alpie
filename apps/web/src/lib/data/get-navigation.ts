import { getCatalogSource } from '@repo/db/catalog';
import type { Locale } from '@repo/db/catalog-types';
import { unstable_cache } from 'next/cache';
import { DATA_CACHE_VERSION } from './cache-version';
import { gatePrices } from './get-price-coverage';

/**
 * Lecturas de la web pública, una por necesidad de página (ARCHITECTURE.md §4.3). Se guardan en la
 * caché de datos de Next.js con las etiquetas de la lista cerrada (§4.9) y la red de seguridad por
 * tiempo (perfil "horas"). La regeneración por etiqueta la pedirá el panel (api/revalidate).
 */
const HOURS = 3600;

export const getNavigation = (locale: Locale) =>
  unstable_cache(
    async () => gatePrices(locale, await getCatalogSource().getNavigation(locale)),
    ['navigation', DATA_CACHE_VERSION, locale],
    {
      revalidate: HOURS,
      tags: ['listing'],
    },
  )();
