import type { CatalogPageData, OfferView, ProductPageData } from '@repo/db/catalog-types';
import { getCatalogSource } from '@repo/db/catalog';
import { describe, expect, it } from 'vitest';
import { buildBreadcrumbs } from '../breadcrumbs';
import { catalogJsonLd } from './catalog';
import { homeJsonLd } from './home';
import { productJsonLd } from './product';

type Node = Record<string, unknown> & { '@type': string };
const graph = (json: string) => (JSON.parse(json) as { '@graph': Node[] })['@graph'];
const node = (json: string, type: string) => graph(json).find((n) => n['@type'] === type);

const source = getCatalogSource();

function offer(partial: Partial<OfferView>): OfferView {
  return {
    id: 'o',
    storeName: 'Tienda',
    isAmazon: false,
    priceCents: 1000,
    status: 'checked',
    availability: 'in_stock',
    checkedAt: '2026-12-07T08:00:00Z',
    isExample: false,
    sizes: null,
    ...partial,
  };
}

async function realProduct(offers: OfferView[]): Promise<ProductPageData> {
  const example = await source.getProductPage('es', 'ejemplo-bota-multitacos-nino-modelo-a');
  if (!example) throw new Error('falta la ficha de ejemplo');
  return { ...example, isExample: false, offers };
}

const crumbs = buildBreadcrumbs([{ label: 'Inicio', href: { kind: 'home' } }], 'es').jsonLd;

describe('productJsonLd', () => {
  it('ficha de ejemplo: Product sin ofertas (nunca precios que no son reales)', async () => {
    const data = await source.getProductPage('es', 'ejemplo-bota-multitacos-nino-modelo-a');
    const product = node(productJsonLd(data!, 'Título', crumbs, 'es'), 'Product');
    expect(product).toBeDefined();
    expect(product).not.toHaveProperty('offers');
  });

  it('solo cuentan los precios válidos: fuera agotadas, caducadas y sin cifra', async () => {
    const data = await realProduct([
      offer({ id: 'a', priceCents: 2500, status: 'checked' }),
      offer({ id: 'b', priceCents: 2000, status: 'may_have_changed' }),
      offer({ id: 'c', priceCents: 900, status: 'not_counted' }),
      offer({ id: 'd', priceCents: 800, availability: 'out_of_stock' }),
      offer({ id: 'e', priceCents: null, status: 'no_price', isAmazon: true }),
    ]);
    const product = node(productJsonLd(data, 'Título', crumbs, 'es'), 'Product');
    expect(product?.offers).toEqual({
      '@type': 'AggregateOffer',
      lowPrice: 20,
      highPrice: 25,
      offerCount: 2,
      priceCurrency: 'EUR',
      availability: 'https://schema.org/InStock',
    });
  });

  it('una sola oferta válida: Offer con su precio', async () => {
    const data = await realProduct([
      offer({ priceCents: 1999 }),
      offer({ id: 'x', priceCents: 500, status: 'not_counted' }),
    ]);
    expect(node(productJsonLd(data, 'Título', crumbs, 'es'), 'Product')?.offers).toEqual({
      '@type': 'Offer',
      price: 19.99,
      priceCurrency: 'EUR',
      availability: 'https://schema.org/InStock',
    });
  });

  it('existencias sin confirmar: precio sin availability (no se afirma stock)', async () => {
    const one = await realProduct([offer({ priceCents: 1500, availability: 'unknown' })]);
    expect(node(productJsonLd(one, 'Título', crumbs, 'es'), 'Product')?.offers).toEqual({
      '@type': 'Offer',
      price: 15,
      priceCurrency: 'EUR',
    });
    const mixed = await realProduct([
      offer({ id: 'a', priceCents: 1500 }),
      offer({ id: 'b', priceCents: 1800, availability: 'unknown' }),
    ]);
    const offers = node(productJsonLd(mixed, 'Título', crumbs, 'es'), 'Product')?.offers;
    expect(offers).toMatchObject({ '@type': 'AggregateOffer', lowPrice: 15, highPrice: 18 });
    expect(offers).not.toHaveProperty('availability');
  });

  it('ninguna oferta válida: Product sin offers', async () => {
    const data = await realProduct([offer({ status: 'not_counted' })]);
    expect(node(productJsonLd(data, 'Título', crumbs, 'es'), 'Product')).not.toHaveProperty(
      'offers',
    );
  });

  it('ItemPage enlaza el producto y las migas por @id; URL canónica de la ficha', async () => {
    const data = await realProduct([]);
    const json = productJsonLd(data, 'Título', crumbs, 'es');
    const url = `http://localhost:3000/producto/${data.slug}/`;
    expect(node(json, 'ItemPage')).toMatchObject({
      url,
      mainEntity: { '@id': `${url}#product` },
      breadcrumb: { '@id': `${url}#breadcrumb` },
    });
    expect(node(json, 'BreadcrumbList')?.['@id']).toBe(`${url}#breadcrumb`);
  });

  it('escapa "<" para no cerrar el <script> (texto con </script>)', async () => {
    const data = { ...(await realProduct([])), name: 'Bota </script><script>alert(1)</script>' };
    const json = productJsonLd(data, 'Título', crumbs, 'es');
    expect(json).not.toContain('<');
    expect(node(json, 'Product')?.name).toBe(data.name);
  });
});

describe('catalogJsonLd', () => {
  it('ItemList con los productos de la página en el orden visible y su número', async () => {
    const data = (await source.getCatalogPage('es', [
      'botas-de-futbol',
      'ninos',
    ])) as CatalogPageData;
    const json = catalogJsonLd(data, data.seo.title, crumbs, 'es');
    const page = node(json, 'CollectionPage') as unknown as {
      mainEntity: {
        numberOfItems: number;
        itemListElement: { name: string; position: number; url: string }[];
      };
    };
    expect(page.mainEntity.numberOfItems).toBe(data.products.length);
    expect(page.mainEntity.itemListElement.map((i) => i.name)).toEqual(
      data.products.map((p) => p.name),
    );
    expect(page.mainEntity.itemListElement[0]?.url).toBe(
      `http://localhost:3000/producto/${data.products[0]!.slug}/`,
    );
    expect(json).not.toMatch(/"price"|lowPrice|€/);
  });

  it('página numerada: URL e @id de /pagina/2/ y el ItemList con sus productos (03 §7.2)', async () => {
    const hub = (await source.getCatalogPage('es', ['botas-de-futbol'])) as CatalogPageData;
    const second = (await source.queryCatalogListing('es', ['botas-de-futbol'], {
      selection: {},
      sort: 'editorial',
      offset: 24,
      limit: 24,
    }))!.items;
    expect(second.length).toBeGreaterThan(0);
    const json = catalogJsonLd(
      { ...hub, products: second },
      `${hub.seo.title} – página 2`,
      crumbs,
      'es',
      { kind: 'path', path: ['botas-de-futbol', 'pagina', '2'] },
    );
    const page = node(json, 'CollectionPage') as unknown as {
      '@id': string;
      url: string;
      name: string;
      mainEntity: { numberOfItems: number; itemListElement: { name: string; position: number }[] };
    };
    expect(page.url).toBe('http://localhost:3000/botas-de-futbol/pagina/2/');
    expect(page['@id']).toBe('http://localhost:3000/botas-de-futbol/pagina/2/#webpage');
    expect(page.name).toBe(`${hub.seo.title} – página 2`);
    expect(page.mainEntity.numberOfItems).toBe(second.length);
    expect(page.mainEntity.itemListElement.map((i) => i.name)).toEqual(second.map((p) => p.name));
    expect(page.mainEntity.itemListElement[0]?.position).toBe(1);
    expect(node(json, 'BreadcrumbList')?.['@id']).toBe(
      'http://localhost:3000/botas-de-futbol/pagina/2/#breadcrumb',
    );
  });

  it('FAQPage solo si hay preguntas visibles', async () => {
    const data = (await source.getCatalogPage('es', [
      'botas-de-futbol',
      'ninos',
    ])) as CatalogPageData;
    expect(node(catalogJsonLd(data, 't', crumbs, 'es'), 'FAQPage')).toBeDefined();
    expect(node(catalogJsonLd({ ...data, faq: [] }, 't', crumbs, 'es'), 'FAQPage')).toBeUndefined();
  });
});

describe('homeJsonLd', () => {
  it('WebSite, Organization y WebPage, con @id estables', async () => {
    const data = await source.getHomePage('es');
    const json = homeJsonLd(data, 'Título', 'es');
    expect(
      graph(json)
        .map((n) => n['@type'])
        .sort(),
    ).toEqual(['FAQPage', 'Organization', 'WebPage', 'WebSite']);
    expect(node(json, 'WebSite')).toMatchObject({
      '@id': 'http://localhost:3000/#website',
      inLanguage: 'es-ES',
      publisher: { '@id': 'http://localhost:3000/#organization' },
    });
    // Sin perfiles sociales reservados, sin sameAs (no se inventan).
    expect(node(json, 'Organization')).not.toHaveProperty('sameAs');
  });

  it('palabra clave de la portada (03 §14.8): WebPage, WebSite y FAQPage con las preguntas visibles', async () => {
    const data = await source.getHomePage('es');
    const json = homeJsonLd(data, 'Tiendas de fútbol online: compara precios | Marca', 'es');
    expect(node(json, 'WebPage')).toMatchObject({
      name: 'Tiendas de fútbol online: compara precios | Marca',
      headline: 'Tiendas de fútbol online, comparadas con criterio',
      description: data.seo.description,
      about: { '@id': 'http://localhost:3000/#organization' },
      mainEntity: { '@id': 'http://localhost:3000/#faq' },
    });
    expect(node(json, 'WebSite')!.description).toMatch(/tiendas de fútbol online/);
    expect(node(json, 'WebSite')!.name).not.toMatch(/Tiendas/);
    // Sin "material de fútbol" en la portada (03 §14.12, P3 A); Organization con la frase elegida
    // por el usuario (ronda 5).
    expect(json).not.toMatch(/material de fútbol/i);
    expect(node(json, 'Organization')!.description).toMatch(/tiendas de fútbol online/);
    const faq = node(json, 'FAQPage')!;
    expect(faq['@id']).toBe('http://localhost:3000/#faq');
    expect(faq.mainEntity).toEqual(
      data.faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    );
    expect(data.faq).toHaveLength(4);
  });
});
