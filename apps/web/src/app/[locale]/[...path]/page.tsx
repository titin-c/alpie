import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { ListingTemplate } from '@/components/templates/ListingTemplate';
import { getPathname } from '@/i18n/navigation';
import { routing, type AppLocale } from '@/i18n/routing';
import { findRedirect } from '@/lib/data/find-redirect';
import { getCatalogPage, listPrebuiltCatalogPaths } from '@/lib/data/get-catalog-page';
import { buildBreadcrumbs } from '@/lib/seo/breadcrumbs';
import { catalogJsonLd } from '@/lib/seo/json-ld/catalog';
import { buildMetadata } from '@/lib/seo/metadata';

// Resolutor de catálogo y páginas de servicio (ARCHITECTURE.md §2 y §4.9): hubs y servicio se
// compilan; el resto, la primera vez que se piden (ISR) y quedan en caché una hora.
export const revalidate = 3600;
export const dynamicParams = true;

type Props = { params: Promise<{ locale: string; path: string[] }> };

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const locale = params.locale as AppLocale;
  const paths = await listPrebuiltCatalogPaths(locale);
  return paths.map((path) => ({ path }));
}

async function load(params: Props['params']) {
  const { locale, path } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const data = await getCatalogPage(locale, path.map(decodeURIComponent));
  if (!data) {
    // Redirección antes del 404 (03 §7.9; nunca en proxy.ts).
    const found = await findRedirect(locale, path.join('/'));
    if (found && found.statusCode !== 410) {
      const target = getPathname({
        href: { pathname: '/[...path]', params: { path: found.toPath.split('/') } },
        locale,
      });
      if (found.statusCode === 301) permanentRedirect(target);
      redirect(target);
    }
    // 410: pendiente de una página propia que devuelva 410 (PENDIENTES §16); por ahora, 404.
    notFound();
  }
  return { locale, data };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, data } = await load(params);
  return buildMetadata({ seo: data.seo, href: { kind: 'path', path: data.path }, locale });
}

export default async function CatalogPage({ params }: Props) {
  const { locale, data } = await load(params);
  const { jsonLd } = buildBreadcrumbs(data.breadcrumbs, locale);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: catalogJsonLd(data, data.seo.title, jsonLd, locale) }}
      />
      <ListingTemplate data={data} />
    </>
  );
}
