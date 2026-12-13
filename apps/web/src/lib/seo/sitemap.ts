import type { SitemapEntry } from '@repo/db/catalog-types';
import type { AppLocale } from '@/i18n/routing';
import { absoluteUrl } from './urls';

/** Sitemaps hijos (03 §7.8): catálogo y servicio, contenido (`/guias/`) y fichas. */
export const SITEMAP_FILES = {
  catalog: 'sitemap-catalog.xml',
  content: 'sitemap-content.xml',
  product: 'sitemap-products-1.xml',
} as const satisfies Record<SitemapEntry['section'], string>;

/** Máximo de URL por archivo (03 §7.8: 10.000, por debajo de los 50.000 del protocolo); al pasarlo, sitemap-products-2… (PENDIENTES). */
export const SITEMAP_LIMIT = 10_000;

const escapeXml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const XML_HEAD = '<?xml version="1.0" encoding="UTF-8"?>\n';

/**
 * Solo URL canónicas indexables, con su lastmod (03 §7.8): nada con noindex (fichas automáticas,
 * páginas de entrada, datos de ejemplo) y nunca páginas numeradas, que la fuente no lista.
 */
export const indexable = (entries: readonly SitemapEntry[], section: SitemapEntry['section']) =>
  entries.filter((entry) => entry.section === section && !entry.noindex);

/** <urlset> de una sección. */
export function urlset(entries: readonly SitemapEntry[], locale: AppLocale): string {
  const urls = entries
    .slice(0, SITEMAP_LIMIT)
    .map(
      (entry) =>
        `  <url><loc>${escapeXml(absoluteUrl(entry.href, locale))}</loc><lastmod>${entry.lastModified}</lastmod></url>`,
    );
  return `${XML_HEAD}<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}${urls.length ? '\n' : ''}</urlset>\n`;
}

/** Índice con los hijos que tienen alguna URL; lastmod = la más reciente de cada uno. */
export function sitemapIndex(entries: readonly SitemapEntry[], siteUrl: string): string {
  const children = (Object.keys(SITEMAP_FILES) as SitemapEntry['section'][])
    .map((section) => {
      const own = indexable(entries, section);
      if (own.length === 0) return null;
      const lastmod = own
        .map((e) => e.lastModified)
        .sort()
        .at(-1)!;
      return `  <sitemap><loc>${escapeXml(`${siteUrl}/${SITEMAP_FILES[section]}`)}</loc><lastmod>${lastmod}</lastmod></sitemap>`;
    })
    .filter((line): line is string => line !== null);
  return `${XML_HEAD}<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${children.join('\n')}${children.length ? '\n' : ''}</sitemapindex>\n`;
}

export const xmlResponse = (body: string) =>
  new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600',
    },
  });
