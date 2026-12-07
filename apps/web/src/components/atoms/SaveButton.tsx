'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';
import { Heart } from '@phosphor-icons/react/dist/ssr/Heart';
import { Icon } from '@repo/ui/icon';
import { IconButton } from '@repo/ui/icon-button';
import { trackId } from '@/lib/analytics/track-id';
import { useSavedItem } from '@/hooks/use-saved-list';
import { SAVE_TOGGLE_EVENT, SaveMessage, type SaveToggleDetail } from './SaveMessage';

type SaveButtonProps = {
  productId: string;
  productName: string;
  /**
   * Ficha: el mensaje va aparte, visible (SaveMessage con este mismo `messageSource`) y el nombre es
   * corto. Sin él (filas), el mensaje va dentro y solo lo oyen los lectores de pantalla.
   */
  messageSource?: string;
};

/**
 * Guardar (06 §7.4): corazón de 24 px en botón de 44 px, aria-pressed; contorno negro y relleno
 * naranja al pulsarlo (CLAUDE.md). Lista guardada en el dispositivo (fase 1, /mi-lista/).
 */
export function SaveButton({ productId, productName, messageSource }: SaveButtonProps) {
  const t = useTranslations('SaveButton');
  const [saved, setSaved] = useSavedItem(productId);
  const ownSource = useId();
  const source = messageSource ?? ownSource;

  const toggle = () => {
    const next = !saved;
    setSaved(next);
    window.dispatchEvent(
      new CustomEvent<SaveToggleDetail>(SAVE_TOGGLE_EVENT, {
        detail: { source, productId, saved: next },
      }),
    );
  };

  return (
    <div className="flex flex-col items-end">
      <IconButton
        label={messageSource ? t('saveShort') : t('save', { product: productName })}
        aria-pressed={saved}
        onClick={toggle}
        data-track-id={trackId(saved ? 'unsave' : 'save', productId)}
      >
        {/* El color va en el icono: en el botón lo pisaba su text-text (corazón negro al guardar). */}
        <Icon icon={Heart} size="lg" filled={saved} className={saved ? 'text-saved' : undefined} />
      </IconButton>
      {!messageSource && <SaveMessage productId={productId} source={source} />}
    </div>
  );
}
