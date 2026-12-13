import { buttonClassName } from '@repo/ui/button';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { PageTitle } from '@/components/atoms/PageTitle';

export default async function PanelNotFound() {
  const t = await getTranslations('Errors');
  return (
    <div className="flex flex-col gap-4">
      <PageTitle>{t('notFoundTitle')}</PageTitle>
      <Link
        href="/"
        className={buttonClassName({ variant: 'secondary', size: 'md', className: 'self-start' })}
      >
        {t('home')}
      </Link>
    </div>
  );
}
