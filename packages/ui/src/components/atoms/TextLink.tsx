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
