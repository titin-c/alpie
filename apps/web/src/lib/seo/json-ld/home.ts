import type { HomePageData } from '@repo/db/catalog-types';
import type { AppLocale } from '@/i18n/routing';
import { env } from '@/env';
import { serializeGraph, siteNodes, webPageNode } from './common';

/**
 * Portada (03 §7.6.2): WebSite + Organization + WebPage. Logo, email y SearchAction quedan fuera
 * hasta tener logo en imagen, contacto y buscador (docs/PENDIENTES.md §16).
 */
export function homeJsonLd(data: HomePageData, title: string, locale: AppLocale) {
  const url = `${env.siteUrl}/`;
  return serializeGraph([...siteNodes(locale), webPageNode('WebPage', url, title, locale, false)]);
}
