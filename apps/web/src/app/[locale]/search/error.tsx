'use client';

import { ArrowClockwise } from '@phosphor-icons/react/dist/ssr/ArrowClockwise';
import { WarningCircle } from '@phosphor-icons/react/dist/ssr/WarningCircle';
import { Button } from '@repo/ui/button';
import { Icon } from '@repo/ui/icon';
import { InlineAlert } from '@repo/ui/inline-alert';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { PageTitle } from '@/components/molecules/PageTitle';

/**
 * Error al cargar los resultados (boceto §9 b, E1): aviso largo con línea naranja y "Reintentar"
 * (secundario), como el listado y el comparador.
 */
export default function SearchError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('SearchBox');
  const tError = useTranslations('Error');
  useEffect(() => {
    // Registro para depurar (el digest enlaza con el log del servidor).
    console.error(error);
  }, [error]);
  return (
    <div className="mx-auto grid max-w-page justify-items-start gap-4 px-4 py-12 lg:px-8">
      <PageTitle size="compact">{t('searchTitle')}</PageTitle>
      <InlineAlert icon={<Icon icon={WarningCircle} />}>{t('loadError')}</InlineAlert>
      <Button
        variant="secondary"
        icon={<Icon icon={ArrowClockwise} />}
        onClick={reset}
        data-track-id="search-retry"
      >
        {tError('retry')}
      </Button>
    </div>
  );
}
