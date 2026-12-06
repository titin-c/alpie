import { getCatalogSource } from '@repo/db/catalog';
import type { Locale } from '@repo/db/catalog-types';
import { unstable_cache } from 'next/cache';

/** Redirección de una ruta que no existe; solo la llaman los resolutores antes del 404 (§4.9). */
export const findRedirect = (locale: Locale, path: string) =>
  unstable_cache(() => getCatalogSource().findRedirect(locale, path), ['redirect', locale, path], {
    revalidate: 86400,
    tags: ['redirects'],
  })();
