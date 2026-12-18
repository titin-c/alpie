import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { NotFoundResponse } from '@/components/templates/NotFoundTemplate';
import { routing } from '@/i18n/routing';
import { notFoundMetadata } from '@/lib/seo/not-found-metadata';

/**
 * 404 completa para lo que el proxy rechaza antes de llegar a las rutas: direcciones con la
 * codificación rota (`/producto/%E0%A4%A/`; 13-security B-1, 17-qa B1). `proxy.ts` reescribe aquí
 * (sin redirigir: la dirección del navegador no cambia). Sale compilada, con estado 404 y noindex.
 */
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return notFoundMetadata(locale);
}

export default async function NotFoundPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return <NotFoundResponse locale={locale} />;
}
