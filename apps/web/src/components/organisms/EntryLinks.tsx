import type { CollectionLinkData } from '@repo/db/catalog-types';
import { cx } from '@repo/ui/cx';
import { EntryLink } from '../molecules/EntryLink';

/**
 * Accesos (06 §7.4, [datos]): "Para mi hijo o hija · Para regalar · Para mí"; filas en móvil y 3
 * columnas con líneas de 1 px en escritorio; toda la fila es el enlace.
 */
export function EntryLinks({
  items,
  flush = false,
}: {
  items: CollectionLinkData[];
  /** Sin margen lateral propio: dentro de un contenedor que ya lo tiene (404, 08-ui 6 A). */
  flush?: boolean;
}) {
  return (
    <ul
      className={cx(
        'm-0 grid list-none grid-cols-1 border-b border-divider-strong p-0 lg:grid-cols-3 lg:border-t lg:px-0',
        flush ? 'border-t' : 'px-4 lg:mx-8',
      )}
    >
      {items.map((item) => (
        <li
          key={item.title}
          className="border-b border-divider-strong last:border-b-0 lg:border-b-0 lg:border-l lg:first:border-l-0"
        >
          <EntryLink item={item} />
        </li>
      ))}
    </ul>
  );
}
