// Páginas de la web montadas desde la foto de la base (snapshot.ts). Funciones puras: las mismas
// reglas que los datos de ejemplo (precio válido de la vista, noindex de page_indexability, umbral de
// publicación de colecciones, Amazon sin cifra). Probado con una foto hecha a mano (build.test.ts) y
// contra Postgres + PostgREST con las migraciones (catalog.db-check.ts).
import {
  filterBlocks,
  findBlock,
  parseBlocks,
  parseSeo,
  type Block,
  type BlockLink,
  type BlockLinkItem,
  type FinderAudience,
  type RevisionSeo,
} from '@repo/core/content/blocks';
import { productTitle } from '@repo/core/content/title';
import {
  LISTING_PAGE_SIZE,
  matches,
  type ListingSelection,
} from '@repo/core/product-query/listing-query';
import { buildIndex, type SearchDoc, type SynonymGroup } from '@repo/core/search/search';
import type { SizeKind } from '@repo/core/types/product';
import type {
  BootFinderData,
  CatalogPageData,
  CollectionLinkData,
  ComparePageData,
  ComparePrice,
  ContentIndexData,
  ContentPageData,
  Crumb,
  FaqItem,
  FilterGroup,
  GiftPageData,
  GuidePageData,
  HomePageData,
  Href,
  NavGroup,
  NavigationData,
  NavLink,
  NavMenuItem,
  OfferView,
  PhotoKey,
  PriceCoverage,
  ProductNoun,
  ProductPageData,
  ProductSummary,
  SearchResults,
  SearchSettings,
  SitemapEntry,
  SubcategoryNav,
  SummaryPrice,
} from '../catalog-types';
import { GIFT_TIERS, PRICE_TIERS, giftTiersOf, maxPriceTiers } from '../price-tiers';
import { searchResults, type SearchEntry } from '../search-results';
import type { AttributeRow, PageRow, ProductRow, Snapshot } from './snapshot';
import { sourceTexts } from './texts';

const PHOTO_KEYS: readonly PhotoKey[] = [
  'unsplash-101',
  'unsplash-102',
  'unsplash-103',
  'unsplash-120',
  'unsplash-125',
];
const photoKey = (value: string | null | undefined): PhotoKey | null =>
  PHOTO_KEYS.includes(value as PhotoKey) ? (value as PhotoKey) : null;

const day = (iso: string | null | undefined) => (iso ? iso.slice(0, 10) : '');
const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase('es') + text.slice(1);
const sizeOrder = (a: string, b: string) => Number(a) - Number(b) || a.localeCompare(b);

/** Falta algo que la página necesita: mejor fallar (y verlo en la compilación) que pintar a medias. */
export class MissingContentError extends Error {}

/** Lectura de la foto con lo calculado una sola vez (bloques, listados, resúmenes). */
export class CatalogView {
  readonly t;
  private blocksCache = new Map<string, Block[]>();
  private listingCache = new Map<string, { id: string; reason: string | null }[]>();
  private summaryCache = new Map<string, ProductSummary>();
  private productPages = new Map<string, PageRow>();
  private attributeById: Map<string, AttributeRow>;

  constructor(readonly snap: Snapshot) {
    this.t = sourceTexts(snap.locale);
    for (const p of snap.pages.values()) {
      const id = p.kind === 'product' ? (p.aboutProductId ?? p.entityId) : null;
      if (id) this.productPages.set(id, p);
    }
    this.attributeById = new Map(snap.attributes.map((a) => [a.id, a]));
  }

  // --- Páginas, direcciones y migas ---------------------------------------------------------------

  blocks(page: PageRow): Block[] {
    let blocks = this.blocksCache.get(page.id);
    if (!blocks) {
      blocks = parseBlocks(page.blocks).blocks;
      this.blocksCache.set(page.id, blocks);
    }
    return blocks;
  }

  seo(page: PageRow): RevisionSeo {
    return parseSeo(page.seo);
  }

  pageAt(path: string): PageRow | null {
    const id = this.snap.pageByPath.get(path);
    return id ? (this.snap.pages.get(id) ?? null) : null;
  }

  page(id: string | null | undefined): PageRow | null {
    return id ? (this.snap.pages.get(id) ?? null) : null;
  }

  isBootFinder(page: PageRow) {
    return page.kind === 'static' && !!findBlock(this.blocks(page), 'boot_finder');
  }

  href(page: PageRow): Href {
    const segments = page.path.split('/');
    if (page.kind === 'home') return { kind: 'home' };
    if (page.section === 'content') return { kind: 'content', slug: segments[1]! };
    if (page.section === 'product') return { kind: 'product', slug: segments[1]! };
    if (page.kind === 'static' && page.staticRole === 'index') return { kind: 'contentIndex' };
    if (this.isBootFinder(page)) return { kind: 'bootFinder' };
    return { kind: 'path', path: segments };
  }

  /** Nombre de la página en migas y enlaces: el corto de la miga, el H1 o el title. */
  label(page: PageRow): string {
    const seo = this.seo(page);
    return this.fill(page, seo.breadcrumb ?? seo.h1 ?? seo.title ?? page.path);
  }

  h1(page: PageRow): string {
    const seo = this.seo(page);
    return this.fill(page, seo.h1 ?? seo.title ?? page.path);
  }

  /** "{n}" en los textos de una lista = su número real de productos (03 §7.4: "Las {N} mejores…"). */
  fill(page: PageRow, text: string): string {
    return text.includes('{n}') ? text.replaceAll('{n}', String(this.listing(page).length)) : text;
  }

  /**
   * ¿Se publica? Colecciones y regalos con menos productos de los que pide su colección (3 por
   * defecto; CLAUDE.md) no; una ficha sin producto visible (borrador o retirado) tampoco.
   */
  isPublished(page: PageRow): boolean {
    if (page.kind === 'collection' || page.kind === 'gift') {
      const col = page.entityId ? this.snap.collections.get(page.entityId) : undefined;
      return this.listing(page).length >= (col?.minPublish ?? 3);
    }
    if (page.kind === 'product') return !!this.productOfPage(page);
    // Sin programar todavía (PENDIENTES §21): marcas, ofertas, más vendidos y jugadores.
    if (['brand', 'deals', 'bestsellers', 'player'].includes(page.kind)) return false;
    return true;
  }

  linkTo(page: PageRow | null, label?: string): NavLink | null {
    if (!page || !this.isPublished(page)) return null;
    return { label: label ?? this.label(page), href: this.href(page) };
  }

  blockLink(link: BlockLink | undefined): NavLink | null {
    return link ? this.linkTo(this.page(link.page_id), link.label) : null;
  }

  ancestors(page: PageRow): PageRow[] {
    const chain: PageRow[] = [];
    const seen = new Set<string>([page.id]);
    for (let p = this.page(page.parentId); p && !seen.has(p.id); p = this.page(p.parentId)) {
      seen.add(p.id);
      if (p.kind !== 'home') chain.unshift(p);
    }
    return chain;
  }

  homeCrumb(): Crumb {
    return { label: this.t.home, href: { kind: 'home' } };
  }

  /** Inicio, los padres y la página (02-ux §3.4; 03 §7.1.2). */
  crumbs(page: PageRow, withSelf = true): Crumb[] {
    const chain = withSelf ? [...this.ancestors(page), page] : this.ancestors(page);
    return [this.homeCrumb(), ...chain.map((p) => ({ label: this.label(p), href: this.href(p) }))];
  }

  seoData(page: PageRow, fallback: { title: string; description: string }) {
    const seo = this.seo(page);
    return {
      title: this.fill(page, seo.title ?? fallback.title),
      description: this.fill(page, seo.description ?? fallback.description),
      noindex: !page.indexable,
    };
  }

  faq(page: PageRow): { title: string | null; items: FaqItem[] } {
    const block = findBlock(this.blocks(page), 'faq');
    return { title: block?.title ?? null, items: block?.items ?? [] };
  }

  collectionLinks(page: PageRow, role: string): CollectionLinkData[] {
    const block = findBlock(this.blocks(page), 'link_list', role);
    return (block?.items ?? []).flatMap((item) => this.collectionLink(item));
  }

  collectionLink(item: BlockLinkItem): CollectionLinkData[] {
    const target = this.page(item.page_id);
    if (!target || !this.isPublished(target)) return [];
    return [
      {
        title: item.title ?? this.h1(target),
        description: item.description ?? this.seo(target).description ?? '',
        href: this.href(target),
        photoDescription: item.photo_description ?? null,
      },
    ];
  }

  // --- Productos ------------------------------------------------------------------------------

  productOfPage(page: PageRow): ProductRow | null {
    const id = page.aboutProductId ?? page.entityId;
    return id ? (this.snap.products.get(id) ?? null) : null;
  }

  typeChain(typeId: string | null): string[] {
    const chain: string[] = [];
    for (let t = typeId ? this.snap.types.get(typeId) : undefined; t; ) {
      if (chain.includes(t.id)) break;
      chain.push(t.id);
      t = t.parentId ? this.snap.types.get(t.parentId) : undefined;
    }
    return chain;
  }

  /** Atributos del tipo, incluidos los heredados de sus padres (06 §5.0). */
  attributesOf(typeId: string | null): AttributeRow[] {
    const chain = this.typeChain(typeId);
    return this.snap.attributes.filter((a) => chain.includes(a.typeId));
  }

  /** Valores con fuente (sin fuente, el valor no existe si el atributo la exige; CLAUDE.md). */
  values(productId: string): Map<string, string[]> {
    const out = new Map<string, string[]>();
    for (const v of this.snap.values.get(productId) ?? []) {
      const attr = this.attributeById.get(v.attributeId);
      if (!attr || (attr.requiresSource && !v.source)) continue;
      out.set(attr.key, [...(out.get(attr.key) ?? []), v.value]);
    }
    return out;
  }

  valueLabel(attr: AttributeRow, values: string[]): string | null {
    if (values.length === 0) return null;
    return values
      .map((v) => {
        if (attr.valueKind === 'enum') return attr.options.find((o) => o.value === v)?.label ?? v;
        if (attr.valueKind === 'boolean') return v === 'true' ? this.t.yes : this.t.no;
        return attr.unit ? `${v} ${attr.unit}` : v;
      })
      .join(', ');
  }

  noun(typeId: string | null): ProductNoun {
    const type = typeId ? this.snap.types.get(typeId) : undefined;
    return type
      ? { singular: type.singular, plural: type.plural, gender: type.gender }
      : this.t.items;
  }

  typeLabel(typeId: string): string {
    const type = this.snap.types.get(typeId);
    return type ? capitalize(type.plural) : '';
  }

  sizeKind(product: ProductRow): SizeKind {
    return product.sizeKind ?? this.snap.types.get(product.typeId)?.sizeKind ?? 'not_needed';
  }

  /** Tallas que tienen las tiendas (de la variante de cada oferta disponible). */
  sizes(productId: string): { label: string; available: boolean }[] {
    const sizes = new Map<string, boolean>();
    for (const o of this.snap.offers.get(productId) ?? []) {
      const size = o.variantId ? this.snap.variants.get(o.variantId)?.size : null;
      if (!size) continue;
      sizes.set(size, (sizes.get(size) ?? false) || o.availability !== 'out_of_stock');
    }
    return [...sizes.entries()]
      .sort(([a], [b]) => sizeOrder(a, b))
      .map(([label, available]) => ({ label, available }));
  }

  price(productId: string): SummaryPrice {
    const s = this.snap.summaries.get(productId);
    if (s?.fromCents != null && s.fromStatus && s.fromCheckedAt) {
      return {
        kind: 'from',
        fromCents: s.fromCents,
        status: s.fromStatus,
        checkedAt: s.fromCheckedAt,
      };
    }
    // Sin cifra solo Amazon sin API (CLAUDE.md): "Precio: consúltalo en Amazon".
    if (s?.hasNoPriceOffer && this.availableOffers(productId).some((o) => this.isAmazon(o.storeId)))
      return { kind: 'amazon' };
    return { kind: 'none' };
  }

  isAmazon(storeId: string) {
    return this.snap.stores.get(storeId)?.network === 'amazon';
  }

  availableOffers(productId: string) {
    return (this.snap.offers.get(productId) ?? []).filter((o) => o.availability !== 'out_of_stock');
  }

  /** Foto de la oferta (feed o Amazon; nunca una copia): primero las que cuentan, luego el resto. */
  images(product: ProductRow) {
    const offers = [...(this.snap.offers.get(product.id) ?? [])].sort(
      (a, b) => Number(b.counts) - Number(a.counts),
    );
    const urls = [...new Set(offers.flatMap((o) => (o.imageUrl ? [o.imageUrl] : [])))];
    return urls.map((src) => ({ src, alt: product.name }));
  }

  summary(productId: string, reason: string | null = null): ProductSummary | null {
    const product = this.snap.products.get(productId);
    if (!product) return null;
    const key = `${productId}:${reason ?? ''}`;
    const cached = this.summaryCache.get(key);
    if (cached) return cached;
    const values = this.values(productId);
    const attrs = this.attributesOf(product.typeId);
    const price = this.price(productId);
    const filterValues: Record<string, string[]> = {};
    for (const attr of attrs) {
      const v = values.get(attr.key);
      if (attr.filterable && v?.length) filterValues[attr.key] = v;
    }
    const sizes = this.sizes(productId).filter((s) => s.available);
    if (sizes.length) filterValues.size = sizes.map((s) => s.label);
    if (price.kind === 'from') {
      filterValues.maxPrice = maxPriceTiers(price.fromCents);
      filterValues.giftTier = giftTiersOf(price.fromCents);
    }
    const page = this.productPages.get(productId);
    if (!page) return null;
    const summary: ProductSummary = {
      id: product.id,
      slug: page.path.split('/')[1]!,
      name: product.name,
      reason,
      typeLabel: this.typeLabel(product.typeId),
      typeId: product.typeId,
      sizeKind: this.sizeKind(product),
      tags: attrs.flatMap((attr) => {
        const label = attr.inRow ? this.valueLabel(attr, values.get(attr.key) ?? []) : null;
        return label ? [label] : [];
      }),
      image: this.images(product)[0] ?? null,
      price,
      filterValues,
      isExample: product.isExample,
    };
    this.summaryCache.set(key, summary);
    return summary;
  }

  summaries(items: readonly { id: string; reason?: string | null }[]): ProductSummary[] {
    return items.flatMap(({ id, reason }) => {
      const s = this.summary(id, reason ?? null);
      return s ? [s] : [];
    });
  }

  private editorialOrder(ids: Iterable<string>): string[] {
    return [...new Set(ids)]
      .flatMap((id) => {
        const p = this.snap.products.get(id);
        return p ? [p] : [];
      })
      .sort(
        (a, b) =>
          (b.editorialScore ?? -1) - (a.editorialScore ?? -1) || a.name.localeCompare(b.name, 'es'),
      )
      .map((p) => p.id);
  }

  /** Consulta guardada ("Selección", 09b §6.3): tipo, filtros, incluidos, excluidos, orden y tope. */
  private runQuery(queryId: string): string[] {
    const q = this.snap.queries.get(queryId);
    if (!q) return [];
    const types = q.typeId ? this.descendants(q.typeId) : null;
    const selection = toSelection(q.filters);
    let ids = this.editorialOrder(
      [...this.snap.products.values()]
        .filter((p) => !types || types.has(p.typeId))
        .filter((p) => !q.excludeIds.includes(p.id))
        .map((p) => p.id),
    ).filter((id) => {
      const s = this.summary(id);
      return s ? matches(s, selection) : false;
    });
    ids = [...new Set([...ids, ...q.includeIds.filter((id) => this.snap.products.has(id))])];
    if (q.sort === 'price_asc' || q.sort === 'price_desc') {
      const cents = (id: string) => {
        const p = this.price(id);
        return p.kind === 'from' ? p.fromCents : null;
      };
      ids = ids
        .filter((id) => cents(id) !== null)
        .sort((a, b) => (q.sort === 'price_asc' ? 1 : -1) * (cents(a)! - cents(b)!));
    }
    return q.maxItems ? ids.slice(0, q.maxItems) : ids;
  }

  private descendants(typeId: string): Set<string> {
    const out = new Set([typeId]);
    let grew = true;
    while (grew) {
      grew = false;
      for (const t of this.snap.types.values()) {
        if (t.parentId && out.has(t.parentId) && !out.has(t.id)) {
          out.add(t.id);
          grew = true;
        }
      }
    }
    return out;
  }

  /** Productos de una página, en su orden (categoría, colección o elegidos a mano), con su motivo. */
  listing(page: PageRow): { id: string; reason: string | null }[] {
    const cached = this.listingCache.get(page.id);
    if (cached) return cached;
    let items: { id: string; reason: string | null }[] = [];
    const chosen = this.blocks(page).find(
      (b): b is Extract<Block, { type: 'product_list' }> =>
        b.type === 'product_list' && (b.role ?? 'main') === 'main' && !!b.product_ids?.length,
    );
    if (chosen) {
      items = chosen.product_ids!.map((id) => ({ id, reason: null }));
    } else if ((page.kind === 'hub' || page.kind === 'subcategory') && page.entityId) {
      const category = this.snap.categories.get(page.entityId);
      const ids = category?.queryId
        ? this.runQuery(category.queryId)
        : this.editorialOrder(this.snap.categoryProducts.get(page.entityId) ?? []);
      items = ids.map((id) => ({ id, reason: null }));
    } else if (['collection', 'gift', 'player'].includes(page.kind) && page.entityId) {
      const col = this.snap.collections.get(page.entityId);
      items =
        col?.kind === 'rule' && col.queryId
          ? this.runQuery(col.queryId).map((id) => ({ id, reason: null }))
          : (this.snap.collectionItems.get(page.entityId) ?? []).map((i) => ({
              id: i.productId,
              reason: i.reason,
            }));
    }
    // Solo productos visibles y con ficha (sin ficha no hay dónde enlazarlos).
    items = items.filter((i) => this.snap.products.has(i.id) && this.productPages.has(i.id));
    this.listingCache.set(page.id, items);
    return items;
  }

  /** Tipo de lo que lista la página: el de su categoría o el de sus productos. */
  listingType(page: PageRow): string | null {
    if (page.entityId && (page.kind === 'hub' || page.kind === 'subcategory')) {
      const typeId = this.snap.categories.get(page.entityId)?.typeId;
      if (typeId) return typeId;
    }
    const types = new Set(this.listing(page).map((i) => this.snap.products.get(i.id)!.typeId));
    return types.size === 1 ? [...types][0]! : null;
  }

  productBlockList(page: PageRow, role: string): ProductSummary[] {
    const block = findBlock(this.blocks(page), 'product_list', role);
    return this.summaries((block?.product_ids ?? []).map((id) => ({ id })));
  }
}

function toSelection(filters: unknown): ListingSelection {
  if (typeof filters !== 'object' || filters === null || Array.isArray(filters)) return {};
  const out: ListingSelection = {};
  for (const [key, value] of Object.entries(filters)) {
    if (Array.isArray(value) && value.every((v) => typeof v === 'string')) out[key] = value;
  }
  return out;
}

// --- Navegación ----------------------------------------------------------------------------------

export function buildNavigation(view: CatalogView): NavigationData {
  const rows = view.snap.nav;
  const children = (parentId: string) => rows.filter((r) => r.parentId === parentId);
  const navLink = (row: (typeof rows)[number]) => view.linkTo(view.page(row.pageId), row.label);
  const groupsOf = (parentId: string): NavGroup[] =>
    children(parentId).flatMap((group) => {
      const links = children(group.id).flatMap((l) => navLink(l) ?? []);
      return links.length ? [{ label: group.label, links }] : [];
    });

  const menu: NavMenuItem[] = rows
    .filter((r) => r.menu === 'main' && !r.parentId)
    .flatMap((row) => {
      const groups = groupsOf(row.id);
      const own = navLink(row);
      const href = own?.href ?? groups[0]?.links[0]?.href;
      if (!href) return [];
      return [
        {
          label: row.label,
          href,
          panel: groups.length
            ? {
                title: row.panelTitle ?? row.label,
                all: own && row.allLabel ? { label: row.allLabel, href: own.href } : null,
                photo: photoKey(row.photoKey),
                photoDescription: row.photoDescription ?? '',
                groups,
              }
            : null,
        },
      ];
    });
  const footerColumns = rows
    .filter((r) => r.menu === 'footer' && !r.parentId)
    .flatMap((col) => {
      const links = children(col.id).flatMap((l) => navLink(l) ?? []);
      return links.length ? [{ title: col.label, links }] : [];
    });
  return { menu, footerColumns };
}

/** Subcategorías (08-ui 2 A): las del megamenú de la entrada más cercana (la página o sus padres). */
function subcategoriesOf(view: CatalogView, page: PageRow): SubcategoryNav | null {
  const nav = view.snap.nav;
  for (const p of [page, ...view.ancestors(page).reverse()]) {
    const row = nav.find((r) => r.menu === 'main' && !r.parentId && r.pageId === p.id);
    if (!row) continue;
    const groups = buildNavigation(view).menu.find((m) => m.label === row.label)?.panel?.groups;
    if (!groups?.length) return null;
    const title = row.panelTitle ?? view.h1(p);
    const isEntry = p.kind === 'static' && p.staticRole === 'entry';
    const noun = view.noun(view.listingType(p));
    return {
      title,
      rowLabel: isEntry ? view.t.moreEntry(title) : view.t.more(title),
      all: {
        label: row.allLabel ?? view.t.allOf(noun),
        href: view.href(p),
        shortLabel: isEntry ? view.t.everything : view.t.allOf(noun),
      },
      groups,
      rowGroupCount: isEntry ? 1 : Math.min(groups.length, 3),
    };
  }
  return null;
}

// --- Listados ----------------------------------------------------------------------------------

function filtersOf(view: CatalogView, typeId: string | null, products: ProductSummary[]) {
  const count = (key: string, value: string) =>
    products.filter((p) => p.filterValues[key]?.includes(value)).length;
  const noun = view.noun(typeId);
  const groups: { position: number; group: FilterGroup }[] = [];
  for (const attr of view.attributesOf(typeId)) {
    if (!attr.filterable || attr.valueKind !== 'enum') continue;
    const options = attr.options
      .map((o) => ({ value: o.value, label: o.label, count: count(attr.key, o.value) }))
      .filter((o) => o.count > 0);
    if (!options.length) continue;
    const noteLink = attr.noteLinkLabel
      ? view.linkTo(view.page(attr.noteLinkPageId), attr.noteLinkLabel)
      : null;
    groups.push({
      position: attr.sortOrder,
      group: {
        key: attr.key,
        param: attr.param ?? attr.key,
        label: attr.label,
        ...(attr.labelNote ? { labelNote: attr.labelNote } : {}),
        control: 'checkbox',
        options,
        ...(attr.note ? { note: attr.note } : {}),
        ...(noteLink ? { noteLink } : {}),
      },
    });
  }
  const type = typeId ? view.snap.types.get(typeId) : undefined;
  const priceOptions = PRICE_TIERS.map((tier) => ({
    value: tier,
    label: view.t.upTo(tier),
    count: count('maxPrice', tier),
  }));
  if (products.length) {
    groups.push({
      // Delante del atributo con ese `sort_order` (sin posición: después de todos).
      position: (type?.priceFilterPosition ?? Number.MAX_SAFE_INTEGER - 1) - 0.5,
      group: {
        key: 'maxPrice',
        param: 'precio',
        label: view.t.maxPrice,
        control: 'radio',
        options: priceOptions,
        note: view.t.priceNote(noun),
      },
    });
  }
  const sizes = [...new Set(products.flatMap((p) => p.filterValues.size ?? []))].sort(sizeOrder);
  if (sizes.length && (type?.sizeKind ?? 'not_needed') !== 'not_needed') {
    groups.push({
      position: Number.MAX_SAFE_INTEGER,
      group: {
        key: 'size',
        param: 'talla',
        label: view.t.size,
        labelNote: view.t.sizeNote,
        control: 'size',
        options: sizes.map((size) => ({ value: size, label: size, count: count('size', size) })),
      },
    });
  }
  return groups.sort((a, b) => a.position - b.position).map((g) => g.group);
}

/** Producto que lista la página y todas sus filas (para filtros y la dirección de resultados). */
export function listingSummaries(view: CatalogView, page: PageRow): ProductSummary[] {
  return view.summaries(view.listing(page));
}

/** Bloque hacia el asistente: a quién habla su texto (sin `audience`, a la familia). */
function finderAudience(blocks: Block[]): FinderAudience | null {
  const block = findBlock(blocks, 'finder_cta');
  return block ? (block.audience ?? 'family') : null;
}

export function buildCatalogPage(view: CatalogView, page: PageRow): CatalogPageData | null {
  const isEntry = page.kind === 'static' && page.staticRole === 'entry';
  const kind =
    page.kind === 'hub' || page.kind === 'subcategory' || page.kind === 'collection'
      ? page.kind
      : isEntry
        ? 'entry'
        : null;
  if (!kind || !view.isPublished(page)) return null;
  const blocks = view.blocks(page);
  const all = listingSummaries(view, page);
  const typeId = view.listingType(page);
  const short = findBlock(blocks, 'short_answer');
  const faq = view.faq(page);
  const h1 = view.h1(page);
  const segments = page.path.split('/');
  return {
    pageId: page.id,
    kind,
    path: kind === 'collection' ? [segments[1]!] : segments,
    ...(kind === 'collection' ? { href: view.href(page) } : {}),
    seo: view.seoData(page, { title: h1, description: '' }),
    h1,
    breadcrumbs: view.crumbs(page),
    productNoun: view.noun(typeId),
    products: all.slice(0, LISTING_PAGE_SIZE),
    productCount: all.length,
    filters: filtersOf(view, typeId, all),
    finderCta: finderAudience(blocks),
    shortAnswer: short ? { text: short.text, whatToLookAt: short.what_to_look_at ?? [] } : null,
    shortAnswerIsExample: page.isExample,
    dateModified: day(page.dateModified),
    related: view.collectionLinks(page, 'related'),
    faq: faq.items,
    faqIsExample: page.isExample,
    subcategories: subcategoriesOf(view, page),
  };
}

// --- Portada -----------------------------------------------------------------------------------

export function buildHomePage(view: CatalogView): HomePageData {
  const page = view.pageAt('');
  if (!page) throw new MissingContentError(
      'Falta la portada publicada (página home). En una base nueva, lanza antes la carga inicial: pnpm db:seed-content (docs/guia-carga-inicial.md).',
    );
  const blocks = view.blocks(page);
  const seo = view.seo(page);
  const require = <T>(value: T | null | undefined, what: string): T => {
    if (value == null) throw new MissingContentError(`Portada: falta ${what}.`);
    return value;
  };
  const intro = findBlock(blocks, 'intro');
  const season = findBlock(blocks, 'season');
  const seasonPage = season ? view.page(season.page_id) : null;
  const how = require(findBlock(blocks, 'how_we_choose'), 'el bloque how_we_choose');
  const howPage = require(view.page(how.page_id), 'la página de "Cómo elegimos"');
  const faq = view.faq(page);
  const h1 = require(seo.h1, 'el H1 (seo.h1)');
  return {
    pageId: page.id,
    seo: view.seoData(page, { title: h1, description: '' }),
    h1,
    commercialTitle: seo.commercial_title ?? '',
    intro: intro?.text ?? '',
    heroPhoto: require(photoKey(findBlock(blocks, 'photo')?.photo), 'la foto (bloque photo)'),
    entryLinks: view.collectionLinks(page, 'entry'),
    season:
      season && seasonPage && view.isPublished(seasonPage)
        ? {
            title: season.title,
            text: season.text,
            ctaLabel: season.cta_label,
            href: view.href(seasonPage),
            photo: require(photoKey(season.photo), 'la foto del bloque season'),
          }
        : null,
    productTypes: view.collectionLinks(page, 'product_types'),
    ideas: view.collectionLinks(page, 'ideas'),
    selection: view.productBlockList(page, 'selection'),
    budget: view.collectionLinks(page, 'budget'),
    finderCta: !!findBlock(blocks, 'finder_cta'),
    howWeChoose: {
      title: how.title,
      text: how.text,
      textIsExample: page.isExample,
      linkLabel: how.link_label,
      href: view.href(howPage),
      photo: require(photoKey(how.photo), 'la foto del bloque how_we_choose'),
    },
    faqTitle: faq.title ?? '',
    faq: faq.items,
    faqIsExample: page.isExample,
  };
}

// --- Ficha y comparador ------------------------------------------------------------------------

function offersOf(view: CatalogView, productId: string): OfferView[] {
  const byStore = new Map<string, ReturnType<CatalogView['availableOffers']>>();
  for (const o of view.snap.offers.get(productId) ?? []) {
    byStore.set(o.storeId, [...(byStore.get(o.storeId) ?? []), o]);
  }
  const rank = (o: OfferView) =>
    o.status === 'checked' || o.status === 'may_have_changed'
      ? o.availability === 'out_of_stock'
        ? 3
        : 0
      : o.status === 'no_price'
        ? 1
        : 2;
  return [...byStore.entries()]
    .map(([storeId, offers]) => {
      // La que cuenta más barata; si ninguna cuenta, la disponible; si no, cualquiera.
      const rep =
        offers.filter((o) => o.counts).sort((a, b) => a.priceCents! - b.priceCents!)[0] ??
        offers.find((o) => o.availability !== 'out_of_stock') ??
        offers[0]!;
      const store = view.snap.stores.get(storeId);
      const sizes = offers.flatMap((o) => {
        const size = o.variantId ? view.snap.variants.get(o.variantId)?.size : null;
        return size && o.availability !== 'out_of_stock' ? [size] : [];
      });
      return {
        id: rep.id,
        storeName: store?.name ?? '',
        isAmazon: store?.network === 'amazon',
        priceCents: rep.priceCents,
        status: rep.status,
        availability: rep.availability,
        checkedAt: rep.checkedAt,
        isExample: rep.isExample || !!store?.isExample,
        sizes: sizes.length ? [...new Set(sizes)].sort(sizeOrder) : null,
      };
    })
    .sort((a, b) => rank(a) - rank(b) || (a.priceCents ?? 0) - (b.priceCents ?? 0));
}

/** Página de la categoría principal del producto (para su miga) o la que le haga de padre. */
function primaryPage(view: CatalogView, product: ProductRow, page: PageRow): PageRow | null {
  const byCategory = [...view.snap.pages.values()].find(
    (p) =>
      (p.kind === 'hub' || p.kind === 'subcategory') &&
      p.entityId === product.primaryCategoryId &&
      !!product.primaryCategoryId,
  );
  return byCategory ?? view.page(page.parentId);
}

export function buildProductPage(view: CatalogView, slug: string): ProductPageData | null {
  const page = view.pageAt(`producto/${slug}`);
  const product = page && page.kind === 'product' ? view.productOfPage(page) : null;
  if (!page || !product) return null;
  const blocks = view.blocks(page);
  const values = view.values(product.id);
  const attrs = view.attributesOf(product.typeId);
  const summary = view.summary(product.id)!;
  const offers = offersOf(view, product.id);
  const counted = new Set(
    (view.snap.offers.get(product.id) ?? []).filter((o) => o.counts).map((o) => o.storeId),
  );
  const primary = primaryPage(view, product, page);
  const steps = findBlock(blocks, 'size_steps');
  const forWhom = findBlock(blocks, 'for_whom');
  const short = findBlock(blocks, 'short_answer');
  const seo = view.seo(page);
  const listedIn = [...view.snap.pages.values()].filter(
    (p) =>
      p.id !== primary?.id &&
      ['hub', 'subcategory', 'collection', 'gift'].includes(p.kind) &&
      view.listing(p).some((i) => i.id === product.id),
  );
  return {
    pageId: page.id,
    productId: product.id,
    slug,
    name: product.name,
    brandName: product.brandId ? (view.snap.brands.get(product.brandId) ?? null) : null,
    isExample: product.isExample,
    typeLabel: summary.typeLabel,
    sizeKind: summary.sizeKind,
    tags: summary.tags,
    seo: {
      // 03 §7.4 (ficha): "{Marca} {Modelo} {versión}: precios y análisis".
      title: seo.title ?? productTitle(product.name),
      description: seo.description ?? view.t.productDescription(product.name),
      noindex: !page.indexable,
    },
    breadcrumbs: primary ? view.crumbs(primary) : [view.homeCrumb()],
    images: view.images(product),
    shortAnswer: short?.text ?? null,
    fromCents: summary.price.kind === 'from' ? summary.price.fromCents : null,
    countedStores: counted.size,
    offers,
    sizes: view.sizes(product.id),
    sizeGuide: steps
      ? { steps: steps.steps, link: view.blockLink(steps.link), isExample: page.isExample }
      : null,
    forWhom: forWhom ? { yes: forWhom.yes, no: forWhom.no } : null,
    facts: attrs.flatMap((attr) => {
      const value = view.valueLabel(attr, values.get(attr.key) ?? []);
      if (!value) return [];
      const source = (view.snap.values.get(product.id) ?? []).find(
        (v) => v.attributeId === attr.id && v.source?.startsWith('https://'),
      )?.source;
      return [{ label: attr.label, value, sourceUrl: source ?? null }];
    }),
    versions: product.modelId
      ? view.summaries(
          [...view.snap.products.values()]
            .filter((p) => p.modelId === product.modelId && p.id !== product.id)
            .map((p) => ({ id: p.id })),
        )
      : [],
    alternatives: view.productBlockList(page, 'alternatives'),
    alsoIn: listedIn.flatMap((p) => view.linkTo(p) ?? []).slice(0, 6),
    dateModified: day(page.dateModified ?? product.updatedAt),
  };
}

function comparePrice(view: CatalogView, productId: string): ComparePrice {
  const offers = view.snap.offers.get(productId) ?? [];
  const cheapest = offers.filter((o) => o.counts).sort((a, b) => a.priceCents! - b.priceCents!)[0];
  if (cheapest?.priceCents != null && cheapest.checkedAt) {
    return {
      kind: 'from',
      fromCents: cheapest.priceCents,
      status: cheapest.status as 'checked' | 'may_have_changed',
      checkedAt: cheapest.checkedAt,
      offerId: cheapest.id,
      storeName: view.snap.stores.get(cheapest.storeId)?.name ?? '',
    };
  }
  const amazon = view
    .availableOffers(productId)
    .find((o) => o.status === 'no_price' && view.isAmazon(o.storeId));
  if (amazon) return { kind: 'amazon', offerId: amazon.id };
  if (offers.length && offers.every((o) => o.availability === 'out_of_stock'))
    return { kind: 'soldOut' };
  return { kind: 'unchecked' };
}

export function buildComparePage(view: CatalogView, ids: string[]): ComparePageData | null {
  const found = ids.filter((id) => view.snap.products.has(id) && view.summary(id));
  const first = found[0];
  if (!first) return null;
  const typeId = view.snap.products.get(first)!.typeId;
  const same = found.filter((id) => view.snap.products.get(id)!.typeId === typeId).slice(0, 3);
  const hub = [...view.snap.pages.values()].find(
    (p) =>
      p.kind === 'hub' &&
      !!p.entityId &&
      view.snap.categories.get(p.entityId)?.typeId === typeId &&
      view.isPublished(p),
  );
  const attrs = view.attributesOf(typeId).filter((a) => a.comparable);
  return {
    typeId,
    plural: view.noun(typeId).plural,
    breadcrumbs: hub ? [view.homeCrumb(), { label: view.label(hub), href: view.href(hub) }] : [view.homeCrumb()],
    listHref: hub ? view.href(hub) : { kind: 'home' },
    attributes: attrs.map((a) => ({ key: a.key, label: a.label })),
    products: same.map((id) => {
      const values = view.values(id);
      return {
        product: view.summary(id)!,
        price: comparePrice(view, id),
        values: Object.fromEntries(
          attrs.map((a) => [a.key, view.valueLabel(a, values.get(a.key) ?? [])]),
        ),
      };
    }),
    otherType: found
      .filter((id) => view.snap.products.get(id)!.typeId !== typeId)
      .map((id) => {
        const s = view.summary(id)!;
        return { label: s.name, href: { kind: 'product', slug: s.slug } };
      }),
    missingCount: ids.length - found.length,
    isExample: same.some((id) => view.snap.products.get(id)!.isExample),
  };
}

// --- Contenido, páginas de servicio y asistente ------------------------------------------------

function guideOf(view: CatalogView, page: PageRow, kind: 'guide' | 'static'): GuidePageData {
  const blocks = view.blocks(page);
  const h1 = view.h1(page);
  const short = findBlock(blocks, 'short_answer');
  const table = findBlock(blocks, 'guide_table');
  const aside = findBlock(blocks, 'aside');
  const asideCta = aside ? view.blockLink(aside.cta) : null;
  const collections = findBlock(blocks, 'link_list', 'collections');
  const recommended = findBlock(blocks, 'product_list', 'recommended');
  const faq = view.faq(page);
  return {
    pageId: page.id,
    kind,
    href: view.href(page),
    seo: view.seoData(page, { title: h1, description: '' }),
    h1,
    breadcrumbs: view.crumbs(page),
    datePublished: day(page.datePublished),
    dateModified: day(page.dateModified),
    shortAnswer: short?.text ?? null,
    shortAnswerIsExample: page.isExample,
    table: table
      ? {
          id: table.id,
          title: table.title,
          caption: table.caption,
          columns: table.columns,
          rows: table.rows,
          note: table.note ?? null,
          isExample: page.isExample,
        }
      : null,
    sections: filterBlocks(blocks, 'guide_section').map((s) => ({
      id: s.id,
      title: s.title,
      paragraphs: s.paragraphs,
      link: view.blockLink(s.link),
      isExample: page.isExample,
    })),
    faq: faq.items,
    faqIsExample: page.isExample,
    aside:
      aside && asideCta
        ? { photo: photoKey(aside.photo), photoDescription: aside.photo_description, cta: asideCta }
        : null,
    collections: collections
      ? {
          title: collections.title ?? '',
          items: collections.items.flatMap((i) => view.collectionLink(i)),
        }
      : null,
    products: recommended
      ? {
          title: recommended.title ?? '',
          items: view.summaries((recommended.product_ids ?? []).map((id) => ({ id }))),
        }
      : null,
    finderCta: finderAudience(blocks),
  };
}

function giftOf(view: CatalogView, page: PageRow): GiftPageData {
  const blocks = view.blocks(page);
  const h1 = view.h1(page);
  const roulette = findBlock(blocks, 'gift_roulette');
  const sizeGuide = findBlock(blocks, 'size_guide_link');
  const faq = view.faq(page);
  const featured = findBlock(blocks, 'product_list', 'featured');
  return {
    pageId: page.id,
    kind: 'gift',
    slug: page.path.split('/')[1]!,
    seo: view.seoData(page, { title: h1, description: '' }),
    h1,
    breadcrumbs: view.crumbs(page),
    photo: photoKey(findBlock(blocks, 'photo')?.photo),
    tiers: GIFT_TIERS.map(({ value, label }) => ({ value, label })),
    featured: featured
      ? view.summaries((featured.product_ids ?? []).map((id) => ({ id })))
      : view.summaries(view.listing(page)),
    sections: filterBlocks(blocks, 'gift_section').map((s) => ({
      id: s.id,
      title: s.title,
      note: s.note ?? null,
      products: view.summaries(s.product_ids.map((id) => ({ id }))),
    })),
    rouletteIds: (roulette?.product_ids ?? []).filter((id) => view.summary(id)),
    rouletteAudience: roulette?.audience ?? '',
    sizeGuide: sizeGuide ? view.blockLink({ label: sizeGuide.label, page_id: sizeGuide.page_id }) : null,
    others: view.collectionLinks(page, 'others'),
    faq: faq.items,
    faqIsExample: page.isExample,
    dateModified: day(page.dateModified),
  };
}

export function buildContentPage(view: CatalogView, slug: string): ContentPageData | null {
  const page = view.pageAt(`guias/${slug}`);
  if (!page || !view.isPublished(page)) return null;
  if (page.kind === 'guide') return guideOf(view, page, 'guide');
  if (page.kind === 'gift') return giftOf(view, page);
  if (page.kind === 'collection') return buildCatalogPage(view, page);
  return null;
}

export function contentSlugs(view: CatalogView): string[] {
  return [...view.snap.pages.values()]
    .filter((p) => p.section === 'content' && view.isPublished(p))
    .map((p) => p.path.split('/')[1]!);
}

const SERVICE_ROLES = ['about', 'legal', 'service'];
const isService = (view: CatalogView, p: PageRow) =>
  p.kind === 'static' && SERVICE_ROLES.includes(p.staticRole ?? '') && !view.isBootFinder(p);

export function buildServicePage(view: CatalogView, path: string[]): GuidePageData | null {
  const page = view.pageAt(path.join('/'));
  return page && isService(view, page) ? guideOf(view, page, 'static') : null;
}

export function servicePaths(view: CatalogView): string[][] {
  return [...view.snap.pages.values()]
    .filter((p) => isService(view, p))
    .map((p) => p.path.split('/'));
}

export function buildContentIndex(view: CatalogView): ContentIndexData {
  const page = [...view.snap.pages.values()].find(
    (p) => p.kind === 'static' && p.staticRole === 'index',
  );
  if (!page) throw new MissingContentError('Falta el índice de guías (página static, papel index).');
  const groups = findBlock(view.blocks(page), 'link_groups')?.groups ?? [];
  const h1 = view.h1(page);
  return {
    seo: view.seoData(page, { title: h1, description: '' }),
    h1,
    breadcrumbs: [view.homeCrumb(), { label: view.label(page) || view.t.guides, href: { kind: 'contentIndex' } }],
    groups: groups.flatMap((g) => {
      const links = g.links.flatMap((l) => view.blockLink(l) ?? []);
      return links.length ? [{ title: g.title, links }] : [];
    }),
  };
}

export function buildBootFinder(view: CatalogView): BootFinderData {
  const page = [...view.snap.pages.values()].find((p) => view.isBootFinder(p));
  if (!page) throw new MissingContentError('Falta el asistente (página static con bloque boot_finder).');
  const blocks = view.blocks(page);
  const finder = findBlock(blocks, 'boot_finder')!;
  const seen = new Set<string>();
  const products = finder.sources.flatMap(({ family, page_id }) => {
    const source = view.page(page_id);
    if (!source) return [];
    return listingSummaries(view, source).flatMap((s) => {
      if (seen.has(s.id)) return [];
      seen.add(s.id);
      return [{ ...s, family }];
    });
  });
  const h1 = view.h1(page);
  return {
    seo: view.seoData(page, { title: h1, description: '' }),
    h1,
    breadcrumbs: [view.homeCrumb(), { label: view.label(page), href: { kind: 'bootFinder' } }],
    photo: photoKey(findBlock(blocks, 'photo')?.photo),
    products,
    surfaceLinks: Object.fromEntries(
      Object.entries(finder.surface_links).flatMap(([surface, id]) => {
        const target = view.page(id);
        return target && view.isPublished(target) ? [[surface, view.href(target)]] : [];
      }),
    ),
  };
}

// --- Sitemap, buscador y precios ---------------------------------------------------------------

export function buildSitemap(view: CatalogView): SitemapEntry[] {
  return [...view.snap.pages.values()].flatMap((p): SitemapEntry[] => {
    if (!view.isPublished(p)) return [];
    const entry = (section: SitemapEntry['section']) => [
      {
        href: view.href(p),
        section,
        lastModified: day(p.dateModified ?? p.datePublished),
        noindex: !p.indexable,
      },
    ];
    if (p.kind === 'home' || p.kind === 'hub' || p.kind === 'subcategory') return entry('catalog');
    if (p.kind === 'static' && p.staticRole === 'index') return entry('content');
    if (p.kind === 'static' && (isService(view, p) || view.isBootFinder(p))) return entry('catalog');
    if (p.section === 'content') return entry('content');
    if (p.kind === 'product') return entry('product');
    return [];
  });
}

export function searchIndexOf(view: CatalogView) {
  const docs: SearchDoc<SearchEntry>[] = [];
  for (const p of view.snap.pages.values()) {
    if (!view.isPublished(p)) continue;
    const h1 = view.h1(p);
    const seo = view.seoData(p, { title: h1, description: '' });
    const hit = { title: h1, description: seo.description, href: view.href(p) };
    if (p.kind === 'guide') {
      docs.push({ id: `guide:${p.id}`, title: h1, keywords: seo.title, data: { kind: 'guide', hit } });
    } else if (['hub', 'subcategory', 'collection', 'gift'].includes(p.kind)) {
      docs.push({
        id: `page:${p.id}`,
        title: h1,
        keywords: seo.title,
        data: {
          kind: 'page',
          hit,
          products: listingSummaries(view, p).slice(0, LISTING_PAGE_SIZE),
          isHub: p.kind === 'hub',
        },
      });
    }
  }
  for (const id of view.snap.products.keys()) {
    const product = view.summary(id);
    if (!product) continue;
    const brand = view.snap.products.get(id)!.brandId;
    docs.push({
      id: `product:${id}`,
      title: product.name,
      keywords: [brand ? view.snap.brands.get(brand) : '', product.typeLabel, ...product.tags].join(' '),
      data: { kind: 'product', product },
    });
  }
  return buildIndex(docs);
}

export function synonymsOf(view: CatalogView): SynonymGroup[] {
  return view.snap.searchTerms
    .filter((t) => t.kind === 'synonym')
    .map((t) => ({ canonical: t.term, variants: t.variants }));
}

export function buildSearch(
  view: CatalogView,
  index: ReturnType<typeof searchIndexOf>,
  query: string,
  exact: boolean,
): SearchResults {
  return searchResults(index, synonymsOf(view), query, exact);
}

export function buildSearchSettings(view: CatalogView): SearchSettings {
  return {
    popular: view.snap.searchTerms.filter((t) => t.kind === 'popular').map((t) => t.term),
    isExample: false,
    shortcuts: view.snap.nav
      .filter((r) => r.menu === 'search.shortcuts' && !r.parentId)
      .flatMap((r) => view.linkTo(view.page(r.pageId), r.label) ?? []),
  };
}

export function buildPriceCoverage(view: CatalogView): PriceCoverage {
  return {
    hasValidPrices: [...view.snap.summaries.entries()].some(
      ([id, s]) => s.fromCents != null && !!s.fromStatus && view.snap.products.has(id),
    ),
    priceOnlySlugs: [...view.snap.pages.values()]
      .filter((p) => p.requiresPrices && p.section === 'content')
      .map((p) => p.path.split('/')[1]!),
  };
}

export function prebuiltCatalogPaths(view: CatalogView): string[][] {
  return [...view.snap.pages.values()]
    .filter(
      (p) =>
        (p.kind === 'hub' ||
          p.kind === 'subcategory' ||
          (p.kind === 'static' && p.staticRole === 'entry')) &&
        view.isPublished(p),
    )
    .map((p) => p.path.split('/'));
}

/** Página de catálogo o colección para la dirección de resultados (`[...path]` o `[slug]`). */
export function listingPage(view: CatalogView, path: string[]): PageRow | null {
  const catalog = view.pageAt(path.join('/'));
  if (catalog && buildCatalogPage(view, catalog)) return catalog;
  if (path.length === 1) {
    const collection = view.pageAt(`guias/${path[0]}`);
    if (collection?.kind === 'collection' && view.isPublished(collection)) return collection;
  }
  return null;
}
