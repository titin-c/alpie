import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import type { AppLocale } from '@/i18n/routing';
import { withBrand } from './metadata';

/**
 * Metadatos de la 404 que pinta una página (`NotFoundResponse`; ronda 11B): el title de la 404.
 * `generateMetadata` no puede lanzar `notFound()`: el HTML de la 404 saldría vacío.
 */
export async function notFoundMetadata(locale: AppLocale): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'NotFound' });
  // El noindex lo pone Next con el estado 404 (<meta name="robots" content="noindex">).
  return { title: { absolute: withBrand(t('title')) } };
}
