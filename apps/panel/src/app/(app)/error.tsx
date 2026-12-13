'use client';

import { Button } from '@repo/ui/button';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { PageTitle } from '@/components/atoms/PageTitle';

/** Error al cargar una pantalla (09b §9.3): explicarlo y dejar reintentar. */
export default function PanelError({ error, reset }: { error: Error; reset: () => void }) {
  const t = useTranslations('Errors');
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div role="alert" className="flex max-w-measure flex-col gap-4">
      <PageTitle>{t('title')}</PageTitle>
      <p className="m-0 text-md">{t('body')}</p>
      <Button variant="secondary" size="md" className="self-start" onClick={reset}>
        {t('retry')}
      </Button>
    </div>
  );
}
