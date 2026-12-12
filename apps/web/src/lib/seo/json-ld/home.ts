import type { HomePageData } from '@repo/db/catalog-types';
import type { AppLocale } from '@/i18n/routing';
import { env } from '@/env';
import { ids, serializeGraph, siteNodes, webPageNode } from './common';

/** Identificador del bloque de preguntas frecuentes de la portada (03 §14.8). */
const faqId = () => `${env.siteUrl}/#faq`;

/**
 * Portada (03 §7.6.2 y §14.8): Organization + WebSite (descripciones de @repo/brand) + WebPage
 * (name = title, headline = H1, description, mainEntity = preguntas) + FAQPage con las mismas
 * preguntas y respuestas que se ven. Logo, email y SearchAction quedan fuera hasta tener logo en
 * imagen, contacto y buscador (docs/PENDIENTES.md §16).
 */
export function homeJsonLd(data: HomePageData, title: string, locale: AppLocale) {
  const url = `${env.siteUrl}/`;
  const hasFaq = data.faq.length > 0;
  const nodes: object[] = [
    ...siteNodes(locale),
    {
      ...webPageNode('WebPage', url, title, locale, false),
      headline: data.h1,
      description: data.seo.description,
      about: { '@id': ids.organization() },
      ...(hasFaq ? { mainEntity: { '@id': faqId() } } : {}),
    },
  ];
  if (hasFaq) {
    nodes.push({
      '@type': 'FAQPage',
      '@id': faqId(),
      mainEntity: data.faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
  }
  return serializeGraph(nodes);
}
