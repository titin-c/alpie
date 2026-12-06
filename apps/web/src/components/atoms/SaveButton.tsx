'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Heart } from '@phosphor-icons/react/dist/ssr/Heart';
import { Icon } from '@repo/ui/icon';
import { IconButton } from '@repo/ui/icon-button';
import { cx } from '@repo/ui/cx';
import { trackId } from '@/lib/analytics/track-id';
import { useSavedItem } from '@/hooks/use-saved-list';

type SaveButtonProps = {
  productId: string;
  productName: string;
  /** Mensaje visible bajo el botón (ficha); en filas, solo para lectores de pantalla. */
  visibleMessage?: boolean;
};

/**
 * Guardar (06 §7.4): corazón de 24 px en botón de 44 px, aria-pressed; contorno negro y relleno
 * naranja al pulsarlo (CLAUDE.md). Mensaje "Guardado en tu lista. Deshacer" en región de estado,
 * sin desaparecer solo. Lista guardada en el dispositivo (fase 1, /mi-lista/).
 */
export function SaveButton({ productId, productName, visibleMessage = false }: SaveButtonProps) {
  const t = useTranslations('SaveButton');
  const [saved, setSaved] = useSavedItem(productId);
  const [message, setMessage] = useState<'saved' | 'removed' | null>(null);

  const toggle = (next: boolean) => {
    setSaved(next);
    setMessage(next ? 'saved' : 'removed');
  };

  return (
    <div className="flex flex-col items-end">
      <IconButton
        label={visibleMessage ? t('saveShort') : t('save', { product: productName })}
        aria-pressed={saved}
        onClick={() => toggle(!saved)}
        data-track-id={trackId(saved ? 'unsave' : 'save', productId)}
        className={cx(saved ? 'text-saved' : 'text-text')}
      >
        <Icon icon={Heart} size="lg" filled={saved} />
      </IconButton>
      <p role="status" className={cx('m-0 text-xs', !visibleMessage && 'sr-only')}>
        {message && (
          <>
            {t(message)}{' '}
            {message === 'saved' && (
              <button
                type="button"
                className="link-underline"
                data-track-id={trackId('save-undo', productId)}
                onClick={() => toggle(false)}
              >
                {t('undo')}
              </button>
            )}
          </>
        )}
      </p>
    </div>
  );
}
