import type { CatalogPageData, Href } from '@repo/db/catalog-types';
import type { AppLocale } from '@/i18n/routing';
import { absoluteUrl } from '../urls';
import { faqNode, ids, serializeGraph, webPageNode } from './common';

/**
 * Hub y filtro fijo (03 §7.6.2): CollectionPage + ItemList + BreadcrumbList (+ FAQPage si hay
 * preguntas visibles). ItemList = productos de esta página en el orden visible, sin precios.
 * Recibe los mismos datos que pinta la plantilla (regla 1). En una página numerada
 * (`/botas-de-futbol/pagina/2/`, 03 §7.2), `href` es esa página: el nodo lleva su URL y el ItemList,
 * sus 24 productos (posiciones desde 1, como `numberOfItems`).
 */
export function catalogJsonLd(
  data: CatalogPageData,
  title: string,
  breadcrumbList: object,
  locale: AppLocale,
  href: Href = { kind: 'path', path: data.path },
) {
  return serializeGraph(catalogNodes(data, title, breadcrumbList, locale, href));
}

/** Nodos de catalogJsonLd, para componerlos con otros (lista de contenido: + Article). */
export function catalogNodes(
  data: CatalogPageData,
  title: string,
  breadcrumbList: object,
  locale: AppLocale,
  href: Href,
): object[] {
  const url = absoluteUrl(href, locale);
  const nodes: object[] = [
    {
      ...webPageNode('CollectionPage', url, title, locale, true),
      description: data.seo.description,
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: data.products.length,
        itemListElement: data.products.map((product, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: absoluteUrl({ kind: 'product', slug: product.slug }, locale),
          name: product.name,
        })),
      },
    },
    { ...breadcrumbList, '@id': ids.breadcrumb(url) },
  ];
  const faq = faqNode(url, data.faq);
  if (faq) nodes.push(faq);
  return nodes;
}
