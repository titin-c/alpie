import { describe, expect, it } from 'vitest';
import { exampleCatalogSource as source } from './example-catalog-source';

describe('buscador de ejemplo (02-ux F6)', () => {
  it('"regalo 12 años": página destacada y sus productos', async () => {
    const r = await source.search('es', 'regalo 12 años');
    expect(r.featured?.title).toMatch(/12 años/);
    expect(r.products.length).toBeGreaterThan(0);
  });
  it('sinónimo "bambas" → zapatillas de fútbol sala', async () => {
    const r = await source.search('es', 'bambas');
    expect(r.synonym).toBe('zapatillas de fútbol sala');
    expect(r.products.length + r.pages.length).toBeGreaterThan(0);
  });
  it('falta "espinileras" corregida; "Buscar solo" sin resultados ofrece la corrección', async () => {
    const r = await source.search('es', 'espinileras');
    expect(r.correction).toBe('espinilleras');
    const exact = await source.search('es', 'espinileras', { exact: true });
    expect(exact.products).toEqual([]);
    expect(exact.didYouMean).toBe('espinilleras');
  });
  it('sin resultados: hasta 3 páginas en "Mira en"', async () => {
    const r = await source.search('es', 'camiseta retro');
    expect(r.products).toEqual([]);
    expect(r.related.length).toBeGreaterThan(0);
    expect(r.related.length).toBeLessThanOrEqual(3);
  });
  it('búsquedas populares de ejemplo, marcadas', async () => {
    const s = await source.getSearchSettings('es');
    expect(s.isExample).toBe(true);
    expect(s.popular.length).toBeGreaterThan(0);
  });
});
