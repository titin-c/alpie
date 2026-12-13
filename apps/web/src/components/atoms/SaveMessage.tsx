'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { cx } from '@repo/ui/cx';
import { trackId } from '@/lib/analytics/track-id';
import { useSavedItem } from '@/hooks/use-saved-list';

/** Evento que lanza SaveButton al pulsarlo; SaveMessage lo escucha (mismo `source`). */
export const SAVE_TOGGLE_EVENT = 'my-list-toggle';
export type SaveToggleDetail = { source: string; productId: string; saved: boolean };

type SaveMessageProps = {
  productId: string;
  /** Identifica el corazón que lo dispara: solo responde a ese botón. */
  source: string;
  /** Visible en pantalla (ficha) o solo para lectores de pantalla (filas, sin sitio). */
  visible?: boolean;
  className?: string;
};

/**
 * "Guardado en tu lista. Deshacer" / "Quitado de tu lista" en región de estado, sin desaparecer solo
 * (06 §7.4). En la ficha va visible bajo las etiquetas, sin empujar el título (usuario, 07-12-2026,
 * pregunta 2 de 12-testing); en filas, solo para lectores de pantalla y sin "Deshacer" (el corazón
 * deshace).
 */
export function SaveMessage({ productId, source, visible = false, className }: SaveMessageProps) {
  const t = useTranslations('SaveButton');
  const [, setSaved] = useSavedItem(productId);
  const [message, setMessage] = useState<'saved' | 'removed' | null>(null);

  useEffect(() => {
    const onToggle = (event: Event) => {
      const detail = (event as CustomEvent<SaveToggleDetail>).detail;
      if (detail.source === source && detail.productId === productId) {
        setMessage(detail.saved ? 'saved' : 'removed');
      }
    };
    window.addEventListener(SAVE_TOGGLE_EVENT, onToggle);
    return () => window.removeEventListener(SAVE_TOGGLE_EVENT, onToggle);
  }, [productId, source]);

  return (
    <p role="status" className={cx('m-0 text-xs', !visible && 'sr-only', className)}>
      {message && (
        <>
          {t(message)}{' '}
          {/* Sin botón invisible en las filas (14-accessibility B3, usuario 13-12-2026, 2 A): el
              corazón, con aria-pressed, ya deshace al pulsarlo otra vez. En la ficha, visible. */}
          {message === 'saved' && visible && (
            <button
              type="button"
              className="link-underline"
              data-track-id={trackId('save-undo', productId)}
              onClick={() => {
                setSaved(false);
                setMessage('removed');
              }}
            >
              {t('undo')}
            </button>
          )}
        </>
      )}
    </p>
  );
}
