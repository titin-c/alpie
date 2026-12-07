import type { ComponentProps } from 'react';
import { cx } from '../../cx';

/**
 * Clases del Enlace (06-design-system.md §7.2): subrayado de 1 px separado 0,2 em, 2 px al pasar
 * el ratón; mismo color que el texto. `standalone`: enlace suelto con alto mínimo de 44 px.
 * Se exportan como clases para usarlas con el Link del enrutado de cada app.
 */
export function textLinkClassName({
  standalone = false,
  className,
}: { standalone?: boolean; className?: string } = {}) {
  return cx(
    'text-current link-underline',
    standalone && 'inline-flex min-h-touch items-center',
    className,
  );
}

type TextButtonProps = Omit<ComponentProps<'button'>, 'type'> & {
  /** md: suelto (16 px); sm: en el pie de un drawer o en una línea de texto pequeño (14 px). */
  size?: 'md' | 'sm';
};

/**
 * Enlace de acción (boceto .enlace-accion): un <button> con aspecto de enlace, 600 y subrayado, con
 * alto táctil de 44 px. Para acciones de la página que no navegan ("Quitar todos", "No sé su talla").
 */
export function TextButton({ size = 'md', className, ...rest }: TextButtonProps) {
  return (
    <button
      type="button"
      className={cx(
        'inline-flex min-h-touch items-center gap-2 font-semibold link-underline',
        size === 'md' ? 'text-md' : 'text-sm',
        className,
      )}
      {...rest}
    />
  );
}
