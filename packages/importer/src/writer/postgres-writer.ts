/**
 * CatalogWriter sobre Postgres (local, CI o Supabase con su conexión directa). Usa la librería
 * `postgres` (sin dependencias). Toda la carga va en una transacción y cada fila en un punto de
 * guardado: si la base rechaza una fila (bloqueo de Amazon, ruta repetida…), se deshace solo esa.
 */
import postgres from 'postgres';
import type {
  AttributeRecord,
  CatalogWriter,
  CategoryRecord,
  CollectionRecord,
  OfferInput,
  ProductInput,
  ProductMatch,
  ProductStatus,
  PublicationSettings,
  ReviewInput,
  StoreRecord,
  TypeRecord,
} from './catalog-writer';

type Sql = postgres.Sql | postgres.TransactionSql;

/** Nombre → parte de dirección: minúsculas, sin tildes, guiones entre palabras. */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/ñ/g, 'n')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
}

/**
 * Conexión de una sola sesión (la carga va en una transacción). Admite el socket local en la forma de
 * psql (`postgresql:///base?host=/var/run/postgresql`), que la librería no lee de la dirección.
 */
export function connect(url: string): postgres.Sql {
  const socket = new URL(url).searchParams.get('host');
  // prepare: false: el pooler de Supabase en modo transacción no admite sentencias preparadas.
  const options = { max: 1, prepare: false, onnotice: () => {} };
  if (socket?.startsWith('/')) {
    const clean = new URL(url);
    clean.searchParams.delete('host');
    return postgres(clean.href, { ...options, host: socket });
  }
  return postgres(url, options);
}

export function createPostgresWriter(url: string): CatalogWriter {
  const sql = connect(url);
  return new PostgresWriter(sql, () => sql.end());
}

class PostgresWriter implements CatalogWriter {
  constructor(
    private readonly sql: Sql,
    private readonly end: () => Promise<void>,
  ) {}

  async transaction<T>(fn: (tx: CatalogWriter) => Promise<T>): Promise<T> {
    const root = this.sql as postgres.Sql;
    return (await root.begin((tx) => fn(new PostgresWriter(tx, async () => {})))) as T;
  }

  async savepoint<T>(fn: (tx: CatalogWriter) => Promise<T>): Promise<T> {
    const tx = this.sql as postgres.TransactionSql;
    return (await tx.savepoint((sp) => fn(new PostgresWriter(sp, async () => {})))) as T;
  }

  close() {
    return this.end();
  }

  async listStores(): Promise<StoreRecord[]> {
    const rows = await this.sql<
      { id: string; name: string; network: string; is_example: boolean }[]
    >`
      select id, name, network, is_example from public.stores order by name`;
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      network: r.network,
      isExample: r.is_example,
    }));
  }

  async createAmazonStore(): Promise<StoreRecord> {
    const [row] = await this.sql<{ id: string }[]>`
      insert into public.stores (name, network, kind, is_example)
      values ('Amazon', 'amazon', 'affiliate', false) returning id`;
    return { id: row!.id, name: 'Amazon', network: 'amazon', isExample: false };
  }

  async listTypes(): Promise<TypeRecord[]> {
    const rows = await this.sql<{ id: string; key: string; names: (string | null)[] }[]>`
      select t.id, t.key, array[tr.name_singular, tr.name_plural] as names
      from public.product_types t
      left join public.product_type_translations tr on tr.type_id = t.id and tr.locale = 'es'
      order by t.key`;
    return rows.map((r) => ({
      id: r.id,
      key: r.key,
      names: r.names.filter((n): n is string => !!n),
    }));
  }

  async listAttributes(typeId: string): Promise<AttributeRecord[]> {
    const rows = await this.sql<
      {
        id: string;
        key: string;
        value_kind: AttributeRecord['valueKind'];
        requires_source: boolean;
        options: { value: string; label: string | null }[] | null;
      }[]
    >`
      with recursive chain as (
        select id, parent_id from public.product_types where id = ${typeId}
        union all
        select t.id, t.parent_id from public.product_types t join chain c on t.id = c.parent_id
      )
      select a.id, a.key, a.value_kind, a.requires_source,
        (select json_agg(json_build_object('value', o.value, 'label', ot.label) order by o.sort_order)
           from public.attribute_options o
           left join public.attribute_option_translations ot on ot.option_id = o.id and ot.locale = 'es'
          where o.attribute_id = a.id) as options
      from public.attribute_definitions a
      where a.type_id in (select id from chain)
      order by a.sort_order, a.key`;
    return rows.map((r) => ({
      id: r.id,
      key: r.key,
      valueKind: r.value_kind,
      requiresSource: r.requires_source,
      options: (r.options ?? []).map((o) => ({ value: o.value, label: o.label ?? o.value })),
    }));
  }

  async listCategories(): Promise<CategoryRecord[]> {
    const rows = await this.sql<{ id: string; path: string; page_id: string }[]>`
      select c.id, pt.path, p.id as page_id
      from public.categories c
      join public.pages p on p.entity_id = c.id and p.kind in ('hub', 'subcategory')
      join public.page_translations pt on pt.page_id = p.id and pt.locale = 'es'`;
    return rows.map((r) => ({ id: r.id, path: r.path, pageId: r.page_id }));
  }

  async listCollections(): Promise<CollectionRecord[]> {
    const rows = await this.sql<{ id: string; path: string; kind: 'rule' | 'curated' }[]>`
      select c.id, pt.path, c.kind
      from public.collections c
      join public.pages p on p.entity_id = c.id and p.kind = 'collection'
      join public.page_translations pt on pt.page_id = p.id and pt.locale = 'es'`;
    return rows.map((r) => ({ id: r.id, path: r.path, kind: r.kind }));
  }

  async getPublicationSettings(): Promise<PublicationSettings> {
    const rows = await this.sql<{ key: string; value: unknown }[]>`
      select key, value from public.settings
      where key in ('amazon.associates_enrolled', 'publication.daily_limit',
                    'publication.alert_pause_threshold', 'publication.auto_paused')`;
    const get = (key: string) => rows.find((r) => r.key === key)?.value;
    return {
      amazonEnrolled: get('amazon.associates_enrolled') === true,
      dailyLimit: Number(get('publication.daily_limit') ?? 20),
      alertPauseThreshold: Number(get('publication.alert_pause_threshold') ?? 10),
      autoPaused: get('publication.auto_paused') === true,
    };
  }

  async countOpenImportAlerts(): Promise<number> {
    const [row] = await this.sql<{ n: number }[]>`
      select count(*)::integer as n from public.review_queue
      where kind = 'import_alert' and status = 'open'`;
    return row!.n;
  }

  async ensureSheetFeed(storeId: string): Promise<string> {
    const [found] = await this.sql<{ id: string }[]>`
      select id from public.feeds where store_id = ${storeId} and network = 'sheet' limit 1`;
    if (found) return found.id;
    const [row] = await this.sql<{ id: string }[]>`
      insert into public.feeds (store_id, network, url) values (${storeId}, 'sheet', 'hoja-de-productos')
      returning id`;
    return row!.id;
  }

  async startRun(feedId: string) {
    const [row] = await this.sql<{ id: string; started_at: Date }[]>`
      insert into public.import_runs (feed_id) values (${feedId}) returning id, started_at`;
    return { id: row!.id, startedAt: row!.started_at.toISOString() };
  }

  async finishRun(runId: string, status: 'done' | 'failed', stats: Record<string, unknown>) {
    await this.sql`
      update public.import_runs
      set status = ${status}, finished_at = now(), stats = ${this.sql.json(stats as postgres.JSONValue)}
      where id = ${runId}`;
  }

  private async match(
    via: ProductMatch['via'],
    query: Promise<{ id: string; name: string; brand: string | null; status: ProductStatus }[]>,
  ): Promise<ProductMatch | null> {
    const [row] = await query;
    return row
      ? { productId: row.id, via, name: row.name, brandName: row.brand, status: row.status }
      : null;
  }

  findByOffer(feedId: string, ref: string) {
    return this.match(
      'offer',
      this.sql`
        select p.id, p.name, b.name as brand, p.status from public.offers o
        join public.products p on p.id = o.product_id
        left join public.brands b on b.id = p.brand_id
        where o.feed_id = ${feedId} and o.store_ref = ${ref} limit 1`,
    );
  }

  findByEan(ean: string) {
    return this.match(
      'ean',
      this.sql`
        select p.id, p.name, b.name as brand, p.status from public.variants v
        join public.products p on p.id = v.product_id
        left join public.brands b on b.id = p.brand_id
        where v.gtin = ${ean} and not p.is_example limit 1`,
    );
  }

  findByAsin(asin: string) {
    return this.match(
      'asin',
      this.sql`
        select p.id, p.name, b.name as brand, p.status from public.variants v
        join public.products p on p.id = v.product_id
        left join public.brands b on b.id = p.brand_id
        where v.asin = ${asin} and not p.is_example limit 1`,
    );
  }

  async upsertBrand(name: string): Promise<string> {
    const slug = slugify(name);
    const [row] = await this.sql<{ id: string }[]>`
      insert into public.brands (name, slug) values (${name}, ${slug})
      on conflict (slug) do update set slug = excluded.slug
      returning id`;
    return row!.id;
  }

  async upsertModel(brandId: string, typeId: string, name: string): Promise<string> {
    const slug = slugify(name);
    const [row] = await this.sql<{ id: string }[]>`
      insert into public.product_models (brand_id, type_id, name, slug)
      values (${brandId}, ${typeId}, ${name}, ${slug})
      on conflict (brand_id, slug) do update set slug = excluded.slug
      returning id`;
    return row!.id;
  }

  async createProduct(input: ProductInput) {
    const [product] = await this.sql<{ id: string }[]>`
      insert into public.products (type_id, brand_id, model_id, name, status, primary_category_id)
      values (${input.typeId}, ${input.brandId}, ${input.modelId}, ${input.name}, 'draft',
              ${input.primaryCategoryId})
      returning id`;
    const [page] = await this.sql<{ id: string }[]>`
      insert into public.pages (kind, entity_id, parent_page_id)
      values ('product', ${product!.id}, ${input.parentPageId})
      returning id`;
    const base = slugify(input.name) || 'producto';
    const taken = await this.sql<{ path: string }[]>`
      select path from public.page_translations
      where locale = 'es' and (path = ${`producto/${base}`} or path like ${`producto/${base}-%`})`;
    const used = new Set(taken.map((t) => t.path));
    let slug = base;
    for (let n = 2; used.has(`producto/${slug}`); n++) slug = `${base}-${n}`;
    const [translation] = await this.sql<{ id: string }[]>`
      insert into public.page_translations (page_id, locale, path, date_published, date_modified)
      values (${page!.id}, 'es', ${`producto/${slug}`}, now(), now())
      returning id`;
    // Revisión publicada del importador, sin textos: la ficha automática se ve (si el producto está
    // publicado o es ficha básica) pero no se indexa hasta tener texto propio aprobado (CLAUDE.md, SEO;
    // page_indexability: 'no_own_text'). Sin revisión publicada, la clave pública no vería la página.
    const [revision] = await this.sql<{ id: string }[]>`
      insert into public.content_revisions (page_translation_id, number, status, author_kind)
      values (${translation!.id}, 1, 'published', 'importer')
      returning id`;
    await this.sql`
      update public.page_translations set published_revision_id = ${revision!.id}
      where id = ${translation!.id}`;
    return { id: product!.id, slug };
  }

  async updateProduct(id: string, input: ProductInput) {
    await this.sql`
      update public.products set
        name = ${input.name}, type_id = ${input.typeId}, brand_id = ${input.brandId},
        model_id = ${input.modelId}, primary_category_id = ${input.primaryCategoryId}
      where id = ${id}
        and (name, type_id, brand_id, model_id, primary_category_id) is distinct from
            (${input.name}, ${input.typeId}::uuid, ${input.brandId}::uuid, ${input.modelId}::uuid,
             ${input.primaryCategoryId}::uuid)`;
    await this.sql`
      update public.pages set parent_page_id = ${input.parentPageId}
      where kind = 'product' and entity_id = ${id}
        and parent_page_id is distinct from ${input.parentPageId}::uuid`;
  }

  async setStatus(id: string, status: ProductStatus) {
    await this.sql`
      update public.products set status = ${status}
      where id = ${id} and status is distinct from ${status}`;
  }

  async syncCategories(productId: string, categoryIds: string[]) {
    await this.sql`
      delete from public.product_categories
      where product_id = ${productId} and not (category_id = any (${categoryIds}::uuid[]))`;
    for (const categoryId of categoryIds) {
      await this.sql`
        insert into public.product_categories (category_id, product_id)
        values (${categoryId}, ${productId}) on conflict do nothing`;
    }
  }

  async syncCuratedCollections(productId: string, collectionIds: string[]) {
    await this.sql`
      delete from public.collection_items ci using public.collections c
      where ci.collection_id = c.id and c.kind = 'curated' and ci.product_id = ${productId}
        and not (ci.collection_id = any (${collectionIds}::uuid[]))`;
    for (const collectionId of collectionIds) {
      await this.sql`
        insert into public.collection_items (collection_id, product_id, position)
        select ${collectionId}, ${productId},
               coalesce(max(position), 0) + 1
        from public.collection_items where collection_id = ${collectionId}
        on conflict do nothing`;
    }
  }

  async syncAttributes(
    productId: string,
    values: { attributeId: string; values: string[] }[],
    source: string | null,
  ) {
    for (const { attributeId, values: list } of values) {
      await this.sql`
        delete from public.product_attribute_values
        where product_id = ${productId} and attribute_id = ${attributeId}
          and not (value = any (${list}::text[]))`;
      for (const value of list) {
        await this.sql`
          insert into public.product_attribute_values (product_id, attribute_id, value, source)
          values (${productId}, ${attributeId}, ${value}, ${source})
          on conflict (product_id, attribute_id, value) do update set source = excluded.source`;
      }
    }
  }

  async upsertVariant(productId: string, ids: { asin: string | null; ean: string | null }) {
    if (!ids.asin && !ids.ean) return;
    const [existing] = await this.sql<{ id: string }[]>`
      select id from public.variants
      where product_id = ${productId}
        and ((${ids.asin}::text is not null and asin = ${ids.asin})
          or (${ids.ean}::text is not null and gtin = ${ids.ean}))
      limit 1`;
    if (existing) {
      await this.sql`
        update public.variants
        set asin = coalesce(${ids.asin}, asin), gtin = coalesce(${ids.ean}, gtin)
        where id = ${existing.id}`;
    } else {
      await this.sql`
        insert into public.variants (product_id, asin, gtin) values (${productId}, ${ids.asin}, ${ids.ean})`;
    }
  }

  async findOfferPrice(feedId: string, ref: string) {
    const [row] = await this.sql<{ price_cents: number | null }[]>`
      select price_cents from public.offers where feed_id = ${feedId} and store_ref = ${ref}`;
    return row ? row.price_cents : undefined;
  }

  async upsertOffer(input: OfferInput) {
    const [row] = await this.sql<{ created: boolean }[]>`
      insert into public.offers (product_id, store_id, feed_id, store_ref, price_cents, affiliate_url,
                                 availability, checked_at, last_seen_at, image_url, is_example)
      values (${input.productId}, ${input.storeId}, ${input.feedId}, ${input.ref}, ${input.priceCents},
              ${input.link}, ${input.availability}, ${input.checkedAt}, now(), ${input.imageUrl}, false)
      on conflict (feed_id, store_ref) do update set
        product_id = excluded.product_id,
        price_cents = excluded.price_cents,
        affiliate_url = excluded.affiliate_url,
        availability = excluded.availability,
        checked_at = excluded.checked_at,
        last_seen_at = excluded.last_seen_at,
        image_url = excluded.image_url
      returning (xmax = 0) as created`;
    return { created: row!.created };
  }

  async listMissingOffers(feedId: string, seenRefs: string[]) {
    const rows = await this.sql<{ id: string; product_id: string; store_ref: string }[]>`
      select id, product_id, store_ref from public.offers
      where feed_id = ${feedId} and availability <> 'out_of_stock'
        and not (store_ref = any (${seenRefs}::text[]))`;
    return rows.map((r) => ({ id: r.id, productId: r.product_id, ref: r.store_ref }));
  }

  async countSheetOffers(feedId: string) {
    const [row] = await this.sql<{ n: number }[]>`
      select count(*)::integer as n from public.offers where feed_id = ${feedId}`;
    return row!.n;
  }

  async markOffersUnavailable(offerIds: string[]) {
    if (offerIds.length === 0) return;
    await this.sql`
      update public.offers set availability = 'out_of_stock' where id = any (${offerIds}::uuid[])`;
  }

  async refreshPriceSummary(productIds: string[]) {
    if (productIds.length === 0) return;
    await this.sql`select public.refresh_product_price_summary(${productIds}::uuid[])`;
  }

  async enqueueReview(input: ReviewInput) {
    await this.sql`
      insert into public.review_queue (kind, entity, entity_id, reason, details, created_by_kind)
      values ('import_alert', ${input.entity}, ${input.entityId}, ${input.reason},
              ${this.sql.json(input.details as postgres.JSONValue)}, 'importer')
      on conflict (kind, entity, entity_id, reason) where status = 'open'
      do update set details = excluded.details`;
  }
}
