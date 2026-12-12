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
 * Filtro activo (06 §7.2 Chip): botón negro de 32 px (zona táctil de 40 px), 13 px 500, X de 16 px.
 * Recto. Escala de importancia (usuario, 08-12-2026, PENDIENTES §18.8): un escalón por debajo de los
 * botones de la barra (Filtrar y Ordenar son M, 40 px; el chip es S, como el Botón `sm`); antes medía
 * 44 px y quedaba más grande que ellos.
 * Pulsarlo quita el filtro; el nombre accesible lo pone quien lo usa ("Quitar filtro: Velcro").
 */
/**
 * Clases del Chip, también para enlaces con su forma (subcategorías del listado en el móvil, 08-ui 2 A):
 * `link` baja el texto a 400 (escala de importancia: más pequeño que Filtrar).
 */
export function chipClassName({
  variant = 'primary',
  link = false,
  className,
}: { variant?: 'primary' | 'secondary'; link?: boolean; className?: string } = {}) {
  return cx(
    'relative inline-flex min-h-button-sm items-center gap-2 rounded-tag border px-3 py-1 text-xs transition-colors motion-fast',
    link ? 'font-normal whitespace-nowrap no-underline' : 'font-medium',
    // Zona táctil ampliada 4 px por lado (como el Botón S, §7.2): 40 px.
    'before:absolute before:-inset-1',
    variant === 'primary'
      ? 'border-action bg-action text-on-action hover:bg-action-hover focus-filled'
      : 'border-text bg-transparent text-text hover:bg-surface-subtle focus-control',
    className,
  );
}

export function Chip({
  variant = 'primary',
  removable = true,
  className,
  children,
  type = 'button',
  ...rest
}: ChipProps) {
  return (
    <button type={type} className={chipClassName({ variant, className })} {...rest}>
      {children}
      {removable && <Icon icon={X} size="sm" />}
    </button>
  );
}
