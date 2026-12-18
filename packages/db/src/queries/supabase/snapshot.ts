// Lectura de la base (Supabase) para la web pública, con la clave pública: solo lo publicado (RLS).
// Ronda 11A (18-12-2026). Se lee una "foto" del catálogo publicado en pocas consultas y las páginas se
// montan en memoria (build.ts) con las mismas reglas que los datos de ejemplo. Encima va la caché de
// la web (unstable_cache, etiqueta `listing`, una hora), así que la base se consulta poco. Cuando el
// catálogo crezca, cambiar a consultas por página (PENDIENTES §21).
import type { SupabaseClient } from '@supabase/supabase-js';
import type { OfferAvailability, PriceStatus } from '@repo/core/types/offer';
import type { PageKind } from '@repo/core/types/page';
import type { SizeKind } from '@repo/core/types/product';
import type { Locale } from '../catalog-types';

export type TypeRow = {
  id: string;
  parentId: string | null;
  key: string;
  sizeKind: SizeKind;
  comparable: boolean;
  priceFilterPosition: number | null;
  singular: string;
  plural: string;
  gender: 'masculine' | 'feminine';
};

export type AttributeRow = {
  id: string;
  typeId: string;
  key: string;
  valueKind: 'enum' | 'number' | 'boolean' | 'text';
  unit: string | null;
  filterable: boolean;
  comparable: boolean;
  inRow: boolean;
  requiresSource: boolean;
  sortOrder: number;
  label: string;
  param: string | null;
  labelNote: string | null;
  note: string | null;
  noteLinkPageId: string | null;
  noteLinkLabel: string | null;
  options: { value: string; label: string; sortOrder: number }[];
};

export type ProductRow = {
  id: string;
  typeId: string;
  brandId: string | null;
  modelId: string | null;
  name: string;
  version: string | null;
  status: 'published' | 'basic';
  primaryCategoryId: string | null;
  sizeKind: SizeKind | null;
  editorialScore: number | null;
  isExample: boolean;
  updatedAt: string;
};

export type OfferRow = {
  id: string;
  productId: string;
  variantId: string | null;
  storeId: string;
  priceCents: number | null;
  availability: OfferAvailability;
  checkedAt: string | null;
  imageUrl: string | null;
  isExample: boolean;
  /** De la vista offer_price_status (la ÚNICA regla de precio válido). */
  status: PriceStatus;
  counts: boolean;
};

export type SummaryRow = {
  fromCents: number | null;
  fromStatus: 'checked' | 'may_have_changed' | null;
  fromCheckedAt: string | null;
  counted: number;
  hasNoPriceOffer: boolean;
};

export type PageRow = {
  id: string;
  kind: PageKind;
  section: 'catalog' | 'content' | 'product' | 'static';
  entityId: string | null;
  parentId: string | null;
  staticRole: string | null;
  aboutProductId: string | null;
  requiresPrices: boolean;
  isExample: boolean;
  path: string;
  datePublished: string | null;
  dateModified: string | null;
  seo: unknown;
  blocks: unknown;
  authorKind: string;
  approvedByPerson: boolean;
  /** De la vista page_indexability (03 §7.3). */
  indexable: boolean;
};

export type NavRow = {
  id: string;
  menu: string;
  label: string;
  pageId: string | null;
  parentId: string | null;
  position: number;
  photoKey: string | null;
  photoDescription: string | null;
  panelTitle: string | null;
  allLabel: string | null;
};

export type Snapshot = {
  locale: Locale;
  loadedAt: number;
  types: Map<string, TypeRow>;
  attributes: AttributeRow[];
  brands: Map<string, string>;
  models: Map<string, { name: string; brandId: string }>;
  products: Map<string, ProductRow>;
  values: Map<string, { attributeId: string; value: string; source: string | null }[]>;
  offers: Map<string, OfferRow[]>;
  variants: Map<string, { productId: string; size: string | null }>;
  stores: Map<string, { name: string; network: string; isExample: boolean }>;
  summaries: Map<string, SummaryRow>;
  categories: Map<string, { parentId: string | null; typeId: string | null; kind: string; queryId: string | null }>;
  categoryProducts: Map<string, string[]>;
  collections: Map<string, { kind: 'rule' | 'curated'; queryId: string | null; minPublish: number; minIndex: number }>;
  collectionItems: Map<string, { productId: string; position: number; reason: string | null }[]>;
  queries: Map<
    string,
    {
      typeId: string | null;
      filters: unknown;
      includeIds: string[];
      excludeIds: string[];
      sort: string;
      maxItems: number | null;
    }
  >;
  pages: Map<string, PageRow>;
  pageByPath: Map<string, string>;
  nav: NavRow[];
  searchTerms: { kind: 'synonym' | 'popular'; term: string; variants: string[]; position: number }[];
};

type Row = Record<string, unknown>;

/** PostgREST devuelve como mucho 1.000 filas por consulta (Supabase, `max_rows`): se pide por tandas. */
const PAGE = 1000;

/** Columnas de orden (únicas juntas) de las tablas sin `id`. */
const ORDER: Record<string, string[]> = {
  product_type_translations: ['type_id'],
  attribute_definition_translations: ['attribute_id'],
  attribute_option_translations: ['option_id'],
  product_attribute_values: ['product_id', 'attribute_id', 'value'],
  offer_price_status: ['offer_id'],
  product_price_summary: ['product_id'],
  product_categories: ['category_id', 'product_id'],
  collection_items: ['collection_id', 'product_id'],
  page_indexability: ['page_id'],
};

/** Lo que se usa del constructor de consultas de supabase-js (sin los tipos generados de la base). */
type Query = {
  eq(column: string, value: unknown): Query;
  order(column: string, options?: { ascending?: boolean }): Query;
  range(
    from: number,
    to: number,
  ): PromiseLike<{ data: unknown; error: { message: string } | null }>;
};

async function all(
  client: SupabaseClient,
  table: string,
  columns: string,
  build?: (q: Query) => Query,
): Promise<Row[]> {
  const rows: Row[] = [];
  for (let from = 0; ; from += PAGE) {
    // Orden estable entre tandas: sin él, PostgREST puede repetir o saltarse filas.
    let q = client.from(table).select(columns) as unknown as Query;
    for (const column of ORDER[table] ?? ['id']) q = q.order(column);
    if (build) q = build(q);
    const { data, error } = await q.range(from, from + PAGE - 1);
    if (error) throw new Error(`Supabase (${table}): ${error.message}`);
    const page = (data ?? []) as unknown as Row[];
    rows.push(...page);
    if (page.length < PAGE) return rows;
  }
}

const s = (v: unknown) => (typeof v === 'string' ? v : null);
const n = (v: unknown) => (typeof v === 'number' ? v : v == null ? null : Number(v));
const push = <K, V>(map: Map<K, V[]>, key: K, value: V) => {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
};

/** Una foto del catálogo publicado en el idioma pedido. Lanza un error si la base falla. */
export async function loadSnapshot(client: SupabaseClient, locale: Locale): Promise<Snapshot> {
  const [
    types,
    typeNames,
    attributes,
    attributeNames,
    options,
    optionNames,
    brands,
    models,
    products,
    values,
    variants,
    offers,
    offerStatus,
    stores,
    summaries,
    categories,
    productCategories,
    collections,
    collectionItems,
    queries,
    pages,
    translations,
    revisions,
    indexability,
    nav,
    searchTerms,
  ] = await Promise.all([
    all(client, 'product_types', 'id, parent_id, key, size_kind, comparable, price_filter_position'),
    all(client, 'product_type_translations', 'type_id, name_singular, name_plural, gender', (q) =>
      q.eq('locale', locale),
    ),
    all(
      client,
      'attribute_definitions',
      'id, type_id, key, value_kind, unit, filterable, comparable, in_row, requires_source, sort_order',
    ),
    all(
      client,
      'attribute_definition_translations',
      'attribute_id, label, param, label_note, note, note_link_page_id, note_link_label',
      (q) => q.eq('locale', locale),
    ),
    all(client, 'attribute_options', 'id, attribute_id, value, sort_order'),
    all(client, 'attribute_option_translations', 'option_id, label', (q) => q.eq('locale', locale)),
    all(client, 'brands', 'id, name'),
    all(client, 'product_models', 'id, name, brand_id'),
    all(
      client,
      'products',
      'id, type_id, brand_id, model_id, name, version, status, primary_category_id, size_kind, editorial_score, is_example, updated_at',
    ),
    all(client, 'product_attribute_values', 'product_id, attribute_id, value, source'),
    all(client, 'variants', 'id, product_id, size'),
    all(
      client,
      'offers',
      'id, product_id, variant_id, store_id, price_cents, availability, checked_at, image_url, is_example',
    ),
    all(client, 'offer_price_status', 'offer_id, price_status, counts'),
    all(client, 'stores', 'id, name, network, is_example'),
    all(
      client,
      'product_price_summary',
      'product_id, from_price_cents, from_price_status, from_checked_at, counted_offers, has_no_price_offer',
    ),
    all(client, 'categories', 'id, parent_id, type_id, kind, query_id'),
    all(client, 'product_categories', 'category_id, product_id'),
    all(client, 'collections', 'id, kind, query_id, min_publish, min_index'),
    all(client, 'collection_items', 'collection_id, product_id, position, reason'),
    all(client, 'product_queries', 'id, type_id, filters, include_ids, exclude_ids, sort, max_items'),
    all(
      client,
      'pages',
      'id, kind, section, entity_id, parent_page_id, static_role, about_product_id, requires_prices, is_example',
    ),
    all(
      client,
      'page_translations',
      'id, page_id, path, date_published, date_modified, published_revision_id',
      (q) => q.eq('locale', locale),
    ),
    all(
      client,
      'content_revisions',
      'id, page_translation_id, seo, blocks, author_kind, approved_by_person',
      (q) => q.eq('status', 'published'),
    ),
    all(client, 'page_indexability', 'page_id, indexable', (q) => q.eq('locale', locale)),
    all(
      client,
      'navigation_items',
      'id, menu, label, page_id, parent_id, position, photo_key, photo_description, panel_title, all_label',
      (q) => q.eq('locale', locale),
    ),
    all(client, 'search_terms', 'kind, term, variants, position', (q) => q.eq('locale', locale)),
  ]);

  const typeName = new Map(typeNames.map((r) => [r.type_id as string, r]));
  const typeMap = new Map<string, TypeRow>();
  for (const r of types) {
    const t = typeName.get(r.id as string);
    typeMap.set(r.id as string, {
      id: r.id as string,
      parentId: s(r.parent_id),
      key: r.key as string,
      sizeKind: r.size_kind as SizeKind,
      comparable: r.comparable === true,
      priceFilterPosition: n(r.price_filter_position),
      singular: s(t?.name_singular) ?? (r.key as string),
      plural: s(t?.name_plural) ?? (r.key as string),
      gender: t?.gender === 'masculine' ? 'masculine' : 'feminine',
    });
  }

  const optionLabel = new Map(optionNames.map((r) => [r.option_id as string, r.label as string]));
  const optionsByAttr = new Map<string, AttributeRow['options']>();
  for (const r of options) {
    push(optionsByAttr, r.attribute_id as string, {
      value: r.value as string,
      label: optionLabel.get(r.id as string) ?? (r.value as string),
      sortOrder: n(r.sort_order) ?? 0,
    });
  }
  const attrName = new Map(attributeNames.map((r) => [r.attribute_id as string, r]));
  const attributeRows: AttributeRow[] = attributes.map((r) => {
    const t = attrName.get(r.id as string);
    return {
      id: r.id as string,
      typeId: r.type_id as string,
      key: r.key as string,
      valueKind: r.value_kind as AttributeRow['valueKind'],
      unit: s(r.unit),
      filterable: r.filterable === true,
      comparable: r.comparable === true,
      inRow: r.in_row === true,
      requiresSource: r.requires_source !== false,
      sortOrder: n(r.sort_order) ?? 0,
      label: s(t?.label) ?? (r.key as string),
      param: s(t?.param),
      labelNote: s(t?.label_note),
      note: s(t?.note),
      noteLinkPageId: s(t?.note_link_page_id),
      noteLinkLabel: s(t?.note_link_label),
      options: (optionsByAttr.get(r.id as string) ?? []).sort((a, b) => a.sortOrder - b.sortOrder),
    };
  });
  attributeRows.sort((a, b) => a.sortOrder - b.sortOrder || a.key.localeCompare(b.key));

  const productMap = new Map<string, ProductRow>();
  for (const r of products) {
    productMap.set(r.id as string, {
      id: r.id as string,
      typeId: r.type_id as string,
      brandId: s(r.brand_id),
      modelId: s(r.model_id),
      name: r.name as string,
      version: s(r.version),
      status: r.status as ProductRow['status'],
      primaryCategoryId: s(r.primary_category_id),
      sizeKind: (s(r.size_kind) as SizeKind | null) ?? null,
      editorialScore: n(r.editorial_score),
      isExample: r.is_example === true,
      updatedAt: r.updated_at as string,
    });
  }

  const valueMap: Snapshot['values'] = new Map();
  for (const r of values) {
    push(valueMap, r.product_id as string, {
      attributeId: r.attribute_id as string,
      value: r.value as string,
      source: s(r.source),
    });
  }

  const statusOf = new Map(offerStatus.map((r) => [r.offer_id as string, r]));
  const offerMap: Snapshot['offers'] = new Map();
  for (const r of offers) {
    const st = statusOf.get(r.id as string);
    push(offerMap, r.product_id as string, {
      id: r.id as string,
      productId: r.product_id as string,
      variantId: s(r.variant_id),
      storeId: r.store_id as string,
      priceCents: n(r.price_cents),
      availability: r.availability as OfferAvailability,
      checkedAt: s(r.checked_at),
      imageUrl: s(r.image_url),
      isExample: r.is_example === true,
      status: (st?.price_status as PriceStatus) ?? 'not_counted',
      counts: st?.counts === true,
    });
  }

  const categoryProducts: Snapshot['categoryProducts'] = new Map();
  for (const r of productCategories) push(categoryProducts, r.category_id as string, r.product_id as string);
  const collectionItemMap: Snapshot['collectionItems'] = new Map();
  for (const r of collectionItems) {
    push(collectionItemMap, r.collection_id as string, {
      productId: r.product_id as string,
      position: n(r.position) ?? 0,
      reason: s(r.reason),
    });
  }
  for (const list of collectionItemMap.values()) list.sort((a, b) => a.position - b.position);

  const revisionByTranslation = new Map(revisions.map((r) => [r.page_translation_id as string, r]));
  const indexable = new Map(indexability.map((r) => [r.page_id as string, r.indexable === true]));
  const translationByPage = new Map(translations.map((r) => [r.page_id as string, r]));
  const pageMap = new Map<string, PageRow>();
  const pageByPath = new Map<string, string>();
  for (const r of pages) {
    const t = translationByPage.get(r.id as string);
    const rev = t && revisionByTranslation.get(t.id as string);
    if (!t || !rev || rev.id !== t.published_revision_id) continue;
    const page: PageRow = {
      id: r.id as string,
      kind: r.kind as PageKind,
      section: r.section as PageRow['section'],
      entityId: s(r.entity_id),
      parentId: s(r.parent_page_id),
      staticRole: s(r.static_role),
      aboutProductId: s(r.about_product_id),
      requiresPrices: r.requires_prices === true,
      isExample: r.is_example === true,
      path: t.path as string,
      datePublished: s(t.date_published),
      dateModified: s(t.date_modified),
      seo: rev.seo,
      blocks: rev.blocks,
      authorKind: rev.author_kind as string,
      approvedByPerson: rev.approved_by_person === true,
      indexable: indexable.get(r.id as string) ?? false,
    };
    pageMap.set(page.id, page);
    pageByPath.set(page.path, page.id);
  }

  return {
    locale,
    loadedAt: Date.now(),
    types: typeMap,
    attributes: attributeRows,
    brands: new Map(brands.map((r) => [r.id as string, r.name as string])),
    models: new Map(
      models.map((r) => [r.id as string, { name: r.name as string, brandId: r.brand_id as string }]),
    ),
    products: productMap,
    values: valueMap,
    offers: offerMap,
    variants: new Map(
      variants.map((r) => [r.id as string, { productId: r.product_id as string, size: s(r.size) }]),
    ),
    stores: new Map(
      stores.map((r) => [
        r.id as string,
        { name: r.name as string, network: r.network as string, isExample: r.is_example === true },
      ]),
    ),
    summaries: new Map(
      summaries.map((r) => [
        r.product_id as string,
        {
          fromCents: n(r.from_price_cents),
          fromStatus: (s(r.from_price_status) as SummaryRow['fromStatus']) ?? null,
          fromCheckedAt: s(r.from_checked_at),
          counted: n(r.counted_offers) ?? 0,
          hasNoPriceOffer: r.has_no_price_offer === true,
        },
      ]),
    ),
    categories: new Map(
      categories.map((r) => [
        r.id as string,
        {
          parentId: s(r.parent_id),
          typeId: s(r.type_id),
          kind: r.kind as string,
          queryId: s(r.query_id),
        },
      ]),
    ),
    categoryProducts,
    collections: new Map(
      collections.map((r) => [
        r.id as string,
        {
          kind: r.kind as 'rule' | 'curated',
          queryId: s(r.query_id),
          minPublish: n(r.min_publish) ?? 3,
          minIndex: n(r.min_index) ?? 5,
        },
      ]),
    ),
    collectionItems: collectionItemMap,
    queries: new Map(
      queries.map((r) => [
        r.id as string,
        {
          typeId: s(r.type_id),
          filters: r.filters,
          includeIds: (r.include_ids as string[] | null) ?? [],
          excludeIds: (r.exclude_ids as string[] | null) ?? [],
          sort: (r.sort as string) ?? 'editorial',
          maxItems: n(r.max_items),
        },
      ]),
    ),
    pages: pageMap,
    pageByPath,
    nav: nav
      .map((r) => ({
        id: r.id as string,
        menu: r.menu as string,
        label: r.label as string,
        pageId: s(r.page_id),
        parentId: s(r.parent_id),
        position: n(r.position) ?? 0,
        photoKey: s(r.photo_key),
        photoDescription: s(r.photo_description),
        panelTitle: s(r.panel_title),
        allLabel: s(r.all_label),
      }))
      .sort((a, b) => a.position - b.position),
    searchTerms: searchTerms
      .map((r) => ({
        kind: r.kind as 'synonym' | 'popular',
        term: r.term as string,
        variants: (r.variants as string[] | null) ?? [],
        position: n(r.position) ?? 0,
      }))
      .sort((a, b) => a.position - b.position),
  };
}
