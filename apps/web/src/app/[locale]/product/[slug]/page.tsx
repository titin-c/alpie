import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { NotFoundResponse } from '@/components/templates/NotFoundTemplate';
import { ProductTemplate } from '@/components/templates/ProductTemplate';
import { routing } from '@/i18n/routing';
import { getProductPage } from '@/lib/data/get-product-page';
import { buildBreadcrumbs } from '@/lib/seo/breadcrumbs';
import { productJsonLd } from '@/lib/seo/json-ld/product';
import { buildMetadata } from '@/lib/seo/metadata';
import { notFoundMetadata } from '@/lib/seo/not-found-metadata';
import { absoluteUrl } from '@/lib/seo/urls';
import { safeDecode } from '@/lib/routing/safe-decode';

// Fichas: ninguna se compila por adelantado (hay miles); cada una se genera la primera vez que se
// pide y queda en caché una hora (ARCHITECTURE.md §4.9).
export const revalidate = 3600;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ locale: string; slug: string }> };

async function load(params: Props['params']) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const decoded = safeDecode(slug);
  // Ficha que no existe: la página pinta la 404 (NotFoundResponse; ronda 11B), sin lanzar notFound().
  const data = decoded === null ? null : await getProductPage(locale, decoded);
  // Fichas retiradas: redirección al sucesor desde la tabla redirects (pendiente con Supabase).
  return { locale, data };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, data } = await load(params);
  if (!data) return notFoundMetadata(locale);
  // og:type "product" no existe en los metadatos de Next: se queda en "website" (11-dev, desviaciones).
  return buildMetadata({ seo: data.seo, href: { kind: 'product', slug: data.slug }, locale });
}

export default async function ProductPage({ params }: Props) {
  const { locale, data } = await load(params);
  if (!data) return <NotFoundResponse locale={locale} />;
  const url = absoluteUrl({ kind: 'product', slug: data.slug }, locale);
  const { jsonLd } = buildBreadcrumbs(data.breadcrumbs, locale, { label: data.name, url });
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: productJsonLd(data, data.seo.title, jsonLd, locale) }}
      />
      <ProductTemplate data={data} />
    </>
  );
}
