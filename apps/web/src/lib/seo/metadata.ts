import { brand } from '@repo/brand/brand';
import type { Href, SeoData } from '@repo/db/catalog-types';
import type { Metadata } from 'next';
import type { AppLocale } from '@/i18n/routing';
import { ogLocale } from '@/i18n/routing';
import { absoluteUrl } from './urls';

/**
 * Metadatos de una página (03 §7.4): title con " | {marca}", description, canonical absoluto a sí
 * misma, robots según la indexación calculada, Open Graph y Twitter. Nunca precios.
 */
export function buildMetadata({
  seo,
  href,
  locale,
  ogType = 'website',
  titleIsComplete = false,
}: {
  seo: SeoData;
  href: Href;
  locale: AppLocale;
  ogType?: 'website' | 'article';
  /** La portada ya lleva la marca delante (03 §7.4): "{marca}: …". */
  titleIsComplete?: boolean;
}): Metadata {
  const url = absoluteUrl(href, locale);
  const title = titleIsComplete ? seo.title : `${seo.title} | ${brand.name}`;
  return {
    title: { absolute: title },
    description: seo.description,
    alternates: { canonical: url },
    robots: seo.noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type: ogType,
      siteName: brand.name,
      title,
      description: seo.description,
      url,
      locale: ogLocale[locale],
    },
    twitter: { card: 'summary_large_image', title, description: seo.description },
  };
}
