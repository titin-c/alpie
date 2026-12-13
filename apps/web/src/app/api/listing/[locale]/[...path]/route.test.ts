import { NextRequest } from 'next/server';
import { describe, expect, it, vi } from 'vitest';
import { DATA_CACHE_VERSION } from '@/lib/data/cache-version';

const cacheCalls: { key: string[]; options: { tags?: string[]; revalidate?: number } }[] = [];
vi.mock('next/cache', () => ({
  unstable_cache:
    <T>(fn: () => Promise<T>, key: string[], options: { tags?: string[]; revalidate?: number }) =>
    () => {
      cacheCalls.push({ key, options });
      return fn();
    },
}));

const { GET } = await import('./route');

async function get(url: string, locale = 'es', path = ['botas-de-futbol']) {
  const response = await GET(new NextRequest(new URL(url, 'http://localhost')), {
    params: Promise.resolve({ locale, path }),
  });
  return { response, body: await response.json() };
}

describe('dirección de resultados del listado (/api/listing/{idioma}/{ruta}/)', () => {
  it('primera tanda sin filtros: 24 filas, el total y los recuentos', async () => {
    const { response, body } = await get('/api/listing/es/botas-de-futbol/');
    expect(response.status).toBe(200);
    expect(body.items).toHaveLength(24);
    expect(body.total).toBeGreaterThan(24);
    expect(body.facets.closure.velcro).toBeGreaterThan(0);
  });

  it('sale de la caché (CDN y unstable_cache con la etiqueta "listing") y lleva noindex', async () => {
    cacheCalls.length = 0;
    const { response } = await get('/api/listing/es/botas-de-futbol/?cierre=velcro&desde=24');
    expect(response.headers.get('cache-control')).toContain('s-maxage=3600');
    expect(response.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    const call = cacheCalls.find((c) => c.key[0] === 'listing-results');
    expect(call?.options).toEqual({ revalidate: 3600, tags: ['listing'] });
    expect(call?.key).toEqual([
      'listing-results',
      DATA_CACHE_VERSION,
      'es',
      'botas-de-futbol',
      'closure=velcro&sort=editorial&offset=24&limit=24',
    ]);
  });

  it('la misma combinación en otro orden de parámetros usa la misma entrada de caché', async () => {
    cacheCalls.length = 0;
    await get('/api/listing/es/botas-de-futbol/?superficie=fg,ag&cierre=laces');
    await get('/api/listing/es/botas-de-futbol/?cierre=laces&superficie=ag,fg');
    const keys = cacheCalls.filter((c) => c.key[0] === 'listing-results').map((c) => c.key.at(-1));
    expect(keys[0]).toBe(keys[1]);
  });

  it('filtros, orden y tanda: mismo resultado que la consulta de la página', async () => {
    const { body } = await get('/api/listing/es/botas-de-futbol/?cierre=velcro&orden=precio-asc');
    expect(body.items.length).toBe(body.total);
    for (const p of body.items) expect(p.filterValues.closure).toContain('velcro');
    const { body: second } = await get('/api/listing/es/botas-de-futbol/?desde=24');
    expect(second.items.length).toBe(second.total - 24);
  });

  it('solo recuentos con limite=0; tandas raras se normalizan a la página', async () => {
    const { body } = await get('/api/listing/es/botas-de-futbol/?superficie=ag&limite=0');
    expect(body.items).toEqual([]);
    expect(body.total).toBeGreaterThan(0);
    cacheCalls.length = 0;
    await get('/api/listing/es/botas-de-futbol/?desde=7&limite=500');
    expect(cacheCalls.find((c) => c.key[0] === 'listing-results')?.key.at(-1)).toBe(
      'sort=editorial&offset=0&limit=24',
    );
  });

  it('parámetros desconocidos se ignoran (no crean entradas de caché nuevas)', async () => {
    cacheCalls.length = 0;
    await get('/api/listing/es/botas-de-futbol/?superficie=inventado&foo=bar');
    expect(cacheCalls.find((c) => c.key[0] === 'listing-results')?.key.at(-1)).toBe(
      'sort=editorial&offset=0&limit=24',
    );
  });

  it('ruta o idioma desconocidos: 404', async () => {
    expect((await get('/x/', 'es', ['no-existe'])).response.status).toBe(404);
    expect((await get('/x/', 'fr')).response.status).toBe(404);
  });
});
