import { describe, expect, it } from 'vitest';
import {
  CatalogView,
  MissingContentError,
  buildCatalogPage,
  buildContentPage,
  buildHomePage,
  buildPriceCoverage,
  buildProductPage,
} from './build';
import type { OfferRow, PageRow, ProductRow, Snapshot } from './snapshot';

// Foto mínima hecha a mano: las reglas sin base de datos (la prueba completa, en catalog.db-check.ts).
const TYPE = 't-boots';
const product = (id: string, over: Partial<ProductRow> = {}): ProductRow => ({
  id,
  typeId: TYPE,
  brandId: null,
  modelId: null,
  name: `Producto ${id}`,
  version: null,
  status: 'published',
  primaryCategoryId: 'cat',
  sizeKind: null,
  editorialScore: null,
  isExample: false,
  updatedAt: '2026-12-18T10:00:00Z',
  ...over,
});
const page = (id: string, over: Partial<PageRow>): PageRow => ({
  id,
  kind: 'product',
  section: 'product',
  entityId: null,
  parentId: null,
  staticRole: null,
  aboutProductId: null,
  requiresPrices: false,
  isExample: false,
  path: id,
  datePublished: '2026-12-18T10:00:00Z',
  dateModified: '2026-12-18T10:00:00Z',
  seo: {},
  blocks: [],
  authorKind: 'importer',
  approvedByPerson: false,
  indexable: false,
  ...over,
});
const offer = (productId: string, over: Partial<OfferRow>): OfferRow => ({
  id: `o-${productId}-${over.storeId ?? 's'}`,
  productId,
  variantId: null,
  storeId: 'store',
  priceCents: 1000,
  availability: 'in_stock',
  checkedAt: '2026-12-18T09:00:00Z',
  imageUrl: null,
  isExample: false,
  status: 'checked',
  counts: true,
  ...over,
});

function snapshot(): Snapshot {
  const products = ['p1', 'p2', 'p3', 'p4'].map((id) => product(id));
  const pages = [
    page('home', {
      kind: 'home',
      section: 'static',
      path: '',
      seo: { h1: 'Portada' },
      blocks: [{ type: 'photo', photo: 'unsplash-101' }],
    }),
    page('hub', {
      kind: 'hub',
      section: 'catalog',
      path: 'botas-de-futbol',
      entityId: 'cat',
      seo: { h1: 'Botas de fútbol' },
      indexable: true,
    }),
    page('col', {
      kind: 'collection',
      section: 'content',
      path: 'guias/mejores',
      entityId: 'col',
      parentId: 'hub',
      seo: { h1: 'Las {n} mejores' },
      requiresPrices: true,
    }),
    page('col-small', {
      kind: 'collection',
      section: 'content',
      path: 'guias/pocas',
      entityId: 'col-small',
      parentId: 'hub',
    }),
    ...products.map((p) =>
      page(`page-${p.id}`, { entityId: p.id, path: `producto/${p.id}`, parentId: 'hub' }),
    ),
  ];
  return {
    locale: 'es',
    loadedAt: 0,
    types: new Map([
      [
        TYPE,
        {
          id: TYPE,
          parentId: null,
          key: 'boots',
          sizeKind: 'must_know',
          comparable: true,
          priceFilterPosition: null,
          singular: 'bota',
          plural: 'botas',
          gender: 'feminine',
        },
      ],
    ]),
    attributes: [
      {
        id: 'a-surface',
        typeId: TYPE,
        key: 'surface',
        valueKind: 'enum',
        unit: null,
        filterable: true,
        comparable: true,
        inRow: true,
        requiresSource: true,
        sortOrder: 1,
        label: 'Tipo de campo',
        param: 'superficie',
        labelNote: null,
        note: null,
        noteLinkPageId: null,
        noteLinkLabel: null,
        options: [{ value: 'ag', label: 'Césped artificial (AG)', sortOrder: 1 }],
      },
    ],
    brands: new Map(),
    models: new Map(),
    products: new Map(products.map((p) => [p.id, p])),
    values: new Map([
      ['p1', [{ attributeId: 'a-surface', value: 'ag', source: 'https://marca.example/p1' }]],
      // Sin fuente: el valor no existe para la web (CLAUDE.md: nunca inventar datos).
      ['p2', [{ attributeId: 'a-surface', value: 'ag', source: null }]],
    ]),
    offers: new Map([
      ['p1', [offer('p1', { imageUrl: 'https://m.media-amazon.com/images/I/x.jpg' })]],
      [
        'p2',
        [
          offer('p2', {
            storeId: 'amazon',
            priceCents: null,
            checkedAt: null,
            status: 'no_price',
            counts: false,
          }),
        ],
      ],
    ]),
    variants: new Map(),
    stores: new Map([
      ['store', { name: 'Tienda', network: 'awin', isExample: false }],
      ['amazon', { name: 'Amazon', network: 'amazon', isExample: false }],
    ]),
    summaries: new Map([
      [
        'p1',
        {
          fromCents: 1000,
          fromStatus: 'checked',
          fromCheckedAt: '2026-12-18T09:00:00Z',
          counted: 1,
          hasNoPriceOffer: false,
        },
      ],
      [
        'p2',
        {
          fromCents: null,
          fromStatus: null,
          fromCheckedAt: null,
          counted: 0,
          hasNoPriceOffer: true,
        },
      ],
    ]),
    categories: new Map([['cat', { parentId: null, typeId: TYPE, kind: 'hub', queryId: null }]]),
    categoryProducts: new Map([['cat', ['p1', 'p2', 'p3', 'p4', 'no-existe']]]),
    collections: new Map([
      ['col', { kind: 'curated', queryId: null, minPublish: 3, minIndex: 5 }],
      ['col-small', { kind: 'curated', queryId: null, minPublish: 3, minIndex: 5 }],
    ]),
    collectionItems: new Map<string, { productId: string; position: number; reason: string | null }[]>([
      [
        'col',
        ['p1', 'p2', 'p3'].map((id, i) => ({ productId: id, position: i, reason: `Motivo ${id}` })),
      ],
      ['col-small', [{ productId: 'p1', position: 0, reason: null }]],
    ]),
    queries: new Map(),
    pages: new Map(pages.map((p) => [p.id, p])),
    pageByPath: new Map(pages.map((p) => [p.path, p.id])),
    nav: [],
    searchTerms: [],
  };
}

describe('fuente Supabase: páginas desde la foto de la base', () => {
  it('listado: solo productos visibles, valores con fuente y noindex de la base', () => {
    const view = new CatalogView(snapshot());
    const hub = buildCatalogPage(view, view.pageAt('botas-de-futbol')!)!;
    expect(hub.productCount).toBe(4);
    expect(hub.seo.noindex).toBe(false);
    const surface = hub.filters.find((f) => f.key === 'surface')!;
    expect(surface.options).toEqual([{ value: 'ag', label: 'Césped artificial (AG)', count: 1 }]);
    expect(hub.filters.map((f) => f.key)).toEqual(['surface', 'maxPrice']);
  });

  it('precio: "desde" válido, Amazon sin cifra y ninguno', () => {
    const view = new CatalogView(snapshot());
    expect(view.summary('p1')?.price.kind).toBe('from');
    expect(view.summary('p1')?.filterValues.maxPrice).toEqual(['30', '50', '100']);
    expect(view.summary('p2')?.price).toEqual({ kind: 'amazon' });
    expect(view.summary('p3')?.price).toEqual({ kind: 'none' });
  });

  it('ficha: foto de la oferta (Amazon), datos con fuente y noindex sin texto propio', () => {
    const view = new CatalogView(snapshot());
    const p1 = buildProductPage(view, 'p1')!;
    expect(p1.images).toEqual([{ src: 'https://m.media-amazon.com/images/I/x.jpg', alt: 'Producto p1' }]);
    expect(p1.facts).toEqual([
      { label: 'Tipo de campo', value: 'Césped artificial (AG)', sourceUrl: 'https://marca.example/p1' },
    ]);
    expect(p1.seo).toMatchObject({ title: 'Producto p1: precios y análisis', noindex: true });
    expect(buildProductPage(view, 'p2')!.facts).toEqual([]);
    expect(buildProductPage(view, 'no-existe')).toBeNull();
  });

  it('colecciones: {n} con el recuento real y sin publicar por debajo de 3', () => {
    const view = new CatalogView(snapshot());
    const col = buildContentPage(view, 'mejores');
    expect(col && 'h1' in col && col.h1).toBe('Las 3 mejores');
    expect(col?.kind === 'collection' && col.products.map((p) => p.reason)).toEqual([
      'Motivo p1',
      'Motivo p2',
      'Motivo p3',
    ]);
    expect(buildContentPage(view, 'pocas')).toBeNull();
  });

  it('cobertura de precios y páginas que solo existen con precios', () => {
    const snap = snapshot();
    expect(buildPriceCoverage(new CatalogView(snap))).toEqual({
      hasValidPrices: true,
      priceOnlySlugs: ['mejores'],
    });
    snap.summaries.delete('p1');
    expect(buildPriceCoverage(new CatalogView(snap)).hasValidPrices).toBe(false);
  });

  it('portada incompleta: error claro (falla la compilación, no se pinta a medias)', () => {
    expect(() => buildHomePage(new CatalogView(snapshot()))).toThrow(MissingContentError);
  });
});
