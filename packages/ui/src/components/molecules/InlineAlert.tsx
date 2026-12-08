import type { ReactNode } from 'react';
import { cx } from '../../cx';

type InlineAlertProps = {
  children: ReactNode;
  icon?: ReactNode;
  /**
   * Avisos, opción C del usuario (CLAUDE.md, 08-12-2026: el fondo negro era "muy invasivo"): sin fondo.
   * alert: mensaje largo (talla agotada, fallo al cargar, sin datos de talla): línea naranja
   *   (color-aviso-icono) de 3 px a la izquierda, 12 px de aire, icono naranja y texto negro. La parte
   *   destacada, si la hay, la marca quien lo usa con <strong> (600).
   * short: aviso corto en línea ("Hace 3 días", "Agotado"): icono naranja #C84A00 y texto naranja
   *   oscuro #A63A00, 13 px 500, sin línea.
   * note: icono + texto de 13 px 500 en negro (relajación del asistente, plazos; §7.3).
   * En contexto oscuro (pie, modal, bloque negro) los dos naranjas pasan al vivo de "sobre negro"
   * (base.css, dark-context) y el negro a blanco, sin cambiar de clase.
   */
  tone?: 'alert' | 'short' | 'note';
  /** Etiqueta: <p> en bloque (por defecto) o <span> dentro de una línea de texto. */
  as?: 'p' | 'span';
  /** Región de estado (anuncia el cambio sin mover el foco). */
  live?: boolean;
  className?: string;
};

const tones = {
  alert: 'flex items-start gap-2 border-l-3 border-alert-icon py-1 pl-3 text-text',
  short: 'inline-flex items-center gap-1 text-alert-text',
  note: 'flex items-start gap-2 text-text',
} as const;

/** Aviso en línea (06-design-system.md §7.3 AvisoLinea y AvisoPrecio). */
export function InlineAlert({
  children,
  icon,
  tone = 'alert',
  as: Tag = 'p',
  live = false,
  className,
}: InlineAlertProps) {
  return (
    <Tag
      role={live ? 'status' : undefined}
      data-tone={tone}
      className={cx('m-0 text-xs font-medium', tones[tone], className)}
    >
      {icon && (
        <span className={cx('inline-flex shrink-0', tone !== 'note' && 'text-alert-icon')}>
          {icon}
        </span>
      )}
      <span>{children}</span>
    </Tag>
  );
}
