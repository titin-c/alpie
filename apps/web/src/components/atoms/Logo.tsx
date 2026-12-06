import { brand } from '@repo/brand/brand';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

/** Logo (06 §6): solo el nombre configurado, en texto; 600, caja normal, −0,03 em; 20/24 px. */
export async function Logo() {
  const t = await getTranslations('Logo');
  return (
    <Link
      href="/"
      data-track-id="header-logo"
      className="inline-flex min-h-touch items-center text-title-sm font-semibold tracking-logo text-current no-underline lg:text-title-md"
    >
      {brand.name}
      <span className="sr-only">{t('homeSuffix')}</span>
    </Link>
  );
}
