'use client';

import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { Button } from '@repo/ui/button';
import { StatusMessage } from '@/components/molecules/StatusMessage';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('Error');
  useEffect(() => {
    // Registro para depurar (el digest enlaza con el log del servidor).
    console.error(error);
  }, [error]);
  return (
    <StatusMessage title={t('title')} text={t('text')}>
      <div>
        <Button variant="primary" onClick={reset} data-track-id="error-retry">
          {t('retry')}
        </Button>
      </div>
    </StatusMessage>
  );
}
