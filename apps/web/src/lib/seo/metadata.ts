import { brand } from '@repo/brand/brand';
import { fullTitle } from '@repo/core/content/title';
import type { Href, SeoData } from '@repo/db/catalog-types';
import type { Metadata } from 'next';
import type { AppLocale } from '@/i18n/routing';
import { ogLocale } from '@/i18n/routing';
import { env } from '@/env';
import { absoluteUrl } from './urls';

/** Imagen para compartir generada por nosotros (app/og.png/route.tsx; 03 §7.4, 15-seo M3). */
export const shareImage = { width: 1200, height: 630, alt: brand.name } as const;
const shareImageUrl = () => `${env.siteUrl}/og.png`;

/**
 * Title completo (03 §7.4 y §14.4): principal delante y " | {marca}" al final, en todas las páginas.
 * La regla vive en @repo/core/content/title (la usa también el aviso de title largo del panel).
 */
export function withBrand(title: string): string {
  return fullTitle(title, brand.name);
}

/**
 * Metadatos de una página (03 §7.4): title con " | {marca}", description, canonical absoluto a sí
 * misma, robots según la indexación calculada, Open Graph y Twitter. Nunca precios.
 */
export function buildMetadata({
  seo,
  href,
  locale,
  ogType = 'website',
}: {
  seo: SeoData;
  href: Href;
  locale: AppLocale;
  ogType?: 'website' | 'article';
}): Metadata {
  const url = absoluteUrl(href, locale);
  const title = withBrand(seo.title);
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
      images: [{ url: shareImageUrl(), ...shareImage }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: seo.description,
      images: [shareImageUrl()],
    },
  };
}
