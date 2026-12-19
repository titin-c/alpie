/**
 * Indexación calculada con motivo (09b §5.2 y 03 §7.3). Publicado e indexable son cosas distintas:
 * una persona publica; el sistema calcula si se indexa y dice por qué no. En la base de datos lo hará
 * la vista `page_indexability`; esta función es la misma regla para el panel con datos de ejemplo y
 * para las pruebas. Sin histéresis de 30 días todavía (PENDIENTES §15).
 */

export type ProductStatus = 'draft' | 'basic' | 'published' | 'retired';

export type NotIndexableReason =
  | 'not_published'
  | 'retired'
  | 'no_approved_text'
  | 'no_active_offer'
  | 'below_threshold'
  | 'below_publish_minimum'
  | 'forced_noindex'
  | 'overlaps_listing';

export type Indexability =
  | { indexable: true; byText?: boolean }
  | {
      indexable: false;
      reason: NotIndexableReason;
      count?: number;
      threshold?: number;
      /** Lista con la que se solapa (listing-overlap.ts). */
      overlapsWith?: string;
    };

/** Ficha (03 §7.3): texto propio aprobado y al menos una oferta activa o el botón de Amazon. */
export function productIndexability(product: {
  status: ProductStatus;
  hasApprovedText: boolean;
  activeOffers: number;
  hasAmazonButton: boolean;
  forceNoindex?: boolean;
}): Indexability {
  if (product.status === 'retired') return { indexable: false, reason: 'retired' };
  if (product.status === 'draft') return { indexable: false, reason: 'not_published' };
  if (product.forceNoindex) return { indexable: false, reason: 'forced_noindex' };
  if (!product.hasApprovedText) return { indexable: false, reason: 'no_approved_text' };
  if (product.activeOffers === 0 && !product.hasAmazonButton) {
    return { indexable: false, reason: 'no_active_offer' };
  }
  return { indexable: true };
}

/** Tipos de página con regla de indexación en 03 §7.3 que el panel calcula hoy. */
export type IndexablePageKind = 'home' | 'hub' | 'subcategory' | 'collection' | 'gift' | 'guide';

export const CATALOG_INDEX_MIN = 6;
export const LISTING_INDEX_MIN = 5;
export const LISTING_PUBLISH_MIN = 3;

/**
 * Página (03 §7.3): hub y subcategoría con texto propio y ≥ 6 productos (o "indexable por su texto",
 * aprobado); listas y regalos con ≥ 5 (3-4: publicable pero noindex; < 3: no se publica); guía
 * siempre. "Quitar la indexación" a mano gana siempre (09b §5.2).
 */
export function pageIndexability(page: {
  kind: IndexablePageKind;
  published: boolean;
  hasApprovedText: boolean;
  productCount: number;
  indexOverride: 'none' | 'force_noindex' | 'indexable_by_text';
  /** Título de la lista más concreta que comparte más de la mitad de productos (15-seo A3). */
  overlapsWith?: string | null;
}): Indexability {
  if (!page.published) return { indexable: false, reason: 'not_published' };
  if (page.indexOverride === 'force_noindex') return { indexable: false, reason: 'forced_noindex' };
  // Guía y portada: siempre (03 §7.3; la portada no compite con ninguna otra página).
  if (page.kind === 'guide' || page.kind === 'home') return { indexable: true };
  if (page.kind === 'hub' || page.kind === 'subcategory') {
    if (!page.hasApprovedText) return { indexable: false, reason: 'no_approved_text' };
    if (page.productCount >= CATALOG_INDEX_MIN) return { indexable: true };
    if (page.indexOverride === 'indexable_by_text') return { indexable: true, byText: true };
    return {
      indexable: false,
      reason: 'below_threshold',
      count: page.productCount,
      threshold: CATALOG_INDEX_MIN,
    };
  }
  if (page.productCount < LISTING_PUBLISH_MIN) {
    return {
      indexable: false,
      reason: 'below_publish_minimum',
      count: page.productCount,
      threshold: LISTING_PUBLISH_MIN,
    };
  }
  if (page.productCount < LISTING_INDEX_MIN) {
    return {
      indexable: false,
      reason: 'below_threshold',
      count: page.productCount,
      threshold: LISTING_INDEX_MIN,
    };
  }
  if (page.overlapsWith) {
    return { indexable: false, reason: 'overlaps_listing', overlapsWith: page.overlapsWith };
  }
  return { indexable: true };
}
