import { afterEach, describe, expect, it, vi } from 'vitest';
import { getCatalogSource, getCatalogSourceName } from './catalog-source';
import { exampleCatalogSource } from './example-catalog-source';
import { supabaseCatalogSource } from './supabase-catalog-source';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('getCatalogSource', () => {
  it('sin variables de Supabase: datos de ejemplo', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '');
    expect(getCatalogSourceName()).toBe('example');
    expect(getCatalogSource()).toBe(exampleCatalogSource);
  });

  it('con solo una de las dos variables: datos de ejemplo (nunca media configuración)', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://proyecto.example');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '');
    expect(getCatalogSourceName()).toBe('example');
  });

  it('con las dos: la base de datos', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://proyecto.example');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'clave-publica-de-prueba');
    expect(getCatalogSourceName()).toBe('supabase');
    expect(getCatalogSource()).toBe(supabaseCatalogSource);
  });
});

describe('supabaseCatalogSource (sin programar)', () => {
  it('falla de forma explícita en cada lectura: nunca sirve datos vacíos como reales', async () => {
    for (const read of [
      () => supabaseCatalogSource.getNavigation('es'),
      () => supabaseCatalogSource.getHomePage('es'),
      () => supabaseCatalogSource.getCatalogPage('es', ['botas-de-futbol']),
      () => supabaseCatalogSource.listPrebuiltCatalogPaths('es'),
      () => supabaseCatalogSource.getProductPage('es', 'x'),
      () => supabaseCatalogSource.findRedirect('es', 'x'),
    ]) {
      await expect(read()).rejects.toThrow(/Supabase/);
    }
  });
});
