import type { PanelSource } from './panel-source';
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

/** Las fichas y páginas de estos elementos de la cola, leídas por id (nunca las tablas enteras). */
export async function subjectRecords(
  source: Pick<PanelSource, 'getProductsByIds' | 'getPagesByIds'>,
  items: readonly QueueItem[],
): Promise<{ products: ProductRecord[]; pages: PageRecord[] }> {
  const productIds: string[] = [];
  const pageIds: string[] = [];
  for (const item of items) {
    if (item.kind !== 'page_revision') continue;
    if (item.target.kind === 'product') productIds.push(item.target.productId);
    else pageIds.push(item.target.pageId);
  }
  const [products, pages] = await Promise.all([
    productIds.length ? source.getProductsByIds(productIds) : [],
    pageIds.length ? source.getPagesByIds(pageIds) : [],
  ]);
  return { products, pages };
}

export async function subjectOf(
  source: Pick<PanelSource, 'getProductsByIds' | 'getPagesByIds'>,
  item: QueueItem,
): Promise<string> {
  const { products, pages } = await subjectRecords(source, [item]);
  return queueSubject(item, products, pages);
}
