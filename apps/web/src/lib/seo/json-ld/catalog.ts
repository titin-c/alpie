import type { CatalogPageData } from '@repo/db/catalog-types';
import type { AppLocale } from '@/i18n/routing';
import { absoluteUrl } from '../urls';
import { ids, serializeGraph, webPageNode } from './common';

/**
 * Hub y filtro fijo (03 §7.6.2): CollectionPage + ItemList + BreadcrumbList (+ FAQPage si hay
 * preguntas visibles). ItemList = productos de esta página en el orden visible, sin precios.
 * Recibe los mismos datos que pinta la plantilla (regla 1).
 */
export function catalogJsonLd(
  data: CatalogPageData,
  title: string,
  breadcrumbList: object,
  locale: AppLocale,
) {
  const url = absoluteUrl({ kind: 'path', path: data.path }, locale);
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
  if (data.faq.length > 0) {
    nodes.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: data.faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
  }
  return serializeGraph(nodes);
}
