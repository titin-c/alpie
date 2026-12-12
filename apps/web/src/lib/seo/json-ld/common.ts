import { brand } from '@repo/brand/brand';
import type { FaqItem } from '@repo/db/catalog-types';
import { env } from '@/env';
import { htmlLang, type AppLocale } from '@/i18n/routing';

/** Identificadores estables de los nodos comunes (03 §7.6.1 regla 8). */
export const ids = {
  website: () => `${env.siteUrl}/#website`,
  organization: () => `${env.siteUrl}/#organization`,
  webpage: (url: string) => `${url}#webpage`,
  product: (url: string) => `${url}#product`,
  breadcrumb: (url: string) => `${url}#breadcrumb`,
};

/** Nodo WebPage (o subtipo) de cada URL: url, name (title), inLanguage, isPartOf, breadcrumb. */
export function webPageNode(
  type: 'WebPage' | 'CollectionPage' | 'ItemPage' | 'AboutPage',
  url: string,
  name: string,
  locale: AppLocale,
  withBreadcrumb: boolean,
) {
  return {
    '@type': type,
    '@id': ids.webpage(url),
    url,
    name,
    inLanguage: htmlLang[locale],
    isPartOf: { '@id': ids.website() },
    ...(withBreadcrumb ? { breadcrumb: { '@id': ids.breadcrumb(url) } } : {}),
  };
}

/** Organization y WebSite completos (solo en la portada; en el resto, por @id). Datos de @repo/brand. */
export function siteNodes(locale: AppLocale) {
  return [
    {
      '@type': 'Organization',
      '@id': ids.organization(),
      name: brand.name,
      url: `${env.siteUrl}/`,
      ...(brand.organizationDescription ? { description: brand.organizationDescription } : {}),
      ...(brand.socialProfiles.length > 0 ? { sameAs: brand.socialProfiles } : {}),
    },
    {
      '@type': 'WebSite',
      '@id': ids.website(),
      name: brand.name,
      alternateName: brand.alternateNames,
      url: `${env.siteUrl}/`,
      description: brand.websiteDescription,
      inLanguage: htmlLang[locale],
      publisher: { '@id': ids.organization() },
    },
  ];
}

/** Un solo <script> por página con un @graph (03 §7.6). Escapa "<" para no cerrar el script. */
export function serializeGraph(nodes: object[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(
    /</g,
    '\\u003c',
  );
}

/** FAQPage con las preguntas visibles (03 §7.6.2); nada si no hay. */
export function faqNode(url: string, faq: readonly FaqItem[]): object | null {
  if (faq.length === 0) return null;
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

/** Article de guías y listas (03 §7.6.2): firma de la organización, sin personas. */
export function articleNode(
  url: string,
  headline: string,
  dates: { published?: string; modified: string },
  locale: AppLocale,
) {
  return {
    '@type': 'Article',
    '@id': `${url}#article`,
    headline,
    inLanguage: htmlLang[locale],
    ...(dates.published ? { datePublished: dates.published } : {}),
    dateModified: dates.modified,
    author: { '@id': ids.organization() },
    publisher: { '@id': ids.organization() },
    mainEntityOfPage: { '@id': ids.webpage(url) },
  };
}
