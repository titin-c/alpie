import { getCatalogSource } from '@repo/db/catalog';
import type { ContentPageData, Locale } from '@repo/db/catalog-types';
import { unstable_cache } from 'next/cache';
import { DATA_CACHE_VERSION } from './cache-version';
import { reportAmazonDisclosure, summaryAmazonOffers } from './amazon-disclosure-guard';

/** Productos que pinta una página de contenido (regalos, guía o lista), para el aviso de Amazon. */
const contentProducts = (page: ContentPageData | null) => {
  if (!page) return [];
  switch (page.kind) {
    case 'gift':
      return [...page.featured, ...page.sections.flatMap((s) => s.products)];
    case 'guide':
    case 'static':
      return page.products?.items ?? [];
    default:
      return page.products;
  }
};

/** Página de `/guias/{slug}/`: regalos, guía o lista (ARCHITECTURE.md §2). */
export const getContentPage = (locale: Locale, slug: string) =>
  unstable_cache(
    async () =>
      reportAmazonDisclosure(await getCatalogSource().getContentPage(locale, slug), (page) =>
        summaryAmazonOffers(contentProducts(page)),
      ),
    ['content', DATA_CACHE_VERSION, locale, slug],
    { revalidate: 3600, tags: ['listing'] },
  )();

/** Slugs de `/guias/` que se compilan por adelantado (pocos y muy enlazados). */
export const listContentSlugs = (locale: Locale) => getCatalogSource().listContentSlugs(locale);

/** Índice `/guias/`. */
export const getContentIndex = (locale: Locale) =>
  unstable_cache(
    () => getCatalogSource().getContentIndex(locale),
    ['content-index', DATA_CACHE_VERSION, locale],
    { revalidate: 3600, tags: ['listing'] },
  )();

/** Página de servicio ("Cómo elegimos") por su ruta, en el resolutor [...path]. */
export const getServicePage = (locale: Locale, path: string[]) =>
  unstable_cache(
    () => getCatalogSource().getServicePage(locale, path),
    ['service', DATA_CACHE_VERSION, locale, ...path],
    { revalidate: 3600 },
  )();

export const listServicePaths = (locale: Locale) => getCatalogSource().listServicePaths(locale);
