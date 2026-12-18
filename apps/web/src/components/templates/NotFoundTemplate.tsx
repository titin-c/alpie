import { brand } from '@repo/brand/brand';
import { textLinkClassName } from '@repo/ui/text-link';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { SearchField } from '@/components/atoms/SearchField';
import { StatusMessage } from '@/components/molecules/StatusMessage';
import { EntryLinks } from '@/components/organisms/EntryLinks';
import { Link, getPathname } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { getHomePage } from '@/lib/data/get-home-page';

/**
 * Página no encontrada (boceto §12; usuario, 12-12-2026, 6 A): título, texto, buscador (envía a
 * /buscar/), los tres accesos de la portada (mismo componente) e "Inicio". La pintan
 * `[locale]/not-found.tsx` y `NotFoundResponse`.
 */
export async function NotFoundTemplate({ locale }: { locale: AppLocale }) {
  const [t, tHeader, tCommon, home] = await Promise.all([
    getTranslations({ locale, namespace: 'NotFound' }),
    getTranslations({ locale, namespace: 'SiteHeader' }),
    getTranslations({ locale, namespace: 'Common' }),
    getHomePage(locale),
  ]);
  return (
    <StatusMessage
      title={t('title')}
      text={t('text')}
      after={
        <>
          <EntryLinks items={home.entryLinks} flush />
          <Link
            href="/"
            className={textLinkClassName({ standalone: true, className: 'mt-4' })}
            data-track-id="not-found-home"
          >
            {tCommon('home')}
          </Link>
        </>
      }
    >
      <SearchField
        id="not-found-search"
        action={getPathname({ href: '/search', locale })}
        label={tHeader('searchLabel', { brand: brand.name })}
        placeholder={tHeader('searchPlaceholder')}
      />
    </StatusMessage>
  );
}

/** Lanza el 404 de Next (estado HTTP 404 y `<meta name="robots" content="noindex">`). */
function NotFoundStatus(): never {
  notFound();
}

/**
 * Respuesta 404 completa desde una página (17-qa M3, 16-wpo M1; ronda 11B).
 *
 * Por qué no basta `notFound()`: en Next 16.5, si una página lo lanza durante el pintado en el
 * servidor, el error sube hasta la raíz y el HTML sale vacío (`<html id="__next_error__">`); la 404
 * solo aparece después con JavaScript. Pasa también en una aplicación mínima, con o sin
 * `not-found.tsx` propio, `global-not-found` o sin layout raíz (probado en la ronda 11B).
 *
 * Aquí la página pinta la 404 ella misma (cabecera, mensaje, enlaces y pie salen en el HTML) y lanza
 * `notFound()` dentro de un `Suspense` sin contenido de espera: el error queda dentro de ese límite,
 * Next pone igualmente el estado 404 y el noindex, y en el navegador el límite de
 * `[locale]/not-found.tsx` pinta la misma plantilla. Quien la usa no debe lanzar `notFound()` en
 * `generateMetadata` (el HTML volvería a salir vacío): ver `notFoundMetadata`.
 */
export function NotFoundResponse({ locale }: { locale: AppLocale }) {
  return (
    <>
      <NotFoundTemplate locale={locale} />
      <Suspense fallback={null}>
        <NotFoundStatus />
      </Suspense>
    </>
  );
}
