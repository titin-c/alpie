import { cx } from '@repo/ui/cx';
import type { ComponentProps } from 'react';

type TierButtonProps = Omit<ComponentProps<'button'>, 'type' | 'aria-pressed'> & {
  pressed: boolean;
};

/**
 * Tramo (06 §7.2, precio de regalo): botón de alternancia de 40 px con borde negro de 1 px, 14 px
 * 500; activo negro (`aria-pressed`). Nunca cambia de ancho al activarse (sin icono ni negrita).
 * Sin directiva: lo pinta la isla de regalos.
 */
export function TierButton({ pressed, className, ...rest }: TierButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cx(
        'relative inline-flex min-h-button-md shrink-0 items-center rounded-button border px-4 text-sm font-medium whitespace-nowrap transition-colors motion-fast',
        pressed
          ? 'border-action bg-action text-on-action hover:bg-action-hover focus-filled'
          : 'border-text bg-transparent text-text hover:bg-surface-subtle focus-control',
        className,
      )}
      {...rest}
    />
  );
}
