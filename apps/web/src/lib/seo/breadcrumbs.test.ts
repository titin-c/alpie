import type { Crumb } from '@repo/db/catalog-types';
import { describe, expect, it } from 'vitest';
import { buildBreadcrumbs } from './breadcrumbs';

const trail: Crumb[] = [
  { label: 'Inicio', href: { kind: 'home' } },
  { label: 'Botas de fútbol', href: { kind: 'path', path: ['botas-de-futbol'] } },
  { label: 'Para niños y niñas', href: { kind: 'path', path: ['botas-de-futbol', 'ninos'] } },
];

describe('buildBreadcrumbs', () => {
  it('las migas visibles y el BreadcrumbList salen de los mismos datos y en el mismo orden', () => {
    const { visible, jsonLd } = buildBreadcrumbs(trail, 'es');
    expect(visible).toBe(trail);
    expect(jsonLd['@type']).toBe('BreadcrumbList');
    expect(jsonLd.itemListElement.map((i) => i.name)).toEqual(trail.map((c) => c.label));
    expect(jsonLd.itemListElement.map((i) => i.position)).toEqual([1, 2, 3]);
    expect(jsonLd.itemListElement.map((i) => i.item)).toEqual([
      'http://localhost:3000/',
      'http://localhost:3000/botas-de-futbol/',
      'http://localhost:3000/botas-de-futbol/ninos/',
    ]);
  });

  it('ficha: el producto se añade al final del JSON-LD pero no se repite en las visibles', () => {
    const url = 'http://localhost:3000/producto/bota-a/';
    const { visible, jsonLd } = buildBreadcrumbs(trail, 'es', { label: 'Bota A', url });
    expect(visible).toHaveLength(3);
    expect(jsonLd.itemListElement).toHaveLength(4);
    expect(jsonLd.itemListElement[3]).toEqual({
      '@type': 'ListItem',
      position: 4,
      name: 'Bota A',
      item: url,
    });
  });

  it('sin migas: lista vacía, no error', () => {
    expect(buildBreadcrumbs([], 'es').jsonLd.itemListElement).toEqual([]);
  });
});
