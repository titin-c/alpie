import { brandFont } from '@repo/brand/fonts';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/organisms/SiteFooter';
import { SiteHeader } from '@/components/organisms/SiteHeader';
import { env } from '@/env';
import { getNavigation } from '@/lib/data/get-navigation';
import { ClientMessages } from '@/i18n/client-messages';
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

  const [navigation, t] = await Promise.all([getNavigation(locale), getTranslations('Common')]);

  return (
    <html lang={htmlLang[locale]} className={brandFont.variable}>
      <body>
        <ClientMessages>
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
        </ClientMessages>
      </body>
    </html>
  );
}
