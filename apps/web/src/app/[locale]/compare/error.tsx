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
 * Error al cargar el comparador (08-ui, EstadoError): aviso largo "No hemos podido cargar la
 * comparación. Inténtalo de nuevo." + "Reintentar" (secundario, como en el listado).
 */
export default function CompareError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('Compare');
  const tError = useTranslations('Error');
  useEffect(() => {
    // Registro para depurar (el digest enlaza con el log del servidor).
    console.error(error);
  }, [error]);
  return (
    <div className="mx-auto grid max-w-page justify-items-start gap-4 px-4 py-12 lg:px-8">
      <PageTitle size="compact">{t('compare')}</PageTitle>
      <InlineAlert icon={<Icon icon={WarningCircle} />}>{t('loadError')}</InlineAlert>
      <Button
        variant="secondary"
        icon={<Icon icon={ArrowClockwise} />}
        onClick={reset}
        data-track-id="compare-retry"
      >
        {tError('retry')}
      </Button>
    </div>
  );
}
