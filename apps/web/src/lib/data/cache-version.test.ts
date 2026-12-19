import { describe, expect, it } from 'vitest';
import { dataCacheVersion } from './cache-version';

// 18-qa A1: la caché de datos de Next sobrevive entre compilaciones; si la clave no distingue la fuente,
// una compilación con la base real lee lo que guardó otra con los datos de ejemplo.
const env = (vars: Record<string, string>) => vars as unknown as NodeJS.ProcessEnv;

describe('dataCacheVersion', () => {
  const supabase = (url: string, extra: Record<string, string> = {}) =>
    env({ NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_ANON_KEY: 'clave', ...extra });

  it('separa los datos de ejemplo de la base real', () => {
    const ejemplo = dataCacheVersion(env({}));
    const real = dataCacheVersion(supabase('https://abc.supabase.co'));
    expect(ejemplo).toContain('ejemplo');
    expect(real).toContain('supabase');
    expect(real).not.toBe(ejemplo);
  });

  it('separa dos bases distintas (vista previa y producción) y es estable para la misma', () => {
    const a = dataCacheVersion(supabase('https://abc.supabase.co'));
    expect(dataCacheVersion(supabase('https://abc.supabase.co'))).toBe(a);
    expect(dataCacheVersion(supabase('https://xyz.supabase.co'))).not.toBe(a);
  });

  it('producción con la base: su propia clave, nunca la de ejemplo', () => {
    const prod = dataCacheVersion(
      supabase('https://abc.supabase.co', { VERCEL_ENV: 'production' }),
    );
    expect(prod).toBe(dataCacheVersion(supabase('https://abc.supabase.co')));
    expect(prod).not.toContain('ejemplo');
  });

  it('separa el conjunto de ejemplo sin precios', () => {
    expect(dataCacheVersion(env({ EXAMPLE_DATA_PRICES: 'none' }))).not.toBe(
      dataCacheVersion(env({})),
    );
  });

  it('producción sin base no lanza aquí (el error claro lo da la fuente al leer)', () => {
    expect(dataCacheVersion(env({ VERCEL_ENV: 'production' }))).toContain('sin-fuente');
  });
});
