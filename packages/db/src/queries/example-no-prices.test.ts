import { afterEach, describe, expect, it, vi } from 'vitest';

// Conjunto de ejemplo sin precios (EXAMPLE_DATA_PRICES=none, usuario 14-12-2026): todo como al
// principio de verdad, solo Amazon sin cifra.
describe('datos de ejemplo sin precios', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('sin la variable hay precios válidos y lista de páginas de solo precio', async () => {
    const { exampleCatalogSource } = await import('./example-catalog-source');
    const coverage = await exampleCatalogSource.getPriceCoverage('es');
    expect(coverage.hasValidPrices).toBe(true);
    expect(coverage.priceOnlySlugs).toContain('botas-de-futbol-por-menos-de-30-euros');
    expect(coverage.priceOnlySlugs).toContain('regalos-de-futbol-baratos');
  });

  it('con EXAMPLE_DATA_PRICES=none no hay ningún precio válido', async () => {
    vi.stubEnv('EXAMPLE_DATA_PRICES', 'none');
    vi.resetModules();
    const { exampleCatalogSource } = await import('./example-catalog-source');
    expect((await exampleCatalogSource.getPriceCoverage('es')).hasValidPrices).toBe(false);
    const home = await exampleCatalogSource.getHomePage('es');
    expect(home.selection.every((p) => p.price.kind !== 'from')).toBe(true);
    const product = await exampleCatalogSource.getProductPage(
      'es',
      'ejemplo-bota-multitacos-nino-modelo-a',
    );
    expect(product?.fromCents).toBeNull();
    expect(product?.offers.every((o) => o.isAmazon)).toBe(true);
  });
});
