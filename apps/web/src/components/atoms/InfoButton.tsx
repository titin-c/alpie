'use client';

import { useEffect, useId, useState, type ReactNode } from 'react';
import { cx } from '@repo/ui/cx';

type InfoButtonProps = {
  /** Texto completo: nombre accesible y nota (C-10). */
  label: string;
  icon: ReactNode;
  className?: string;
};

/**
 * Botón de información con nota (06 §7.2 BotonInfo y Nota, C-10; WCAG 1.4.13): 24 px visibles y
 * zona de 36 px; la nota aparece al pasar el ratón, con el foco de teclado y al tocar; se puede
 * pasar el ratón por encima; Escape la cierra sin mover el foco.
 */
export function InfoButton({ label, icon, className }: InfoButtonProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  // La nota es solo visual: repite el nombre del botón y, enlazada con aria-describedby, el lector la
  // decía dos veces (14-accessibility b2).

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [open]);

  return (
    <span
      className={cx('relative inline-flex', className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={label}
        onClick={() => setOpen((v) => !v)}
        onFocus={() => setOpen(true)}
        data-track-id="info-note"
        onBlur={() => setOpen(false)}
        className="relative inline-flex size-tag items-center justify-center text-current before:absolute before:-inset-info-hit focus-filled"
      >
        {icon}
      </button>
      <span
        id={id}
        role="tooltip"
        aria-hidden="true"
        hidden={!open}
        className="absolute bottom-full left-0 z-(--z-tooltip) mb-2 w-max max-w-tooltip bg-surface-dark px-3 py-2 text-xs font-normal text-text-on-dark"
      >
        {label}
      </span>
    </span>
  );
}
