import type { ComponentProps, ReactNode } from 'react';
import { cx } from '../../cx';

type IconButtonProps = ComponentProps<'button'> & {
  /** Nombre accesible (obligatorio: el botón solo tiene icono). */
  label: string;
  children: ReactNode;
  /**
   * plain: sin borde, 44 × 44 px (cerrar, compartir, corazón, lupa, menú).
   * outlined: borde de 1 px, 32 px visibles con zona de 40 px (flechas y pausa del carrusel).
   * toggle: como plain, con aria-pressed: pulsado, relleno de negro e icono blanco; foco de anillo
   *   separado 2 px (se ve en los dos estados). "Comparar" de las filas del listado.
   */
  appearance?: 'plain' | 'outlined' | 'toggle';
};

/**
 * Clases del Botón de icono, también para un enlace con su forma (X "Salir del asistente").
 */
export function iconButtonClassName(
  appearance: IconButtonProps['appearance'] = 'plain',
  className?: string,
) {
  return cx(
    'relative inline-flex shrink-0 items-center justify-center rounded-button text-text transition-colors motion-fast',
    appearance === 'plain'
      ? 'size-touch focus-inset hover:bg-surface-subtle'
      : appearance === 'toggle'
        ? cx(
            'size-touch focus-filled hover:bg-surface-subtle',
            'aria-pressed:bg-action aria-pressed:text-on-action aria-pressed:hover:bg-action-hover',
          )
        : cx(
            'size-button-sm border border-text bg-transparent focus-control before:absolute before:-inset-1',
            'hover:bg-surface-subtle aria-disabled:cursor-default aria-disabled:border-dashed aria-disabled:border-border-control aria-disabled:text-text-secondary aria-disabled:hover:bg-transparent',
          ),
    className,
  );
}

/** Botón de icono (06-design-system.md §7.2). Siempre con nombre accesible. */
export function IconButton({
  label,
  children,
  appearance = 'plain',
  className,
  type = 'button',
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={iconButtonClassName(appearance, className)}
      {...rest}
    >
      {children}
    </button>
  );
}
