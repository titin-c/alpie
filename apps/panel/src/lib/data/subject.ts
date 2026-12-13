import type { PageRecord, ProductRecord, QueueItem } from './types';

/** Nombre legible de lo que se revisa (producto o página), para listas y mensajes. */
export function queueSubject(
  item: QueueItem,
  products: ProductRecord[],
  pages: PageRecord[],
): string {
  if (item.kind === 'import_alert') return item.proposed.name;
  if (item.target.kind === 'product') {
    const id = item.target.productId;
    return products.find((p) => p.id === id)?.fields.name ?? item.proposed.h1;
  }
  const id = item.target.pageId;
  return pages.find((p) => p.id === id)?.title ?? item.proposed.h1;
}
