import { useLocale, useTranslations } from 'next-intl';
import { brand } from '@repo/brand/brand';
import { textLinkClassName } from '@repo/ui/text-link';
import { SearchField } from '@/components/atoms/SearchField';
import { StatusMessage } from '@/components/molecules/StatusMessage';
import { Link, getPathname } from '@/i18n/navigation';

export default function NotFound() {
  const t = useTranslations('NotFound');
  const tHeader = useTranslations('SiteHeader');
  const tCommon = useTranslations('Common');
  const locale = useLocale();
  return (
    <StatusMessage title={t('title')} text={t('text')}>
      {/* F-04 (12-testing): la 404 no tenía <title> (WCAG 2.4.2). React lo sube al <head>. */}
      <title>{`${t('title')} | ${brand.name}`}</title>
      <SearchField
        id="not-found-search"
        action={getPathname({ href: '/search', locale })}
        label={tHeader('searchLabel', { brand: brand.name })}
        placeholder={tHeader('searchPlaceholder')}
      />
      <Link
        href="/"
        className={textLinkClassName({ standalone: true })}
        data-track-id="not-found-home"
      >
        {tCommon('home')}
      </Link>
    </StatusMessage>
  );
}
