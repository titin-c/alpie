import { brandFont } from '@repo/brand/fonts';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { CookieBanner } from '@/components/organisms/cookie-banner/CookieBanner';
import { CookiePanel } from '@/components/organisms/cookie-banner/CookiePanel';
import { SiteFooter } from '@/components/organisms/SiteFooter';
import { SiteHeader } from '@/components/organisms/SiteHeader';
import { env } from '@/env';
import { consentScript } from '@/lib/analytics/consent-script';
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
    // suppressHydrationWarning: el script del consentimiento añade a <html> la clase que muestra el
    // banner antes de que React hidrate (solo afecta a este elemento, no a sus hijos).
    <html lang={htmlLang[locale]} className={brandFont.variable} suppressHydrationWarning>
      <body>
        {/* Consentimiento y GA4 (ARCHITECTURE.md §4.6): lo primero del <body>, antes de pintar nada y de
            cualquier cosa de Google. En el <head> no llegaba al HTML de la 404 servida bajo demanda. Va como
            HTML dentro de un div: el navegador lo ejecuta al leer la página, y React no avisa de "script
            dentro de un componente" cuando pinta la 404 en el cliente (next dev). */}
        <div
          hidden
          dangerouslySetInnerHTML={{
            __html: `<script>${consentScript(env.gaMeasurementId)}</script>`,
          }}
        />
        <ClientMessages>
          {/* Primero en el orden del documento (boceto §13): no modal, sin trampa de foco. */}
          <CookieBanner />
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
          <CookiePanel />
        </ClientMessages>
      </body>
    </html>
  );
}
