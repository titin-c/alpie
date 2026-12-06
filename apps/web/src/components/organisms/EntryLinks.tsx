import type { CollectionLinkData } from '@repo/db/catalog-types';
import { EntryLink } from '../molecules/EntryLink';

/**
 * Accesos (06 §7.4, [datos]): "Para mi hijo o hija · Para regalar · Para mí"; filas en móvil y 3
 * columnas con líneas de 1 px en escritorio; toda la fila es el enlace.
 */
export function EntryLinks({ items }: { items: CollectionLinkData[] }) {
  return (
    <ul className="m-0 grid list-none grid-cols-1 border-b border-divider-strong p-0 px-4 lg:mx-8 lg:grid-cols-3 lg:border-t lg:px-0">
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
