import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { routing, type AppLocale } from '@/i18n/routing';
import { buildMetadata } from '@/lib/seo/metadata';
import type { LegalDocKey } from './documents';

const SLUGS: Record<LegalDocKey, string> = {
  legalNotice: 'aviso-legal',
  privacy: 'privacidad',
  cookies: 'cookies',
};

/** Idioma de la URL de un texto legal (404 si no es uno activo). */
export async function legalLocale(params: Promise<{ locale: string }>): Promise<AppLocale> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return locale;
}

/** Metadatos de un texto legal: noindex, follow (03 §7, "Legales"). */
export async function legalMetadata(
  doc: LegalDocKey,
  params: Promise<{ locale: string }>,
): Promise<Metadata> {
  const locale = await legalLocale(params);
  const t = await getTranslations({ locale, namespace: 'Legal' });
  return buildMetadata({
    seo: { title: t(`${doc}.title`), description: t(`${doc}.description`), noindex: true },
    href: { kind: 'path', path: [SLUGS[doc]] },
    locale,
  });
}
