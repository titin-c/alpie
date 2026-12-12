'use client';

import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { Button } from '@repo/ui/button';
import { textLinkClassName } from '@repo/ui/text-link';
import { Link } from '@/i18n/navigation';
import { StatusMessage } from '@/components/molecules/StatusMessage';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('Error');
  const tCommon = useTranslations('Common');
  useEffect(() => {
    // Registro para depurar (el digest enlaza con el log del servidor).
    console.error(error);
  }, [error]);
  return (
    <StatusMessage title={t('title')} text={t('text')}>
      {/* Boceto §12: "Reintentar" (primario) e "Inicio". */}
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="primary" onClick={reset} data-track-id="error-retry">
          {t('retry')}
        </Button>
        <Link
          href="/"
          className={textLinkClassName({ standalone: true })}
          data-track-id="error-home"
        >
          {tCommon('home')}
        </Link>
      </div>
    </StatusMessage>
  );
}
