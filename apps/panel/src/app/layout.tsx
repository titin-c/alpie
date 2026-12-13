import { brand } from '@repo/brand/brand';
import { brandFont } from '@repo/brand/fonts';
import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: { default: `Panel | ${brand.name}`, template: `%s | Panel | ${brand.name}` },
  robots: { index: false, follow: false },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const t = await getTranslations('Common');
  // Al navegador solo viajan los textos de la pantalla de error (única isla con textos).
  const { Errors } = await getMessages();
  return (
    <html lang="es-ES" className={brandFont.variable}>
      <body>
        <a
          href="#contenido"
          className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:left-2 focus-visible:top-2 focus-visible:bg-background focus-visible:p-2"
        >
          {t('skipToContent')}
        </a>
        <NextIntlClientProvider messages={{ Errors }}>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
