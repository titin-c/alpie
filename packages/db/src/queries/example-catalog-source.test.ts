// Los datos de ejemplo tienen que comportarse como lo hará la base de datos (misma interfaz) y no
// deben poder confundirse con datos reales: todo marcado como ejemplo, noindex y sin cifras.
import { describe, expect, it } from 'vitest';
import type { CatalogPageData, Href, ProductSummary } from './catalog-types';
import { exampleCatalogSource as source } from './example-catalog-source';

const PRODUCT_SLUG = 'ejemplo-bota-multitacos-nino-modelo-a';

async function allCatalogPages(): Promise<CatalogPageData[]> {
  const paths = await source.listPrebuiltCatalogPaths('es');
  const pages = await Promise.all(paths.map((p) => source.getCatalogPage('es', p)));
  return pages.filter((p): p is CatalogPageData => p !== null);
}

async function allProducts(): Promise<ProductSummary[]> {
  const home = await source.getHomePage('es');
  const pages = await allCatalogPages();
  const product = await source.getProductPage('es', PRODUCT_SLUG);
  return [
    ...home.selection,
    ...pages.flatMap((p) => p.products),
    ...(product ? [...product.versions, ...product.alternatives] : []),
  ];
}

describe('datos de ejemplo: nunca pasan por reales', () => {
  it('todo producto está marcado como ejemplo, con slug "ejemplo-" y sin cifra', async () => {
    for (const p of await allProducts()) {
      expect(p.isExample, p.slug).toBe(true);
      expect(p.slug).toMatch(/^ejemplo-/);
      if (p.price.kind === 'from') expect(p.price.fromCents).toBe(0);
    }
  });

  it('todas las páginas son noindex', async () => {
    const home = await source.getHomePage('es');
    const product = await source.getProductPage('es', PRODUCT_SLUG);
    expect(home.seo.noindex).toBe(true);
    expect(product?.seo.noindex).toBe(true);
    for (const page of await allCatalogPages()) expect(page.seo.noindex).toBe(true);
  });

  it('las ofertas de ejemplo no llevan cifras y están marcadas', async () => {
    const product = await source.getProductPage('es', PRODUCT_SLUG);
    for (const offer of product!.offers) {
      expect(offer.isExample).toBe(true);
      expect(offer.priceCents === null || offer.priceCents === 0).toBe(true);
    }
  });
});

describe('datos de ejemplo: coherentes con la regla de precio válido', () => {
  it('Amazon sin API: sin cifra y estado no_price', async () => {
    const product = await source.getProductPage('es', PRODUCT_SLUG);
    for (const offer of product!.offers.filter((o) => o.isAmazon)) {
      expect(offer.priceCents).toBeNull();
      expect(offer.status).toBe('no_price');
    }
  });

  it('el número de tiendas que cuentan excluye agotadas, caducadas y sin cifra', async () => {
    const product = await source.getProductPage('es', PRODUCT_SLUG);
    const counted = product!.offers.filter(
      (o) =>
        o.availability !== 'out_of_stock' &&
        (o.status === 'checked' || o.status === 'may_have_changed'),
    );
    expect(product!.countedStores).toBe(counted.length);
    expect(product!.countedStores).toBe(2);
    expect(product!.fromCents).not.toBeNull();
  });

  it('el "desde" de las filas solo tiene estado comprobado o "puede haber cambiado"', async () => {
    for (const p of await allProducts()) {
      if (p.price.kind === 'from')
        expect(['checked', 'may_have_changed']).toContain(p.price.status);
    }
  });
});

describe('datos de ejemplo: filtros', () => {
  const everything = { selection: {}, sort: 'editorial', offset: 0, limit: 1000 } as const;

  it('cada recuento de opción coincide con los productos de la categoría que la tienen', async () => {
    for (const page of await allCatalogPages()) {
      const all = (await source.queryCatalogListing('es', page.path, everything))!.items;
      for (const group of page.filters) {
        for (const option of group.options) {
          const real = all.filter((p) => p.filterValues[group.key]?.includes(option.value)).length;
          expect(option.count, `${page.path.join('/')} ${group.key}=${option.value}`).toBe(real);
        }
      }
    }
  });

  it('la página trae como mucho 24 productos; el hub de botas tiene más (se piden al servidor)', async () => {
    for (const page of await allCatalogPages()) {
      expect(page.products.length).toBeLessThanOrEqual(24);
      expect(page.productCount).toBeGreaterThanOrEqual(page.products.length);
      const all = (await source.queryCatalogListing('es', page.path, everything))!;
      expect(all.total).toBe(page.productCount);
      expect(all.items.slice(0, 24).map((p) => p.id)).toEqual(page.products.map((p) => p.id));
    }
    const hub = await source.getCatalogPage('es', ['botas-de-futbol']);
    expect(hub!.productCount).toBeGreaterThan(24);
  });

  it('precio máximo: solo con "desde" válido (Amazon sin cifra, fuera de todo tramo)', async () => {
    const page = await source.getCatalogPage('es', ['botas-de-futbol']);
    const all = (await source.queryCatalogListing('es', page!.path, everything))!.items;
    for (const p of all) {
      if (p.price.kind === 'from') expect(p.filterValues.maxPrice).toEqual(['30', '50', '100']);
      else expect(p.filterValues.maxPrice).toBeUndefined();
    }
  });

  it('la consulta de un listado: tanda, total y ruta desconocida', async () => {
    const page = await source.getCatalogPage('es', ['botas-de-futbol']);
    const second = await source.queryCatalogListing('es', page!.path, {
      selection: {},
      sort: 'editorial',
      offset: 24,
      limit: 24,
    });
    expect(second!.items).toHaveLength(page!.productCount - 24);
    expect(second!.total).toBe(page!.productCount);
    expect(await source.queryCatalogListing('es', ['no-existe'], everything)).toBeNull();
  });

  it('solo se comparan productos del mismo tipo: cada fila lleva su tipo', async () => {
    for (const p of await allProducts()) expect(p.typeId).toMatch(/^example-type-/);
  });

  it('los parámetros de filtro son los que proxy.ts marca noindex', async () => {
    const noindexParams = [
      'publico',
      'superficie',
      'cierre',
      'precio',
      'marca',
      'talla',
      'orden',
      'modelo',
      'categoria',
    ];
    for (const page of await allCatalogPages()) {
      for (const group of page.filters) expect(noindexParams).toContain(group.param);
    }
  });
});

describe('datos de ejemplo: migas (cadena de páginas padre)', () => {
  const pathOf = (href: Href) =>
    href.kind === 'home' ? [] : href.kind === 'path' ? href.path : null;

  it('empiezan en Inicio y cada nivel cuelga del anterior; la última es la propia página', async () => {
    for (const page of await allCatalogPages()) {
      const paths = page.breadcrumbs.map((c) => pathOf(c.href));
      expect(page.breadcrumbs[0]?.href).toEqual({ kind: 'home' });
      for (let i = 1; i < paths.length; i++) {
        const parent = paths[i - 1]!;
        const child = paths[i]!;
        expect(child.slice(0, parent.length)).toEqual(parent);
        expect(child.length).toBe(parent.length + 1);
      }
      expect(paths.at(-1)).toEqual(page.path);
    }
  });

  it('ficha: termina en su categoría (la ficha no se repite en las migas)', async () => {
    const product = await source.getProductPage('es', PRODUCT_SLUG);
    const last = product!.breadcrumbs.at(-1)!;
    expect(last.href).toEqual({ kind: 'path', path: ['botas-de-futbol', 'ninos'] });
    expect(product!.breadcrumbs.some((c) => c.label === product!.name)).toBe(false);
  });
});

describe('datos de ejemplo: rutas y redirecciones', () => {
  it('cada ruta precompilada existe', async () => {
    for (const path of await source.listPrebuiltCatalogPaths('es')) {
      expect(await source.getCatalogPage('es', path)).not.toBeNull();
    }
  });

  it('ruta o ficha desconocida: null (la web da 404)', async () => {
    expect(await source.getCatalogPage('es', ['no-existe'])).toBeNull();
    expect(await source.getProductPage('es', 'no-existe')).toBeNull();
  });

  it('la redirección de ejemplo (la misma que seed.sql) apunta a una página que existe', async () => {
    const found = await source.findRedirect('es', 'botas-de-futbol/nino');
    expect(found).toEqual({ toPath: 'botas-de-futbol/ninos', statusCode: 301 });
    expect(await source.getCatalogPage('es', found!.toPath.split('/'))).not.toBeNull();
    expect(await source.findRedirect('es', 'botas-de-futbol/ninos')).toBeNull();
  });
});

describe('datos de ejemplo: megamenú y subcategorías (08-ui 1 A y 2 A)', () => {
  const paths = (links: { href: { kind: string; path?: string[]; slug?: string } }[]) =>
    links.map((l) => (l.href.kind === 'path' ? l.href.path!.join('/') : `guias/${l.href.slug}`));

  it('ningún enlace a páginas de prioridad 2 (Hombre, marcas, ofertas, conos, ropa)', async () => {
    const { menu } = await source.getNavigation('es');
    const all = menu.flatMap((item) => paths(item.panel?.groups.flatMap((g) => g.links) ?? []));
    expect(all.length).toBeGreaterThan(30);
    for (const p2 of ['hombre', 'nike', 'adidas', 'ofertas', 'conos', 'petos', 'ropa-de-futbol']) {
      expect(all.some((path) => path.split('/').includes(p2))).toBe(false);
    }
    // Guías es un enlace sin panel.
    expect(menu.at(-1)).toMatchObject({ label: 'Guías', panel: null });
  });

  it('solo Botas y Regalos tienen foto de banco; el resto, foto prevista', async () => {
    const { menu } = await source.getNavigation('es');
    const withPhoto = menu.filter((item) => item.panel?.photo).map((item) => item.label);
    expect(withPhoto).toEqual(['Regalos', 'Botas']);
    for (const item of menu) if (item.panel) expect(item.panel.photoDescription).not.toBe('');
  });

  it('los listados de botas llevan las mismas subcategorías que el megamenú', async () => {
    const { menu } = await source.getNavigation('es');
    const boots = menu.find((item) => item.label === 'Botas')!;
    const page = await source.getCatalogPage('es', ['botas-de-futbol', 'ninos']);
    expect(page!.subcategories!.groups).toEqual(boots.panel!.groups);
    expect(page!.subcategories!.rowGroupCount).toBe(3);
  });
});

describe('comparador de ejemplo', () => {
  it('compara el tipo del primer id, separa otros tipos y cuenta los que no existen', async () => {
    const page = await source.getComparePage('es', [
      'example-a',
      'example-bal',
      'nada',
      'example-c',
    ]);
    expect(page!.plural).toBe('botas');
    expect(page!.products.map((p) => p.product.id)).toEqual(['example-a', 'example-c']);
    expect(page!.otherType.map((l) => l.label)).toEqual(['Balón de entrenamiento, modelo B']);
    expect(page!.missingCount).toBe(1);
    expect(page!.attributes.map((a) => a.key)).toEqual(['audience', 'surface', 'closure']);
    expect(page!.products[0]!.values).toEqual({
      audience: 'Niño o niña',
      surface: 'Césped artificial (AG)',
      closure: 'Sin cordones',
    });
    expect(page!.products[1]!.price).toEqual({ kind: 'amazon', offerId: 'example-offer-amazon' });
    expect(page!.isExample).toBe(true);
  });

  it('sin ningún id válido, null', async () => {
    expect(await source.getComparePage('es', ['nada'])).toBeNull();
  });
});
