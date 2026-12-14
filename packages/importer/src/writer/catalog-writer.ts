/**
 * Escritura del catálogo para la carga de productos (hoja) y, más adelante, el importador de feeds.
 * Una interfaz y una implementación por almacén: hoy Postgres (postgres-writer.ts), probada contra el
 * Postgres local con las migraciones (scripts/check-db.mjs). Supabase es Postgres: la misma
 * implementación sirve con su cadena de conexión directa (variable CATALOG_DATABASE_URL).
 */
import type { Availability } from '../sheet/parse-rows';

export type ProductStatus = 'draft' | 'basic' | 'published' | 'retired';

export type StoreRecord = { id: string; name: string; network: string; isExample: boolean };

export type TypeRecord = {
  id: string;
  key: string;
  /** Nombres en castellano (singular y plural). */
  names: string[];
};

export type AttributeRecord = {
  id: string;
  key: string;
  valueKind: 'enum' | 'number' | 'boolean' | 'text';
  requiresSource: boolean;
  /** Opciones (enum): valor y etiqueta en castellano. */
  options: { value: string; label: string }[];
};

export type CategoryRecord = { id: string; path: string; pageId: string };
export type CollectionRecord = { id: string; path: string; kind: 'rule' | 'curated' };

export type ProductMatch = {
  productId: string;
  via: 'offer' | 'ean' | 'asin';
  name: string;
  brandName: string | null;
  status: ProductStatus;
};

export type PublicationSettings = {
  amazonEnrolled: boolean;
  dailyLimit: number;
  alertPauseThreshold: number;
  autoPaused: boolean;
};

export type ProductInput = {
  name: string;
  typeId: string;
  brandId: string | null;
  modelId: string | null;
  primaryCategoryId: string | null;
  /** Página de la categoría principal (padre de la página de la ficha, para la miga). */
  parentPageId: string | null;
};

export type OfferInput = {
  productId: string;
  storeId: string;
  feedId: string;
  ref: string;
  link: string;
  imageUrl: string | null;
  availability: Availability;
  priceCents: number | null;
  checkedAt: string | null;
};

export type ReviewInput = {
  entity: 'product' | 'offer';
  entityId: string;
  reason: 'conflicting_data' | 'anomalous_price' | 'evaluative_text';
  details: Record<string, unknown>;
};

export interface CatalogWriter {
  /** Todo dentro de una transacción: si algo falla sin controlar, no se escribe nada. */
  transaction<T>(fn: (tx: CatalogWriter) => Promise<T>): Promise<T>;
  /** Una fila: si falla (p. ej. el bloqueo de Amazon de la base), se deshace solo esa fila. */
  savepoint<T>(fn: (tx: CatalogWriter) => Promise<T>): Promise<T>;
  close(): Promise<void>;

  listStores(): Promise<StoreRecord[]>;
  /** La tienda "Amazon" (red amazon) se crea sola la primera vez que la hoja la usa. */
  createAmazonStore(): Promise<StoreRecord>;
  listTypes(): Promise<TypeRecord[]>;
  /** Atributos del tipo, incluidos los heredados de sus tipos padre. */
  listAttributes(typeId: string): Promise<AttributeRecord[]>;
  listCategories(): Promise<CategoryRecord[]>;
  listCollections(): Promise<CollectionRecord[]>;
  getPublicationSettings(): Promise<PublicationSettings>;
  countOpenImportAlerts(): Promise<number>;
  /** Fichas publicadas solas hoy (día de Madrid) por las cargas anteriores. */
  countAutoPublishedToday(): Promise<number>;

  /** "Feed" de la hoja de una tienda: da la clave (hoja, referencia) que hace idempotente la carga. */
  ensureSheetFeed(storeId: string): Promise<string>;
  startRun(feedId: string): Promise<{ id: string; startedAt: string }>;
  finishRun(
    runId: string,
    status: 'done' | 'failed',
    stats: Record<string, unknown>,
  ): Promise<void>;

  findByOffer(feedId: string, ref: string): Promise<ProductMatch | null>;
  findByEan(ean: string): Promise<ProductMatch | null>;
  findByAsin(asin: string): Promise<ProductMatch | null>;

  upsertBrand(name: string): Promise<string>;
  upsertModel(brandId: string, typeId: string, name: string): Promise<string>;
  /** Crea la ficha (en borrador) y su página `producto/{slug}` con un slug libre. */
  createProduct(input: ProductInput): Promise<{ id: string; slug: string }>;
  updateProduct(id: string, input: ProductInput): Promise<void>;
  setStatus(id: string, status: ProductStatus): Promise<void>;
  /** Categorías de la ficha: exactamente las dadas. */
  syncCategories(productId: string, categoryIds: string[]): Promise<void>;
  /** Selecciones a mano (curated): está en las dadas y sale de las demás. */
  syncCuratedCollections(productId: string, collectionIds: string[]): Promise<void>;
  /** Valores de los atributos dados (lista vacía = borrar el valor). Los demás atributos, igual. */
  syncAttributes(
    productId: string,
    values: { attributeId: string; values: string[] }[],
    source: string | null,
  ): Promise<void>;
  upsertVariant(productId: string, ids: { asin: string | null; ean: string | null }): Promise<void>;
  upsertOffer(input: OfferInput): Promise<{ created: boolean }>;
  /** Precio actual de la oferta de la hoja (undefined si aún no existe). */
  findOfferPrice(feedId: string, ref: string): Promise<number | null | undefined>;
  /** Ofertas disponibles de la hoja de la tienda cuya referencia no está en esta carga. */
  listMissingOffers(
    feedId: string,
    seenRefs: string[],
  ): Promise<{ id: string; productId: string; ref: string }[]>;
  /** Ofertas de la hoja de la tienda (para no marcar de golpe más de la mitad como no disponibles). */
  countSheetOffers(feedId: string): Promise<number>;
  markOffersUnavailable(offerIds: string[]): Promise<void>;
  refreshPriceSummary(productIds: string[]): Promise<void>;
  enqueueReview(input: ReviewInput): Promise<void>;
}
