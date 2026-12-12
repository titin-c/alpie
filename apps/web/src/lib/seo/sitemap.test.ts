import type { SitemapEntry } from '@repo/db/catalog-types';
import { describe, expect, it } from 'vitest';
import { indexable, sitemapIndex, urlset } from './sitemap';

const entries: SitemapEntry[] = [
  {
    href: { kind: 'path', path: ['botas-de-futbol'] },
    section: 'catalog',
    lastModified: '2026-12-05',
    noindex: false,
  },
  {
    href: { kind: 'path', path: ['para-mi'] },
    section: 'catalog',
    lastModified: '2026-12-06',
    noindex: true,
  },
  {
    href: { kind: 'content', slug: 'tallas-de-balon-de-futbol' },
    section: 'content',
    lastModified: '2026-12-01',
    noindex: false,
  },
  {
    href: { kind: 'product', slug: 'bota-a' },
    section: 'product',
    lastModified: '2026-12-07',
    noindex: true,
  },
];

describe('sitemap (03 §7.8)', () => {
  it('solo URL indexables de cada sección', () => {
    expect(indexable(entries, 'catalog').map((e) => e.lastModified)).toEqual(['2026-12-05']);
    expect(indexable(entries, 'product')).toEqual([]);
  });

  it('urlset con URL absolutas con barra final y lastmod', () => {
    const xml = urlset(indexable(entries, 'content'), 'es');
    expect(xml).toContain('/guias/tallas-de-balon-de-futbol/</loc><lastmod>2026-12-01</lastmod>');
    expect(xml).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>/);
  });

  it('el índice solo enlaza hijos con alguna URL indexable', () => {
    const xml = sitemapIndex(entries, 'https://example.com');
    expect(xml).toContain(
      '<loc>https://example.com/sitemap-catalog.xml</loc><lastmod>2026-12-05</lastmod>',
    );
    expect(xml).toContain('sitemap-content.xml');
    expect(xml).not.toContain('sitemap-products-1.xml');
  });
});
