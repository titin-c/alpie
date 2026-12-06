import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import { cx } from '../../cx';

type IconProps = {
  /** Icono de Phosphor (importado de '@phosphor-icons/react/ssr' en componentes de servidor). */
  icon: PhosphorIcon;
  size?: 'sm' | 'md' | 'lg';
  /** Solo si el icono va suelto y no hay texto ni nombre accesible en su control. */
  label?: string;
  /** Relleno (solo el corazón de Guardar cuando está pulsado, §6). */
  filled?: boolean;
  className?: string;
};

const sizes = { sm: 'size-icon-sm', md: 'size-icon-md', lg: 'size-icon-lg' } as const;

/** Icono del design system: Phosphor en grosor Light (un solo sitio para cambiarlo, §6). */
export function Icon({ icon: Glyph, size = 'md', label, filled = false, className }: IconProps) {
  return (
    <Glyph
      weight={filled ? 'fill' : 'light'}
      className={cx('shrink-0', sizes[size], className)}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
      focusable="false"
    />
  );
}
