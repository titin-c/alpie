import { X } from '@phosphor-icons/react/dist/ssr/X';
import type { ComponentProps } from 'react';
import { cx } from '../../cx';
import { Icon } from './Icon';

type ChipProps = ComponentProps<'button'> & {
  /** secondary: "Quitar todos" (contorno). */
  variant?: 'primary' | 'secondary';
  /** Con la X de quitar (filtro activo). */
  removable?: boolean;
};

/**
 * Filtro activo (06 §7.2 Chip): botón negro, 14 px 500, alto táctil de 44 px, X de 16 px. Recto.
 * Pulsarlo quita el filtro; el nombre accesible lo pone quien lo usa ("Quitar filtro: Velcro").
 */
export function Chip({
  variant = 'primary',
  removable = true,
  className,
  children,
  type = 'button',
  ...rest
}: ChipProps) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex min-h-touch items-center gap-2 rounded-tag border px-4 py-1 text-sm font-medium transition-colors motion-fast',
        variant === 'primary'
          ? 'border-action bg-action text-on-action hover:bg-action-hover focus-filled'
          : 'border-text bg-transparent text-text hover:bg-surface-subtle focus-control',
        className,
      )}
      {...rest}
    >
      {children}
      {removable && <Icon icon={X} size="sm" />}
    </button>
  );
}
