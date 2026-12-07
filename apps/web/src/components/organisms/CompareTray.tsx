'use client';

import { ArrowsLeftRight } from '@phosphor-icons/react/dist/ssr/ArrowsLeftRight';
import { Button } from '@repo/ui/button';
import { Icon } from '@repo/ui/icon';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef } from 'react';

/** Máximo de productos en el comparador (CLAUDE.md: hasta 3 del mismo tipo). */
export const COMPARE_MAX = 3;

type CompareTrayProps = {
  count: number;
  /** Mensaje de estado (qué falta, el máximo, el mismo tipo); se anuncia sin mover el foco. */
  message: string;
  onCompare: () => void;
};

/**
 * Bandeja de comparar (08-ui §7.4 BandejaComparar; boceto .capa-inferior): capa fija abajo, blanca,
 * con línea negra arriba, "Comparar (n de 3)" y el botón "Comparar" (desactivado con menos de 2) y
 * una línea de estado. Mientras se ve, la página reserva su alto abajo (base.css, data-bottom-layer)
 * para no tapar el final ni el pie. Región con nombre; entra desde abajo (sin movimiento si se pide
 * reducirlo).
 */
export function CompareTray({ count, message, onCompare }: CompareTrayProps) {
  const t = useTranslations('Compare');
  const titleId = useId();
  const tray = useRef<HTMLElement>(null);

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
        <p role="status" className="m-0 w-full text-xs">
          {message}
        </p>
      </div>
    </section>
  );
}
