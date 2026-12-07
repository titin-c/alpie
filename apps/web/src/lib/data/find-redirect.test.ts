import { describe, expect, it, vi } from 'vitest';

const cacheCalls: { key: string[]; options: { tags?: string[]; revalidate?: number } }[] = [];
vi.mock('next/cache', () => ({
  unstable_cache:
    <T>(fn: () => Promise<T>, key: string[], options: { tags?: string[]; revalidate?: number }) =>
    () => {
      cacheCalls.push({ key, options });
      return fn();
    },
}));

const { findRedirect } = await import('./find-redirect');

describe('findRedirect (antes del 404)', () => {
  it('lee la redirección de la fuente de datos', async () => {
    expect(await findRedirect('es', 'botas-de-futbol/nino')).toEqual({
      toPath: 'botas-de-futbol/ninos',
      statusCode: 301,
    });
    expect(await findRedirect('es', 'no-existe')).toBeNull();
  });

  it('se guarda en caché por idioma y ruta, con la etiqueta "redirects" (la regenera el panel)', async () => {
    cacheCalls.length = 0;
    await findRedirect('es', 'botas-de-futbol/nino');
    expect(cacheCalls[0]?.key).toEqual(['redirect', 'es', 'botas-de-futbol/nino']);
    expect(cacheCalls[0]?.options.tags).toEqual(['redirects']);
  });
});
