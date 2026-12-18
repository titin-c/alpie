import { afterEach, describe, expect, it, vi } from 'vitest';
import { getCatalogSource, getCatalogSourceName } from './catalog-source';
import { exampleCatalogSource } from './example-catalog-source';
import { createSupabaseCatalogSource, supabaseCatalogSource } from './supabase-catalog-source';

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

describe('producción sin base de datos', () => {
  it('error en vez de publicar los datos de ejemplo', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '');
    vi.stubEnv('VERCEL_ENV', 'production');
    expect(() => getCatalogSourceName()).toThrow(/Producción sin base de datos/);
  });
  it('en las vistas previas de Vercel, datos de ejemplo', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    vi.stubEnv('VERCEL_ENV', 'preview');
    expect(getCatalogSourceName()).toBe('example');
  });
});

describe('supabaseCatalogSource sin cliente', () => {
  it('falla de forma explícita: nunca sirve datos vacíos como reales', async () => {
    const source = createSupabaseCatalogSource(() => null);
    for (const read of [
      () => source.getNavigation('es'),
      () => source.getHomePage('es'),
      () => source.findRedirect('es', 'x'),
    ]) {
      await expect(read()).rejects.toThrow(/Supabase sin configurar/);
    }
  });
});
