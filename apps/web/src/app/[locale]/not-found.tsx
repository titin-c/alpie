import { brand } from '@repo/brand/brand';
import { textLinkClassName } from '@repo/ui/text-link';
import { getLocale, getTranslations } from 'next-intl/server';
import { SearchField } from '@/components/atoms/SearchField';
import { StatusMessage } from '@/components/molecules/StatusMessage';
import { EntryLinks } from '@/components/organisms/EntryLinks';
import { Link, getPathname } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { getHomePage } from '@/lib/data/get-home-page';

/**
 * Página no encontrada (boceto §12; usuario, 12-12-2026, 6 A): título, texto, buscador (envía a
 * /buscar/), los tres accesos de la portada (mismo componente) e "Inicio".
 */
export default async function NotFound() {
  const locale = (await getLocale()) as AppLocale;
  const [t, tHeader, tCommon, home] = await Promise.all([
    getTranslations('NotFound'),
    getTranslations('SiteHeader'),
    getTranslations('Common'),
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
      {/* F-04 (12-testing): la 404 no tenía <title> (WCAG 2.4.2). React lo sube al <head>. */}
      <title>{`${t('title')} | ${brand.name}`}</title>
      <SearchField
        id="not-found-search"
        action={getPathname({ href: '/search', locale })}
        label={tHeader('searchLabel', { brand: brand.name })}
        placeholder={tHeader('searchPlaceholder')}
      />
    </StatusMessage>
  );
}
