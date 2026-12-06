import type { ReactNode } from 'react';
import { cx } from '../../cx';

type InlineAlertProps = {
  children: ReactNode;
  icon?: ReactNode;
  /**
   * Los enlaces dentro del aviso naranja van en blanco: el que los pinta añade text-text-on-dark.
   * alert: aviso destacado sobre negro con icono y texto naranja vivo (CLAUDE.md, 06-12-2026: error,
   * falta de precio, talla agotada, fallo del feed, agotado).
   * note: icono + texto de 13 px 500 en negro (relajación del asistente, plazos; §7.3).
   */
  tone?: 'alert' | 'note';
  /** Región de estado (anuncia el cambio sin mover el foco). */
  live?: boolean;
  className?: string;
};

/** Aviso en línea (06-design-system.md §7.3 AvisoLinea). */
export function InlineAlert({
  children,
  icon,
  tone = 'alert',
  live = false,
  className,
}: InlineAlertProps) {
  return (
    <p
      role={live ? 'status' : undefined}
      className={cx(
        'm-0 flex items-start gap-2 text-xs font-medium',
        tone === 'alert' ? 'bg-surface-dark px-4 py-3 text-alert-on-dark' : 'text-text',
        className,
      )}
    >
      {icon}
      <span>{children}</span>
    </p>
  );
}
