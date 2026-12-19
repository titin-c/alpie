import type { ProductRecord, RevisionContent } from '../data/types';

/** Lo que el editor enseña de un producto elegido o encontrado. */
export type ProductInfo = Pick<ProductRecord, 'id' | 'isExample'> & { name: string };

export const productInfo = (p: ProductRecord): ProductInfo => ({
  id: p.id,
  name: p.fields.name,
  isExample: p.isExample,
});

/** Productos elegidos a mano en las listas y secciones de una revisión (sin repetir). */
export const productIdsOf = (content: RevisionContent): string[] => [
  ...new Set(
    content.blocks.flatMap((b) =>
      b.type === 'product_list' || b.type === 'gift_section' ? (b.product_ids ?? []) : [],
    ),
  ),
];
