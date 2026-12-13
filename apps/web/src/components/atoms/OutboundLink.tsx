'use client';

import { ArrowSquareOut } from '@phosphor-icons/react/dist/ssr/ArrowSquareOut';
import { ButtonContent, buttonClassName } from '@repo/ui/button';
import { Icon } from '@repo/ui/icon';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { trackId } from '@/lib/analytics/track-id';

/** Tiempo que el botón queda en "Abriendo la tienda…" (06 §7.4 FilaOferta; boceto: 2 s). */
const OPENING_MS = 2000;

type OutboundLinkProps = {
  offerId: string;
  /** "Ver en la tienda" / "Ver en Amazon". */
  label: string;
  storeName: string;
  primary: boolean;
  /** Tamaño del botón: lg en la tabla de ofertas; md (compacto) en el comparador. */
  size?: 'lg' | 'md';
  /** Texto oculto tras el nombre visible; por defecto ": {tienda}" (el comparador añade el producto). */
  srLabel?: string;
};

/**
 * Salida a tienda (06 §7.4 FilaOferta; 03 §7.8): enlace con forma de botón a /ir/{oferta}/, en
 * pestaña nueva avisada ("(se abre en otra pestaña)" oculto + icono de salida) y
 * rel="sponsored nofollow noopener" (noopener explícito, 13-security B-7; sin noreferrer, que
 * cortaría la afiliación). Al pulsar, 2 s desactivado con "Abriendo la tienda…", anunciado.
 */
export function OutboundLink({
  offerId,
  label,
  storeName,
  primary,
  size = 'lg',
  srLabel,
}: OutboundLinkProps) {
  const t = useTranslations('Product');
  const tCommon = useTranslations('Common');
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    if (!opening) return;
    const timer = setTimeout(() => setOpening(false), OPENING_MS);
    return () => clearTimeout(timer);
  }, [opening]);

  return (
    <>
      <a
        href={`/ir/${offerId}/`}
        target="_blank"
        rel="sponsored nofollow noopener"
        aria-disabled={opening || undefined}
        onClick={() => setOpening(true)}
        data-track-id={trackId('offer-outbound', offerId)}
        className={buttonClassName({
          variant: primary ? 'primary' : 'secondary',
          size,
          block: true,
        })}
      >
        <ButtonContent icon={<Icon icon={ArrowSquareOut} />}>
          {opening ? t('opening') : label}
          <span className="sr-only">
            {srLabel ?? t('storeSr', { store: storeName })} {tCommon('opensInNewTab')}
          </span>
        </ButtonContent>
      </a>
      <span role="status" className="sr-only">
        {opening ? t('opening') : ''}
      </span>
    </>
  );
}
