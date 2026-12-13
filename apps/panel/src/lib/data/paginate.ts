import { PANEL_PAGE_SIZE, type PageQuery, type Paged } from './types';

/**
 * Página de una lista ya filtrada y ordenada (fuente de ejemplo, en memoria). La fuente Supabase hará
 * lo mismo en la consulta (`where id > cursor … limit n+1`), sin leer la tabla entera.
 */
export function paginate<T extends { id: string }>(
  items: readonly T[],
  query: PageQuery = {},
): Paged<T> {
  const limit = Math.min(Math.max(query.limit ?? PANEL_PAGE_SIZE, 1), PANEL_PAGE_SIZE);
  const start = query.after ? items.findIndex((item) => item.id === query.after) + 1 : 0;
  const page = items.slice(start, start + limit);
  const hasMore = start + limit < items.length;
  return {
    items: page,
    nextCursor: hasMore && page.length > 0 ? page[page.length - 1]!.id : null,
    total: items.length,
  };
}
