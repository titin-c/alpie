import { getCatalogSource } from '@repo/db/catalog';
import type { Locale } from '@repo/db/catalog-types';
import { unstable_cache } from 'next/cache';
import { DATA_CACHE_VERSION } from './cache-version';
import { withoutPriceFeatures } from './price-gate';

/**
 * ¿Hay precios válidos en la web? (usuario, 14-12-2026, opción A; ver price-gate.ts). En la caché
 * con la etiqueta `listing`: la revalidan el importador y la tarea horaria, así que las piezas de
 * precio vuelven solas cuando llegue el primer precio válido.
 */
export const getPriceCoverage = (locale: Locale) =>
  unstable_cache(
    () => getCatalogSource().getPriceCoverage(locale),
    ['price-coverage', DATA_CACHE_VERSION, locale],
    { revalidate: 3600, tags: ['listing'] },
  )();

/** Datos de una página sin lo que depende del precio, si aún no hay precios válidos. */
export async function gatePrices<T>(locale: Locale, data: T): Promise<T> {
  return withoutPriceFeatures(data, await getPriceCoverage(locale));
}
