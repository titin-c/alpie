/**
 * Carga inicial del contenido (ronda 13; usuario, 19-12-2026, 18-qa P2 A): lleva a una base nueva la
 * estructura (tipos, atributos, categorías, menú) y las páginas que hoy son datos de ejemplo, para que la
 * web compile contra la base real y la hoja de productos encuentre sus tipos y categorías. Después todo
 * se retoca con el editor del panel.
 *
 * Este archivo solo calcula QUÉ se escribiría (funciones puras, probadas en content-plan.test.ts); lo
 * escribe content-write.ts. La fuente es la de la web con datos de ejemplo (exampleCatalogSource): lo que
 * se ve hoy en local es lo que se carga, convertido a filas como las lee build.ts.
 *
 * Reglas:
 * - Ningún producto, tienda ni precio: los de ejemplo son inventados ("modelo A"). Los listados quedan
 *   vacíos hasta la primera hoja; las listas y regalos se publican solos al tener 3 productos.
 * - Todas las páginas llevan la marca "Ejemplo" (`pages.is_example`) y autor `agent`: la web la enseña y
 *   la publicación de producción sigue bloqueada (check-legal) hasta que una persona publique cada página
 *   en el editor, que es cuando deja de ser "Ejemplo".
 * - Idempotente: los identificadores salen del nombre de cada cosa (uuid v5) y lo que ya existe (misma
 *   ruta, misma clave de tipo…) se reutiliza sin tocarlo. Volver a lanzarlo no pisa lo editado.
 */
import { createHash } from 'node:crypto';
import {
  isBlock,
  type Block,
  type BlockLinkItem,
  type FinderAudience,
  type RevisionSeo,
} from '@repo/core/content/blocks';
import type { CatalogSource } from '../queries/catalog-source';
import type {
  BootFinderData,
  CatalogPageData,
  CollectionLinkData,
  ComparePageData,
  ContentIndexData,
  ContentPageData,
  FaqItem,
  FilterGroup,
  GuidePageData,
  HomePageData,
  Href,
  Locale,
  NavigationData,
  NavLink,
  ProductNoun,
  ProductSummary,
  SearchSettings,
} from '../queries/catalog-types';
import searchTerms from '../data/example-search-terms.json';

// --- Lo que se lee de la fuente de ejemplo ---------------------------------------------------------

export type ExampleContent = {
  navigation: NavigationData;
  home: HomePageData;
  catalog: CatalogPageData[];
  content: ContentPageData[];
  services: GuidePageData[];
  index: ContentIndexData;
  finder: BootFinderData;
  search: SearchSettings;
  priceOnlySlugs: string[];
  /** Comparador de un producto de cada tipo (para saber qué atributos se comparan). */
  compare: ComparePageData[];
};

export async function readExampleContent(
  source: CatalogSource,
  locale: Locale,
): Promise<ExampleContent> {
  const catalog = await Promise.all(
    (await source.listPrebuiltCatalogPaths(locale)).map((p) => source.getCatalogPage(locale, p)),
  );
  const content = await Promise.all(
    (await source.listContentSlugs(locale)).map((s) => source.getContentPage(locale, s)),
  );
  const services = await Promise.all(
    (await source.listServicePaths(locale)).map((p) => source.getServicePage(locale, p)),
  );
  const present = <T>(list: (T | null)[]) => list.filter((x): x is T => x !== null);
  const cat = present(catalog);
  const byType = new Map<string, string>();
  for (const page of cat) for (const p of page.products) byType.set(p.typeId, p.id);
  const compare = present(
    await Promise.all([...byType.values()].map((id) => source.getComparePage(locale, [id]))),
  );
  return {
    navigation: await source.getNavigation(locale),
    home: await source.getHomePage(locale),
    catalog: cat,
    content: present(content),
    services: present(services),
    index: await source.getContentIndex(locale),
    finder: await source.getBootFinder(locale),
    search: await source.getSearchSettings(locale),
    priceOnlySlugs: (await source.getPriceCoverage(locale)).priceOnlySlugs,
    compare,
  };
}

// --- Filas que se escriben -------------------------------------------------------------------------

export type TypePlan = {
  id: string;
  key: string;
  parentId: string | null;
  sizeKind: ProductSummary['sizeKind'];
  comparable: boolean;
  priceFilterPosition: number | null;
  noun: ProductNoun;
};

export type AttributePlan = {
  id: string;
  typeId: string;
  key: string;
  inRow: boolean;
  comparable: boolean;
  sortOrder: number;
  label: string;
  param: string;
  labelNote: string | null;
  note: string | null;
  noteLink: { pageId: string; label: string } | null;
  options: { id: string; value: string; label: string; sortOrder: number }[];
};

export type PagePlan = {
  id: string;
  kind: 'home' | 'hub' | 'subcategory' | 'collection' | 'gift' | 'guide' | 'static';
  staticRole: 'entry' | 'about' | 'service' | 'index' | 'tool' | null;
  entityId: string | null;
  parentId: string | null;
  requiresPrices: boolean;
  path: string;
  date: string | null;
  seo: RevisionSeo;
  blocks: Block[];
};

export type CategoryPlan = {
  id: string;
  parentId: string | null;
  typeId: string | null;
  kind: 'hub' | 'subcategory';
};

export type QueryPlan = {
  id: string;
  name: string;
  typeId: string;
  filters: Record<string, string[]>;
  maxItems: number;
};

export type CollectionPlan = { id: string; kind: 'rule' | 'curated'; queryId: string | null };

export type NavPlan = {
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

export type SearchTermPlan = { id: string; term: string; variants: string[]; position: number };

export type SeedPlan = {
  locale: Locale;
  types: TypePlan[];
  attributes: AttributePlan[];
  queries: QueryPlan[];
  categories: CategoryPlan[];
  collections: CollectionPlan[];
  /** En orden: cada página va después de su padre. */
  pages: PagePlan[];
  nav: NavPlan[];
  synonyms: SearchTermPlan[];
  /** Lo que no se lleva a la base y por qué (se enseña al lanzar el comando). */
  notes: string[];
};

/** Lo que ya hay en la base (se reutiliza; nunca se sobrescribe). */
export type ExistingContent = {
  typeIds: Map<string, string>;
  attributeIds: Map<string, string>;
  optionIds: Map<string, string>;
  /** Ruta → página (y su entidad: categoría o colección). */
  pages: Map<string, { id: string; entityId: string | null }>;
  /** Menús que ya tienen filas ('main', 'footer', 'search.shortcuts'): no se tocan. */
  menus: Set<string>;
};

export const emptyExisting = (): ExistingContent => ({
  typeIds: new Map(),
  attributeIds: new Map(),
  optionIds: new Map(),
  pages: new Map(),
  menus: new Set(),
});

// --- Identificadores estables (uuid v5, RFC 4122) ---------------------------------------------------

/** Espacio de nombres propio de esta carga (fijo: cambiarlo duplicaría todo en una base ya cargada). */
const NAMESPACE = 'c0a1f1e5-2d13-4c1b-9a51-0e2b6c7d8f13';

export function stableId(name: string): string {
  const ns = Buffer.from(NAMESPACE.replace(/-/g, ''), 'hex');
  const hash = createHash('sha1').update(ns).update(name, 'utf8').digest();
  hash[6] = (hash[6]! & 0x0f) | 0x50;
  hash[8] = (hash[8]! & 0x3f) | 0x80;
  const hex = hash.subarray(0, 16).toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

// --- Tipos de producto ------------------------------------------------------------------------------

/**
 * Tipos de los datos de ejemplo (`typeLabel` de cada producto) con su clave interna y dónde se lee su
 * nombre: el `productNoun` de su categoría (hub o subcategoría) o, si no tiene página propia, el nombre
 * de la etiqueta en singular y plural. La clave es interna (no se ve en la web; la hoja acepta también
 * el nombre). Botas y zapatillas de fútbol sala cuelgan de "calzado", que guarda sus atributos comunes
 * (campo, cierre, para quién: los mismos filtros en los dos hubs).
 */
type TypeSpec = {
  key: string;
  parent?: string;
  /** `typeLabel` de los productos de ejemplo de este tipo. */
  label?: string;
  /** Página cuyo `productNoun` da el nombre. */
  nounFrom?: string;
  noun?: ProductNoun;
  /** Páginas cuyos filtros dan los atributos del tipo. */
  attributesFrom?: string[];
  sizeKind?: ProductSummary['sizeKind'];
};

const TYPE_SPECS: TypeSpec[] = [
  {
    key: 'footwear',
    noun: { singular: 'calzado', plural: 'calzado', gender: 'masculine' },
    attributesFrom: ['botas-de-futbol', 'zapatillas-futbol-sala'],
    sizeKind: 'must_know',
  },
  { key: 'footwear.boots', parent: 'footwear', label: 'Botas', nounFrom: 'botas-de-futbol' },
  {
    key: 'footwear.futsal',
    parent: 'footwear',
    label: 'Fútbol sala',
    nounFrom: 'zapatillas-futbol-sala',
  },
  { key: 'balls', label: 'Balón', nounFrom: 'balones-de-futbol' },
  { key: 'goalkeeper_gloves', label: 'Guantes', nounFrom: 'guantes-de-portero' },
  { key: 'shin_guards', label: 'Espinilleras', nounFrom: 'espinilleras' },
  { key: 'shirts', label: 'Camiseta', nounFrom: 'camisetas-de-futbol' },
  {
    key: 'tactic_boards',
    label: 'Pizarra',
    nounFrom: 'material-de-entrenamiento/pizarras-tacticas',
  },
  { key: 'goals', label: 'Portería', nounFrom: 'porterias-de-futbol' },
  {
    key: 'training_cones',
    label: 'Conos',
    noun: { singular: 'cono', plural: 'conos', gender: 'masculine' },
  },
  {
    key: 'games',
    label: 'Juego',
    noun: { singular: 'juego', plural: 'juegos', gender: 'masculine' },
  },
  {
    key: 'whistles',
    label: 'Silbato',
    noun: { singular: 'silbato', plural: 'silbatos', gender: 'masculine' },
  },
  {
    key: 'scarves',
    label: 'Bufanda',
    noun: { singular: 'bufanda', plural: 'bufandas', gender: 'feminine' },
  },
  {
    key: 'bags',
    label: 'Bolsa',
    noun: { singular: 'bolsa', plural: 'bolsas', gender: 'feminine' },
  },
  {
    key: 'advent_calendars',
    label: 'Calendario',
    noun: { singular: 'calendario', plural: 'calendarios', gender: 'masculine' },
  },
];

/** Tipo de cada hub (sus subcategorías lo heredan). Los que mezclan tipos no llevan ninguno. */
const HUB_TYPES: Record<string, string | null> = {
  'botas-de-futbol': 'footwear.boots',
  'zapatillas-futbol-sala': 'footwear.futsal',
  'balones-de-futbol': 'balls',
  'guantes-de-portero': 'goalkeeper_gloves',
  espinilleras: 'shin_guards',
  'camisetas-de-futbol': 'shirts',
  'material-de-entrenamiento': null,
  'porterias-de-futbol': 'goals',
  'material-de-arbitro': null,
};
const SUBCATEGORY_TYPES: Record<string, string> = {
  'material-de-entrenamiento/pizarras-tacticas': 'tactic_boards',
};

/** Listas de precio: consulta guardada (03 §7.4) como en los datos de ejemplo; el resto, a mano. */
const PRICE_LIST = /^botas-de-futbol-por-menos-de-(\d+)-euros$/;
const RULE_LISTS: Record<string, { typeKey: string; maxPrice: string; maxItems: number }> = {
  'botas-de-futbol-baratas': { typeKey: 'footwear.boots', maxPrice: '50', maxItems: 8 },
};

// --- Conversión ------------------------------------------------------------------------------------

/** Ruta de la base (`page_translations.path`) de un enlace de la web. */
export function hrefPath(href: Href): string | null {
  switch (href.kind) {
    case 'home':
      return '';
    case 'path':
      return href.path.join('/');
    case 'content':
      return `guias/${href.slug}`;
    case 'contentIndex':
      return 'guias';
    case 'bootFinder':
      return 'encuentra-tu-bota';
    case 'product':
      return null;
  }
}

const PRICE_FILTERS = new Set(['maxPrice', 'size']);

export function planContentSeed(
  data: ExampleContent,
  existing: ExistingContent = emptyExisting(),
  locale: Locale = 'es',
): SeedPlan {
  const notes: string[] = [];
  const note = (text: string) => {
    if (!notes.includes(text)) notes.push(text);
  };

  // Páginas que se cargan: ruta → id (el de la base si ya existe).
  const pageIds = new Map<string, string>();
  const pageId = (path: string) => {
    let id = pageIds.get(path);
    if (!id) {
      id = existing.pages.get(path)?.id ?? stableId(`page:${locale}:${path}`);
      pageIds.set(path, id);
    }
    return id;
  };
  const known = new Set<string>([
    '',
    'guias',
    'encuentra-tu-bota',
    ...data.catalog.map((c) => c.path.join('/')),
    ...data.content.map((c) => contentPath(c)),
    ...data.services.map((s) => hrefPath(s.href)!),
  ]);
  /** Página enlazada (solo si se carga; si no, se apunta y el enlace no se lleva). */
  const target = (href: Href, where: string): string | null => {
    const path = hrefPath(href);
    if (path !== null && known.has(path)) return pageId(path);
    note(
      path === null
        ? `${where}: enlace a una ficha de producto de ejemplo (no se lleva).`
        : `${where}: enlace a /${path}/, que no es una página de la base (no se lleva).`,
    );
    return null;
  };
  const blockLink = (link: NavLink | null | undefined, where: string) => {
    if (!link) return undefined;
    const id = target(link.href, where);
    return id ? { label: link.label, page_id: id } : undefined;
  };
  const linkItems = (items: CollectionLinkData[], where: string): BlockLinkItem[] =>
    items.flatMap((item) => {
      const id = target(item.href, where);
      if (!id) return [];
      return [
        {
          page_id: id,
          title: item.title,
          ...(item.description ? { description: item.description } : {}),
          ...(item.photoDescription ? { photo_description: item.photoDescription } : {}),
        },
      ];
    });
  const faqBlock = (items: FaqItem[], title?: string | null): Block[] =>
    items.length
      ? [{ type: 'faq', ...(title ? { title } : {}), items: items.map((i) => ({ ...i })) }]
      : [];

  // Tipos ------------------------------------------------------------------------------------------
  const typeId = (key: string) => existing.typeIds.get(key) ?? stableId(`type:${key}`);
  const catalogByPath = new Map(data.catalog.map((c) => [c.path.join('/'), c]));
  const allSummaries = [
    ...data.catalog.flatMap((c) => c.products),
    ...data.home.selection,
    ...data.finder.products,
  ];
  const types: TypePlan[] = [];
  const attributes: AttributePlan[] = [];
  for (const spec of TYPE_SPECS) {
    const id = typeId(spec.key);
    const ofType = allSummaries.filter((p) => spec.label && p.typeLabel === spec.label);
    const nounPage = spec.nounFrom ? catalogByPath.get(spec.nounFrom) : undefined;
    if (spec.nounFrom && !nounPage)
      throw new Error(`Tipo ${spec.key}: falta la página ${spec.nounFrom}`);
    const noun = nounPage?.productNoun ?? spec.noun!;
    const sizeKind = spec.sizeKind ?? ofType[0]?.sizeKind ?? 'not_needed';
    const exampleTypeId = ofType[0]?.typeId;
    const compare = data.compare.find((c) => c.typeId === exampleTypeId);
    types.push({
      id,
      key: spec.key,
      parentId: spec.parent ? typeId(spec.parent) : null,
      sizeKind,
      comparable: (compare?.attributes.length ?? 0) > 0,
      priceFilterPosition: null,
      noun: { ...noun },
    });

    // Atributos: los filtros de sus páginas (sin precio ni talla, que salen de las ofertas).
    if (!spec.attributesFrom) continue;
    const groups = new Map<string, FilterGroup>();
    const order: string[] = [];
    for (const path of spec.attributesFrom) {
      const page = catalogByPath.get(path);
      if (!page) throw new Error(`Tipo ${spec.key}: falta la página ${path}`);
      for (const g of page.filters) {
        if (PRICE_FILTERS.has(g.key)) continue;
        const prev = groups.get(g.key);
        if (!prev) {
          groups.set(g.key, { ...g, options: [...g.options] });
          order.push(g.key);
        } else {
          for (const o of g.options)
            if (!prev.options.some((p) => p.value === o.value)) prev.options.push(o);
        }
      }
    }
    const comparedKeys = new Set(data.compare.flatMap((c) => c.attributes.map((a) => a.key)));
    const childLabels = TYPE_SPECS.filter((t) => t.parent === spec.key).map((t) => t.label);
    const tags = new Set(
      allSummaries.filter((p) => childLabels.includes(p.typeLabel)).flatMap((p) => p.tags),
    );
    order.forEach((key, i) => {
      const g = groups.get(key)!;
      const attrId =
        existing.attributeIds.get(`${id}:${key}`) ?? stableId(`attr:${spec.key}:${key}`);
      attributes.push({
        id: attrId,
        typeId: id,
        key,
        inRow: g.options.some((o) => tags.has(o.label)),
        comparable: comparedKeys.has(key),
        sortOrder: i + 1,
        label: g.label,
        param: g.param,
        labelNote: g.labelNote ?? null,
        note: g.note ?? null,
        noteLink: g.noteLink
          ? (() => {
              const linked = target(g.noteLink.href, `Filtro "${g.label}"`);
              return linked ? { pageId: linked, label: g.noteLink.label } : null;
            })()
          : null,
        options: g.options.map((o, j) => ({
          id:
            existing.optionIds.get(`${attrId}:${o.value}`) ??
            stableId(`option:${spec.key}:${key}:${o.value}`),
          value: o.value,
          label: o.label,
          sortOrder: j + 1,
        })),
      });
    });
    // Precio delante del atributo que lo sigue en los filtros de la página (build.ts: posición - 0,5).
    const first = catalogByPath
      .get(spec.attributesFrom[0]!)!
      .filters.filter((g) => g.key !== 'size');
    const after = first[first.findIndex((g) => g.key === 'maxPrice') + 1];
    const position = after ? order.indexOf(after.key) + 1 : null;
    for (const t of types.filter((t) => t.parentId === id || t.id === id))
      t.priceFilterPosition = position || null;
  }
  // Los hijos se crean después: el precio se pone también en los que aún no estaban.
  const footwear = types.find((t) => t.key === 'footwear')!;
  for (const t of types.filter((t) => t.parentId === footwear.id))
    t.priceFilterPosition = footwear.priceFilterPosition;
  const typeByKey = new Map(types.map((t) => [t.key, t]));

  // Categorías y páginas de catálogo --------------------------------------------------------------
  const categories: CategoryPlan[] = [];
  const queries: QueryPlan[] = [];
  const collections: CollectionPlan[] = [];
  const pages: PagePlan[] = [];
  const categoryId = (path: string) => {
    const page = existing.pages.get(path);
    return page?.entityId ?? stableId(`category:${path}`);
  };

  const seoOf = (
    h1: string,
    seo: { title: string; description: string },
    crumbLabel: string | undefined,
    extra: RevisionSeo = {},
  ): RevisionSeo => ({
    title: seo.title,
    ...(seo.description ? { description: seo.description } : {}),
    h1,
    ...(crumbLabel && crumbLabel !== h1 ? { breadcrumb: crumbLabel } : {}),
    ...extra,
  });
  const parentOf = (crumbs: { href: Href }[]): string | null => {
    // La miga anterior a la página (sin Inicio: la portada no hace de padre en las de catálogo).
    const parent = crumbs[crumbs.length - 2];
    const path = parent ? hrefPath(parent.href) : null;
    return path ? pageId(path) : null;
  };
  const shortAnswerBlock = (s: { text: string; whatToLookAt: string[] } | null): Block[] =>
    s
      ? [
          {
            type: 'short_answer',
            text: s.text,
            ...(s.whatToLookAt.length ? { what_to_look_at: [...s.whatToLookAt] } : {}),
          },
        ]
      : [];
  // Acceso al asistente: sin `audience` cuando habla a la familia (lo de siempre).
  const finderBlock = (audience: FinderAudience | null): Block[] =>
    audience ? [{ type: 'finder_cta', ...(audience === 'self' ? { audience } : {}) } as Block] : [];
  const listingBlocks = (c: CatalogPageData, where: string): Block[] => {
    const related = linkItems(c.related, where);
    return [
      ...shortAnswerBlock(c.shortAnswer),
      // Listado principal (con candado en el editor): vacío = el de la categoría o la colección.
      ...(c.kind === 'entry' ? [] : [{ type: 'product_list', role: 'main' } as Block]),
      ...finderBlock(c.finderCta),
      ...(related.length ? [{ type: 'link_list', role: 'related', items: related } as Block] : []),
      ...faqBlock(c.faq),
    ];
  };

  for (const c of data.catalog) {
    const path = c.path.join('/');
    const where = `/${path}/`;
    const crumb = c.breadcrumbs[c.breadcrumbs.length - 1]?.label;
    if (c.kind === 'hub' || c.kind === 'subcategory') {
      const hubPath = c.path[0]!;
      const typeKey = SUBCATEGORY_TYPES[path] ?? HUB_TYPES[hubPath];
      if (typeKey === undefined) throw new Error(`Hub sin tipo asignado: ${hubPath}`);
      const id = categoryId(path);
      categories.push({
        id,
        parentId: c.kind === 'subcategory' ? categoryId(hubPath) : null,
        typeId: typeKey ? typeByKey.get(typeKey)!.id : null,
        kind: c.kind,
      });
      pages.push({
        id: pageId(path),
        kind: c.kind,
        staticRole: null,
        entityId: id,
        parentId: c.kind === 'subcategory' ? pageId(hubPath) : null,
        requiresPrices: false,
        path,
        date: c.dateModified || null,
        seo: seoOf(c.h1, c.seo, crumb),
        blocks: listingBlocks(c, where),
      });
    } else if (c.kind === 'entry') {
      pages.push({
        id: pageId(path),
        kind: 'static',
        staticRole: 'entry',
        entityId: null,
        parentId: null,
        requiresPrices: false,
        path,
        date: c.dateModified || null,
        seo: seoOf(c.h1, c.seo, crumb),
        blocks: listingBlocks(c, where),
      });
      if (c.productCount) note(`${where}: los productos de ejemplo no se llevan (lista vacía).`);
    }
  }

  // Páginas de contenido (/guias/…) --------------------------------------------------------------
  for (const c of data.content) {
    const path = contentPath(c);
    const slug = path.split('/')[1]!;
    const where = `/${path}/`;
    const crumb = c.breadcrumbs[c.breadcrumbs.length - 1]?.label;
    const parentId = parentOf(c.breadcrumbs) ?? pageId('');
    const requiresPrices = data.priceOnlySlugs.includes(slug);
    if (c.kind === 'collection') {
      const existingEntity = existing.pages.get(path)?.entityId;
      const colId = existingEntity ?? stableId(`collection:${path}`);
      const euros = PRICE_LIST.exec(slug)?.[1];
      const rule = euros
        ? { typeKey: 'footwear.boots', maxPrice: euros, maxItems: 10 }
        : RULE_LISTS[slug];
      if (!existingEntity) {
        if (rule) {
          const queryId = stableId(`query:${path}`);
          queries.push({
            id: queryId,
            name: c.h1,
            typeId: typeByKey.get(rule.typeKey)!.id,
            filters: { maxPrice: [rule.maxPrice] },
            maxItems: rule.maxItems,
          });
          collections.push({ id: colId, kind: 'rule', queryId });
        } else {
          collections.push({ id: colId, kind: 'curated', queryId: null });
        }
      }
      // "Las 10 mejores…": en los datos de ejemplo el número es el recuento; en la base, {n} (03 §7.4).
      const count = (text: string) =>
        text
          .replace(new RegExp(`\\bLas ${c.productCount} mejores\\b`, 'g'), 'Las {n} mejores')
          .replace(new RegExp(`: ${c.productCount} `, 'g'), ': {n} ');
      pages.push({
        id: pageId(path),
        kind: 'collection',
        staticRole: null,
        entityId: colId,
        parentId,
        requiresPrices,
        path,
        date: c.dateModified || null,
        seo: seoOf(
          count(c.h1),
          { title: count(c.seo.title), description: count(c.seo.description) },
          crumb,
        ),
        blocks: listingBlocks(c, where),
      });
      if (!rule && c.productCount)
        note(`${where}: selección hecha a mano; sus productos de ejemplo no se llevan.`);
    } else if (c.kind === 'gift') {
      const existingEntity = existing.pages.get(path)?.entityId;
      const colId = existingEntity ?? stableId(`collection:${path}`);
      if (!existingEntity) collections.push({ id: colId, kind: 'curated', queryId: null });
      const others = linkItems(c.others, where);
      const size = c.sizeGuide ? blockLink(c.sizeGuide, where) : undefined;
      pages.push({
        id: pageId(path),
        kind: 'gift',
        staticRole: null,
        entityId: colId,
        parentId,
        requiresPrices,
        path,
        date: c.dateModified || null,
        seo: seoOf(c.h1, c.seo, crumb),
        blocks: [
          ...(c.photo ? [{ type: 'photo', photo: c.photo } as Block] : []),
          ...c.sections.map((s): Block => ({
            type: 'gift_section',
            id: s.id,
            title: s.title,
            ...(s.note ? { note: s.note } : {}),
            product_ids: [],
          })),
          ...(c.rouletteAudience
            ? [{ type: 'gift_roulette', product_ids: [], audience: c.rouletteAudience } as Block]
            : []),
          ...(size
            ? [{ type: 'size_guide_link', label: size.label, page_id: size.page_id } as Block]
            : []),
          ...(others.length ? [{ type: 'link_list', role: 'others', items: others } as Block] : []),
          ...faqBlock(c.faq),
        ],
      });
      note(
        `${where}: las ideas de regalo de ejemplo no se llevan (se publica al tener 3 productos).`,
      );
    } else if (c.kind === 'guide' || c.kind === 'static') {
      pages.push(guidePlan(c, 'guide', null, parentId, path, crumb));
    }
  }

  // Servicio ("Cómo elegimos", Afiliación, Autenticidad), índice de guías y asistente ---------------
  for (const s of data.services) {
    const path = hrefPath(s.href)!;
    const crumb = s.breadcrumbs[s.breadcrumbs.length - 1]?.label;
    pages.push(
      guidePlan(s, 'static', path === 'como-elegimos' ? 'about' : 'service', null, path, crumb),
    );
  }
  function guidePlan(
    g: GuidePageData,
    kind: 'guide' | 'static',
    role: 'about' | 'service' | null,
    parentId: string | null,
    path: string,
    crumb: string | undefined,
  ): PagePlan {
    const where = `/${path}/`;
    const blocks: Block[] = [];
    if (g.shortAnswer) blocks.push({ type: 'short_answer', text: g.shortAnswer });
    if (g.table)
      blocks.push({
        type: 'guide_table',
        id: g.table.id,
        title: g.table.title,
        caption: g.table.caption,
        columns: [...g.table.columns],
        rows: g.table.rows.map((r) => ({ header: r.header, cells: [...r.cells] })),
        ...(g.table.note ? { note: g.table.note } : {}),
      });
    for (const s of g.sections) {
      const link = blockLink(s.link, where);
      blocks.push({
        type: 'guide_section',
        id: s.id,
        title: s.title,
        paragraphs: [...s.paragraphs],
        ...(link ? { link } : {}),
      });
    }
    if (g.aside) {
      const cta = blockLink(g.aside.cta, where);
      if (cta)
        blocks.push({
          type: 'aside',
          ...(g.aside.photo ? { photo: g.aside.photo } : {}),
          photo_description: g.aside.photoDescription,
          cta,
        });
    }
    if (g.collections) {
      const items = linkItems(g.collections.items, where);
      if (items.length)
        blocks.push({
          type: 'link_list',
          role: 'collections',
          ...(g.collections.title ? { title: g.collections.title } : {}),
          items,
        });
    }
    blocks.push(...finderBlock(g.finderCta));
    if (g.products?.items.length)
      note(`${where}: productos recomendados de ejemplo (no se llevan).`);
    blocks.push(...faqBlock(g.faq));
    return {
      id: pageId(path),
      kind,
      staticRole: role,
      entityId: null,
      parentId,
      requiresPrices: false,
      path,
      date: g.dateModified || g.datePublished || null,
      seo: seoOf(g.h1, g.seo, crumb),
      blocks,
    };
  }

  const idx = data.index;
  pages.push({
    id: pageId('guias'),
    kind: 'static',
    staticRole: 'index',
    entityId: null,
    parentId: null,
    requiresPrices: false,
    path: 'guias',
    date: null,
    seo: seoOf(idx.h1, idx.seo, idx.breadcrumbs[idx.breadcrumbs.length - 1]?.label),
    blocks: [
      {
        type: 'link_groups',
        groups: idx.groups.flatMap((g) => {
          const links = g.links.flatMap((l) => blockLink(l, 'Índice de guías') ?? []);
          return links.length ? [{ title: g.title, links }] : [];
        }),
      },
    ],
  });

  const f = data.finder;
  const familyPage: Record<string, string> = {
    boots: 'botas-de-futbol',
    futsal: 'zapatillas-futbol-sala',
  };
  const families = [...new Set(f.products.map((p) => p.family))];
  pages.push({
    id: pageId('encuentra-tu-bota'),
    kind: 'static',
    staticRole: 'tool',
    entityId: null,
    parentId: null,
    requiresPrices: false,
    path: 'encuentra-tu-bota',
    date: null,
    seo: seoOf(f.h1, f.seo, f.breadcrumbs[f.breadcrumbs.length - 1]?.label),
    blocks: [
      ...(f.photo ? [{ type: 'photo', photo: f.photo } as Block] : []),
      {
        type: 'boot_finder',
        sources: families.map((family) => ({ family, page_id: pageId(familyPage[family]!) })),
        surface_links: Object.fromEntries(
          Object.entries(f.surfaceLinks).flatMap(([surface, href]) => {
            const id = target(href, 'Asistente');
            return id ? [[surface, id]] : [];
          }),
        ),
      },
    ],
  });

  // Portada ---------------------------------------------------------------------------------------
  const h = data.home;
  const homeLinks = (
    role: 'entry' | 'product_types' | 'ideas' | 'budget',
    items: CollectionLinkData[],
  ) => {
    const list = linkItems(items, 'Portada');
    return list.length ? [{ type: 'link_list', role, items: list } as Block] : [];
  };
  const seasonPage = h.season ? target(h.season.href, 'Portada (temporada)') : null;
  const howPage = target(h.howWeChoose.href, 'Portada ("Cómo elegimos")');
  if (!howPage) throw new Error('Portada: falta la página de "Cómo elegimos".');
  if (h.selection.length) note('Portada: la selección de productos de ejemplo no se lleva.');
  pages.unshift({
    id: pageId(''),
    kind: 'home',
    staticRole: null,
    entityId: null,
    parentId: null,
    requiresPrices: false,
    path: '',
    date: null,
    seo: seoOf(
      h.h1,
      h.seo,
      undefined,
      h.commercialTitle ? { commercial_title: h.commercialTitle } : {},
    ),
    blocks: [
      ...(h.intro ? [{ type: 'intro', text: h.intro } as Block] : []),
      { type: 'photo', photo: h.heroPhoto },
      ...homeLinks('entry', h.entryLinks),
      ...(h.season && seasonPage
        ? [
            {
              type: 'season',
              title: h.season.title,
              text: h.season.text,
              cta_label: h.season.ctaLabel,
              page_id: seasonPage,
              photo: h.season.photo,
            } as Block,
          ]
        : []),
      ...homeLinks('product_types', h.productTypes),
      ...homeLinks('ideas', h.ideas),
      ...homeLinks('budget', h.budget),
      ...(h.finderCta ? [{ type: 'finder_cta' } as Block] : []),
      {
        type: 'how_we_choose',
        title: h.howWeChoose.title,
        text: h.howWeChoose.text,
        link_label: h.howWeChoose.linkLabel,
        page_id: howPage,
        photo: h.howWeChoose.photo,
      },
      ...faqBlock(h.faq, h.faqTitle),
    ],
  });

  // Menú, pie y accesos del buscador ----------------------------------------------------------------
  const nav: NavPlan[] = [];
  const navRow = (
    row: Omit<NavPlan, 'id' | 'photoKey' | 'photoDescription' | 'panelTitle' | 'allLabel'> &
      Partial<NavPlan>,
    name: string,
  ): NavPlan => {
    const r: NavPlan = {
      photoKey: null,
      photoDescription: null,
      panelTitle: null,
      allLabel: null,
      ...row,
      id: stableId(`nav:${locale}:${name}`),
    };
    nav.push(r);
    return r;
  };
  const skipMenu = (menu: string) => {
    if (!existing.menus.has(menu)) return false;
    note(`Menú "${menu}": ya tiene elementos en la base; no se toca.`);
    return true;
  };
  if (!skipMenu('main')) {
    data.navigation.menu.forEach((item, i) => {
      const name = `main/${item.label}`;
      const top = navRow(
        {
          menu: 'main',
          label: item.label,
          pageId: target(item.href, `Menú "${item.label}"`),
          parentId: null,
          position: i + 1,
          photoKey: item.panel?.photo ?? null,
          photoDescription: item.panel?.photoDescription || null,
          panelTitle: item.panel?.title ?? null,
          allLabel: item.panel?.all?.label ?? null,
        },
        name,
      );
      item.panel?.groups.forEach((group, j) => {
        const g = navRow(
          { menu: 'main', label: group.label, pageId: null, parentId: top.id, position: j + 1 },
          `${name}/${group.label}`,
        );
        let position = 0;
        for (const link of group.links) {
          const id = target(link.href, `Menú "${item.label} > ${group.label}"`);
          if (!id) continue;
          position += 1;
          navRow(
            { menu: 'main', label: link.label, pageId: id, parentId: g.id, position },
            `${name}/${group.label}/${link.label}`,
          );
        }
      });
    });
  }
  if (!skipMenu('footer')) {
    data.navigation.footerColumns.forEach((col, i) => {
      const name = `footer/${col.title}`;
      const c = navRow(
        { menu: 'footer', label: col.title, pageId: null, parentId: null, position: i + 1 },
        name,
      );
      let position = 0;
      for (const link of col.links) {
        const id = target(link.href, `Pie "${col.title}"`);
        if (!id) continue;
        position += 1;
        navRow(
          { menu: 'footer', label: link.label, pageId: id, parentId: c.id, position },
          `${name}/${link.label}`,
        );
      }
    });
  }
  if (!skipMenu('search.shortcuts')) {
    let position = 0;
    for (const link of data.search.shortcuts) {
      const id = target(link.href, 'Accesos del buscador');
      if (!id) continue;
      position += 1;
      navRow(
        { menu: 'search.shortcuts', label: link.label, pageId: id, parentId: null, position },
        `search.shortcuts/${link.label}`,
      );
    }
  }

  // Sinónimos del buscador (02-ux F6). Las búsquedas populares son de ejemplo y la tabla no tiene marca
  // "Ejemplo": se dejan para que las elija el equipo.
  const synonyms = searchTerms.synonyms.map((s, i) => ({
    id: stableId(`synonym:${locale}:${s.canonical}`),
    term: s.canonical,
    variants: [...s.variants],
    position: i,
  }));
  if (searchTerms.popular.length)
    note('Búsquedas populares: son de ejemplo y sin marca en la base; las elige el equipo.');

  // Cada página después de su padre (la tabla lo exige: parent_page_id con clave ajena).
  const ordered: PagePlan[] = [];
  const pending = [...pages];
  const placed = new Set<string>();
  for (const p of pages) if (existing.pages.has(p.path)) placed.add(p.id);
  while (pending.length) {
    const i = pending.findIndex(
      (p) => !p.parentId || placed.has(p.parentId) || !pages.some((q) => q.id === p.parentId),
    );
    if (i < 0) throw new Error('Páginas con padres en bucle');
    const [p] = pending.splice(i, 1);
    ordered.push(p!);
    placed.add(p!.id);
  }

  for (const p of ordered) {
    const bad = p.blocks.findIndex((b) => !isBlock(b));
    if (bad >= 0) throw new Error(`/${p.path}/: el bloque ${bad + 1} no es válido`);
  }

  return {
    locale,
    types,
    attributes,
    queries,
    categories,
    collections,
    pages: ordered,
    nav,
    synonyms,
    notes,
  };
}

function contentPath(c: ContentPageData): string {
  if (c.kind === 'gift') return `guias/${c.slug}`;
  if (c.kind === 'guide' || c.kind === 'static') return hrefPath(c.href)!;
  return `guias/${(c as CatalogPageData).path[0]}`;
}
