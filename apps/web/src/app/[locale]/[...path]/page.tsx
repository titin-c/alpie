import { LISTING_PAGE_SIZE } from '@repo/core/product-query/listing-query';
import type { CatalogPageData } from '@repo/db/catalog-types';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import { ListingTemplate, type ListingPagination } from '@/components/templates/ListingTemplate';
import { getPathname } from '@/i18n/navigation';
import { routing, type AppLocale } from '@/i18n/routing';
import { findRedirect } from '@/lib/data/find-redirect';
import { redirectAction } from '@/lib/data/redirect-action';
import { getCatalogPage, listPrebuiltCatalogPaths } from '@/lib/data/get-catalog-page';
import { getListingResults } from '@/lib/data/get-listing-results';
import {
  pageCount,
  pagedHref,
  pagedPath,
  pageOffset,
  parsePagedPath,
  withFirstPageContent,
} from '@/lib/listing/pagination';
import { buildBreadcrumbs } from '@/lib/seo/breadcrumbs';
import { catalogJsonLd } from '@/lib/seo/json-ld/catalog';
import { buildMetadata } from '@/lib/seo/metadata';

// Resolutor de catálogo y páginas de servicio (ARCHITECTURE.md §2 y §4.9): hubs y servicio se
// compilan (con sus páginas numeradas); el resto, la primera vez que se piden (ISR) y quedan en
// caché una hora.
export const revalidate = 3600;
export const dynamicParams = true;

type Props = { params: Promise<{ locale: string; path: string[] }> };

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const locale = params.locale as AppLocale;
  const paths = await listPrebuiltCatalogPaths(locale);
  const all: string[][] = [];
  for (const path of paths) {
    all.push(path);
    // Paginación rastreable (03 §7.2): también se compilan /pagina/2/, /pagina/3/…
    const data = await getCatalogPage(locale, path);
    const pages = data ? pageCount(data.productCount) : 1;
    for (let page = 2; page <= pages; page++) all.push(pagedPath(path, page, locale));
  }
  return all.map((path) => ({ path }));
}

type Loaded = { locale: AppLocale; data: CatalogPageData; pagination: ListingPagination };

async function load(params: Props['params']): Promise<Loaded> {
  const { locale, path } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const segments = path.map(decodeURIComponent);

  const paged = parsePagedPath(segments, locale);
  if (paged.kind === 'invalid') notFound();
  if (paged.kind === 'page') return loadPage(locale, paged.basePath, paged.page);

  const data = await getCatalogPage(locale, segments);
  if (!data) {
    // Redirección antes del 404 (03 §7.9; nunca en proxy.ts).
    const action = redirectAction(await findRedirect(locale, path.join('/')));
    if (action.kind === 'permanent') {
      permanentRedirect(
        getPathname({ href: { pathname: '/[...path]', params: { path: action.path } }, locale }),
      );
    }
    // 410: pendiente de una página propia que devuelva 410 (PENDIENTES §16); por ahora, 404.
    notFound();
  }
  return { locale, data, pagination: { page: 1, pageCount: pageCount(data.productCount) } };
}

/**
 * Página numerada `/{base}/pagina/{n}/` (03 §7.2): sus 24 productos en nuestro orden, sin filtros.
 * `/pagina/1/` redirige (308) a la URL sin número; un número mayor que el de páginas, 404.
 */
async function loadPage(locale: AppLocale, basePath: string[], page: number): Promise<Loaded> {
  const base = await getCatalogPage(locale, basePath);
  if (!base) notFound();
  if (page === 1) {
    permanentRedirect(
      getPathname({ href: { pathname: '/[...path]', params: { path: basePath } }, locale }),
    );
  }
  const pages = pageCount(base.productCount);
  if (page > pages) notFound();
  const result = await getListingResults(locale, basePath, {
    selection: {},
    sort: 'editorial',
    offset: pageOffset(page),
    limit: LISTING_PAGE_SIZE,
  });
  if (!result || result.items.length === 0) notFound();
  return {
    locale,
    // Respuesta corta, "También te puede servir" y preguntas frecuentes, solo en la página 1.
    data: withFirstPageContent({ ...base, products: result.items }, page),
    pagination: { page, pageCount: pages },
  };
}

/** Title de la página N: el de la página 1 con " – página N" (03 §7.2). */
async function pageTitle(data: CatalogPageData, pagination: ListingPagination, locale: AppLocale) {
  if (pagination.page === 1) return data.seo.title;
  const t = await getTranslations({ locale, namespace: 'Pagination' });
  return `${data.seo.title}${t('titleSuffix', { page: pagination.page })}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, data, pagination } = await load(params);
  return buildMetadata({
    seo: { ...data.seo, title: await pageTitle(data, pagination, locale) },
    // Canonical a sí misma, también en la página N (no a la 1; 03 §7.2).
    href: pagedHref(data.path, pagination.page, locale),
    locale,
  });
}

export default async function CatalogPage({ params }: Props) {
  const { locale, data, pagination } = await load(params);
  const { jsonLd } = buildBreadcrumbs(data.breadcrumbs, locale);
  const title = await pageTitle(data, pagination, locale);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: catalogJsonLd(
            data,
            title,
            jsonLd,
            locale,
            pagedHref(data.path, pagination.page, locale),
          ),
        }}
      />
      <ListingTemplate data={data} pagination={pagination} />
    </>
  );
}
