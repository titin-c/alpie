import { brand } from '@repo/brand/brand';
import { getLocale, getTranslations } from 'next-intl/server';
import { NotFoundTemplate } from '@/components/templates/NotFoundTemplate';
import type { AppLocale } from '@/i18n/routing';

/**
 * Límite 404 de la web (boceto §12). En el servidor casi nunca se pinta: las páginas devuelven
 * `NotFoundResponse` (HTML completo; ronda 11B). Lo usa el navegador al navegar a una página que no
 * existe y al hidratar una `NotFoundResponse`, con la misma plantilla.
 */
export default async function NotFound() {
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations({ locale, namespace: 'NotFound' });
  return (
    <>
      {/* F-04 (12-testing): la 404 no tenía <title> (WCAG 2.4.2). React lo sube al <head>. */}
      <title>{`${t('title')} | ${brand.name}`}</title>
      <NotFoundTemplate locale={locale} />
    </>
  );
}
