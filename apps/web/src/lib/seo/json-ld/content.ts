import type {
  CatalogPageData,
  ContentIndexData,
  GiftPageData,
  GuidePageData,
  Href,
  ProductSummary,
} from '@repo/db/catalog-types';
import type { AppLocale } from '@/i18n/routing';
import { absoluteUrl } from '../urls';
import { catalogNodes } from './catalog';
import { articleNode, faqNode, ids, serializeGraph, webPageNode } from './common';

const itemList = (products: readonly ProductSummary[], locale: AppLocale) => ({
  '@type': 'ItemList',
  numberOfItems: products.length,
  itemListElement: products.map((product, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    url: absoluteUrl({ kind: 'product', slug: product.slug }, locale),
    name: product.name,
  })),
});

const withFaq = (nodes: object[], url: string, faq: GuidePageData['faq']) => {
  const faqPage = faqNode(url, faq);
  return faqPage ? [...nodes, faqPage] : nodes;
};

/**
 * Guía (03 §7.6.2): WebPage + Article + BreadcrumbList (+ FAQPage). Página de servicio "Cómo
 * elegimos": AboutPage + BreadcrumbList, sin Article.
 */
export function guideJsonLd(
  data: GuidePageData,
  title: string,
  breadcrumbList: object,
  locale: AppLocale,
) {
  const url = absoluteUrl(data.href, locale);
  const isAbout = data.kind === 'static';
  const nodes: object[] = [
    {
      ...webPageNode(isAbout ? 'AboutPage' : 'WebPage', url, title, locale, true),
      description: data.seo.description,
    },
    ...(isAbout
      ? []
      : [
          articleNode(
            url,
            data.h1,
            { published: data.datePublished, modified: data.dateModified },
            locale,
          ),
        ]),
    { ...breadcrumbList, '@id': ids.breadcrumb(url) },
  ];
  return serializeGraph(withFaq(nodes, url, data.faq));
}

/**
 * Regalos (03 §7.6.2): CollectionPage + ItemList (todas las ideas, en el orden visible, sin
 * precios) + BreadcrumbList (+ FAQPage). Sin Article.
 */
export function giftJsonLd(
  data: GiftPageData,
  title: string,
  breadcrumbList: object,
  locale: AppLocale,
) {
  const url = absoluteUrl({ kind: 'content', slug: data.slug }, locale);
  const seen = new Set<string>();
  const ideas = [...data.featured, ...data.sections.flatMap((s) => s.products)].filter((p) =>
    seen.has(p.id) ? false : (seen.add(p.id), true),
  );
  const nodes: object[] = [
    {
      ...webPageNode('CollectionPage', url, title, locale, true),
      description: data.seo.description,
      mainEntity: itemList(ideas, locale),
    },
    { ...breadcrumbList, '@id': ids.breadcrumb(url) },
  ];
  return serializeGraph(withFaq(nodes, url, data.faq));
}

/** Lista de contenido (03 §7.6.2): CollectionPage + ItemList + Article + BreadcrumbList (+ FAQ). */
export function collectionJsonLd(
  data: CatalogPageData,
  title: string,
  breadcrumbList: object,
  locale: AppLocale,
  href: Href,
) {
  const url = absoluteUrl(href, locale);
  const [page, ...rest] = catalogNodes(data, title, breadcrumbList, locale, href);
  return serializeGraph([
    page!,
    articleNode(url, data.h1, { modified: data.dateModified }, locale),
    ...rest,
  ]);
}

/** Índice /guias/ (03 §7.6.2): CollectionPage + BreadcrumbList. */
export function contentIndexJsonLd(
  data: ContentIndexData,
  title: string,
  breadcrumbList: object,
  locale: AppLocale,
) {
  const url = absoluteUrl({ kind: 'contentIndex' }, locale);
  return serializeGraph([
    {
      ...webPageNode('CollectionPage', url, title, locale, true),
      description: data.seo.description,
    },
    { ...breadcrumbList, '@id': ids.breadcrumb(url) },
  ]);
}

/** Asistente (03 §7.6.2): WebPage + BreadcrumbList. */
export function simplePageJsonLd(
  href: Href,
  title: string,
  description: string,
  breadcrumbList: object,
  locale: AppLocale,
) {
  const url = absoluteUrl(href, locale);
  return serializeGraph([
    { ...webPageNode('WebPage', url, title, locale, true), description },
    { ...breadcrumbList, '@id': ids.breadcrumb(url) },
  ]);
}
