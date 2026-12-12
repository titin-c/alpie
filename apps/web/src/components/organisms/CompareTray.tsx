'use client';

import { ArrowsLeftRight } from '@phosphor-icons/react/dist/ssr/ArrowsLeftRight';
import { Button } from '@repo/ui/button';
import { Icon } from '@repo/ui/icon';
import { ActionLink } from '@repo/ui/text-link';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef } from 'react';

/** Máximo de productos en el comparador (CLAUDE.md: hasta 3 del mismo tipo). */
export const COMPARE_MAX = 3;

type CompareTrayProps = {
  count: number;
  /** Mensaje de estado (qué falta, el máximo, el mismo tipo); se anuncia sin mover el foco. */
  message: string;
  onCompare: () => void;
  /** "Quitar todos": vacía la bandeja (PENDIENTES §18.7). */
  onClear: () => void;
  /** Tras "Quitar todos": "Deshacer" en la línea de estado devuelve lo quitado. */
  onUndo?: () => void;
};

/**
 * Bandeja de comparar (08-ui §7.4 BandejaComparar; boceto .capa-inferior): capa fija abajo, blanca,
 * con línea negra arriba, "Comparar (n de 3)" y el botón "Comparar" (desactivado con menos de 2) y
 * una línea de estado. Mientras se ve, la página reserva su alto abajo (base.css, data-bottom-layer)
 * para no tapar el final ni el pie. Región con nombre; entra desde abajo (sin movimiento si se pide
 * reducirlo).
 * "Quitar todos" (usuario, 08-12-2026, §18.7; mismo texto y aspecto que en Filtrar) vacía la bandeja
 * con el patrón de Guardar y del comparador: la bandeja sigue a la vista con "Quitados de la
 * comparación. Deshacer" en la línea de estado, sin desaparecer sola, hasta que se marque otro
 * producto. El foco pasa a "Deshacer" (el botón pulsado desaparece) y, al deshacer, vuelve a
 * "Quitar todos".
 */
export function CompareTray({ count, message, onCompare, onClear, onUndo }: CompareTrayProps) {
  const t = useTranslations('Compare');
  const titleId = useId();
  const tray = useRef<HTMLElement>(null);
  const clearButton = useRef<HTMLButtonElement>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  // A dónde va el foco tras pintar (el botón pulsado deja de existir).
  const focusNext = useRef<'undo' | 'clear' | null>(null);
  useEffect(() => {
    if (focusNext.current === 'undo' && undoButton.current) undoButton.current.focus();
    if (focusNext.current === 'clear' && clearButton.current) clearButton.current.focus();
    focusNext.current = null;
  });

  // Alto real de la bandeja → --bottom-layer-height (lo usa el relleno inferior de la página).
  useEffect(() => {
    const element = tray.current;
    if (!element) return;
    const root = document.documentElement;
    const update = () =>
      root.style.setProperty('--bottom-layer-height', `${element.offsetHeight}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--bottom-layer-height');
    };
  }, []);

  return (
    <section
      ref={tray}
      data-bottom-layer
      aria-labelledby={titleId}
      className="fixed inset-x-0 bottom-0 z-(--z-bottom-sheet) border-t border-text bg-background px-4 py-3 transition-transform motion-slow starting:translate-y-full lg:px-8"
    >
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 id={titleId} className="m-0 text-md font-semibold">
          {t('trayTitle', { count, max: COMPARE_MAX })}
        </h2>
        <div className="flex items-center gap-4">
          {count > 0 && (
            <ActionLink
              ref={clearButton}
              size="sm"
              onClick={() => {
                focusNext.current = 'undo';
                onClear();
              }}
              data-track-id="compare-clear"
            >
              {t('clearAll')}
            </ActionLink>
          )}
          <Button
            variant="primary"
            size="md"
            aria-disabled={count < 2 || undefined}
            icon={<Icon icon={ArrowsLeftRight} />}
            onClick={onCompare}
            data-track-id="compare-go"
          >
            {t('compare')}
          </Button>
        </div>
        <p role="status" className="m-0 w-full text-xs">
          {message}
          {onUndo && (
            <>
              {' '}
              <button
                ref={undoButton}
                type="button"
                className="link-underline"
                onClick={() => {
                  focusNext.current = 'clear';
                  onUndo();
                }}
                data-track-id="compare-clear-undo"
              >
                {t('undo')}
              </button>
            </>
          )}
        </p>
      </div>
    </section>
  );
}
