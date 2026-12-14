import { getCatalogSource } from '@repo/db/catalog';
import { describe, expect, it } from 'vitest';
import { isPriceOnlyHref, withoutPriceFeatures } from './price-gate';

const noPrices = { hasValidPrices: false, priceOnlySlugs: ['botas-baratas'] };
const withPrices = { ...noPrices, hasValidPrices: true };

const page = {
  budget: [{ title: 'Por menos de 30 €', href: { kind: 'content', slug: 'botas-baratas' } }],
  tiers: [{ value: 'hasta-10', label: 'Hasta 10 €' }],
  filters: [
    { key: 'surface', options: [{ value: 'ag', label: 'AG', count: 3 }] },
    { key: 'maxPrice', options: [{ value: '30', label: '30 €', count: 0 }] },
  ],
  menu: [
    {
      label: 'Botas',
      groups: [
        {
          links: [
            { label: 'Botas baratas', href: { kind: 'content', slug: 'botas-baratas' } },
            { label: 'Botas de niño', href: { kind: 'path', path: ['botas', 'ninos'] } },
          ],
        },
      ],
    },
  ],
};

describe('withoutPriceFeatures (usuario, 14-12-2026)', () => {
  it('sin precios válidos quita tramos, presupuestos, el filtro de precio y los enlaces de solo precio', () => {
    const out = withoutPriceFeatures(page, noPrices);
    expect(out.budget).toEqual([]);
    expect(out.tiers).toEqual([]);
    expect(out.filters.map((f) => f.key)).toEqual(['surface']);
    expect(out.menu[0]!.groups[0]!.links.map((l) => l.label)).toEqual(['Botas de niño']);
  });

  it('quita los grupos que se quedan sin enlaces ("Por precio")', () => {
    const nav = {
      groups: [
        {
          label: 'Por precio',
          links: [{ label: 'Baratas', href: { kind: 'content', slug: 'botas-baratas' } }],
        },
        { label: 'Guías', links: [{ label: 'Talla', href: { kind: 'content', slug: 'talla' } }] },
        { label: 'Vacío desde el principio', links: [] },
      ],
    };
    expect(withoutPriceFeatures(nav, noPrices).groups.map((g) => g.label)).toEqual([
      'Guías',
      'Vacío desde el principio',
    ]);
  });

  it('con precios válidos devuelve los datos tal cual (vuelve todo solo)', () => {
    expect(withoutPriceFeatures(page, withPrices)).toBe(page);
  });

  it('solo marca las páginas de solo precio cuando no hay precios', () => {
    const href = { kind: 'content', slug: 'botas-baratas' } as const;
    expect(isPriceOnlyHref(href, noPrices)).toBe(true);
    expect(isPriceOnlyHref(href, withPrices)).toBe(false);
    expect(isPriceOnlyHref({ kind: 'content', slug: 'guia' }, noPrices)).toBe(false);
  });
});

describe('withoutPriceFeatures con los datos de ejemplo', () => {
  it('el listado de botas de niño pierde "Por precio" y el filtro de precio máximo', async () => {
    const source = getCatalogSource();
    const page = (await source.getCatalogPage('es', ['botas-de-futbol', 'ninos']))!;
    const coverage = { ...(await source.getPriceCoverage('es')), hasValidPrices: false };
    const out = withoutPriceFeatures(page, coverage);
    expect(out.subcategories?.groups.map((g) => g.label)).not.toContain('Por precio');
    expect(out.filters.map((f) => f.key)).not.toContain('maxPrice');
  });
});
