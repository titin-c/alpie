import { brandFont } from '@repo/brand/fonts';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/organisms/SiteFooter';
import { SiteHeader } from '@/components/organisms/SiteHeader';
import { env } from '@/env';
import { getNavigation } from '@/lib/data/get-navigation';
import { htmlLang, routing } from '@/i18n/routing';
import '@/styles/globals.css';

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

/** Textos que necesitan los componentes de cliente (el resto se queda en el servidor). */
const CLIENT_NAMESPACES = [
  'Common',
  'Price',
  'SizeKind',
  'SaveButton',
  'Error',
  'Listing',
  'SharePanel',
] as const;

/**
 * Layout de la web pública (ARCHITECTURE.md §2): <html lang>, fuente, SiteHeader y SiteFooter.
 * No lee cookies ni cabeceras (§4.9): las páginas salen de la caché.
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

  const [navigation, messages, t] = await Promise.all([
    getNavigation(locale),
    getMessages(),
    getTranslations('Common'),
  ]);
  const clientMessages = Object.fromEntries(
    CLIENT_NAMESPACES.map((ns) => [ns, (messages as Record<string, unknown>)[ns]]),
  );

  return (
    <html lang={htmlLang[locale]} className={brandFont.variable}>
      <body>
        <NextIntlClientProvider locale={locale} messages={clientMessages}>
          <a
            href="#content"
            data-track-id="skip-to-content"
            className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-(--z-tooltip) focus:bg-background focus:p-3 focus:text-text"
          >
            {t('skipToContent')}
          </a>
          <SiteHeader locale={locale} menu={navigation.menu} />
          <main id="content" tabIndex={-1} className="focus:outline-none">
            {children}
          </main>
          <SiteFooter columns={navigation.footerColumns} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
