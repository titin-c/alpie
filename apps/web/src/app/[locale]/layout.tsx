import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { SiteDocument } from '@/components/templates/SiteDocument';
import { env } from '@/env';
import { routing } from '@/i18n/routing';

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/**
 * Layout de la web pública (ARCHITECTURE.md §2): idioma de la URL y documento (`SiteDocument`:
 * <html lang>, fuente, SiteHeader y SiteFooter). No lee cookies ni cabeceras (§4.9): las páginas
 * salen de la caché.
 */
export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return <SiteDocument locale={locale}>{children}</SiteDocument>;
}
