import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import proxy, { config } from './proxy';

const robotsHeader = (url: string) =>
  proxy(new NextRequest(new URL(url, 'https://web.example'))).headers.get('X-Robots-Tag');

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://web.example');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('proxy: noindex por cabecera (03 §7.2)', () => {
  it('producción, URL limpia: sin cabecera (indexable según la página)', () => {
    vi.stubEnv('VERCEL_ENV', 'production');
    expect(robotsHeader('/botas-de-futbol/ninos/')).toBeNull();
  });

  it.each([
    'publico=nina',
    'superficie=ag',
    'cierre=velcro',
    'precio=30',
    'marca=x',
    'talla=32',
    'orden=precio-asc',
    'modelo=x',
    'categoria=x',
  ])('producción, con ?%s: noindex, follow', (query) => {
    vi.stubEnv('VERCEL_ENV', 'production');
    expect(robotsHeader(`/botas-de-futbol/ninos/?${query}`)).toBe('noindex, follow');
  });

  it('producción, combinación de filtros y orden: noindex, follow', () => {
    vi.stubEnv('VERCEL_ENV', 'production');
    expect(robotsHeader('/botas-de-futbol/?superficie=ag,fg&cierre=velcro&orden=precio-desc')).toBe(
      'noindex, follow',
    );
  });

  it('producción, parámetros que no son de filtro (campañas): sin cabecera', () => {
    vi.stubEnv('VERCEL_ENV', 'production');
    expect(robotsHeader('/botas-de-futbol/?utm_source=boletin')).toBeNull();
  });

  it('producción por otra dirección (*.vercel.app): noindex, follow (15-seo A2)', () => {
    vi.stubEnv('VERCEL_ENV', 'production');
    const response = proxy(
      new NextRequest(new URL('/botas-de-futbol/', 'https://web-abc.vercel.app')),
    );
    expect(response.headers.get('X-Robots-Tag')).toBe('noindex, follow');
  });

  it('fuera de producción: noindex, follow siempre', () => {
    vi.stubEnv('VERCEL_ENV', 'preview');
    expect(robotsHeader('/')).toBe('noindex, follow');
  });

  it('el castellano no lleva prefijo: /es/... redirige a la URL sin él', () => {
    vi.stubEnv('VERCEL_ENV', 'production');
    const response = proxy(new NextRequest(new URL('https://web.example/es/botas-de-futbol/')));
    // Permanente (15-seo L3).
    expect(response.status).toBe(308);
    // La barra final la pone después Next (trailingSlash), que aquí no interviene.
    expect(new URL(response.headers.get('location')!).pathname.replace(/\/$/, '')).toBe(
      '/botas-de-futbol',
    );
  });
});

describe('proxy: rutas que no pasa por él', () => {
  const matcher = new RegExp(`^${config.matcher[0]}$`);
  it.each([
    '/api/revalidate',
    '/ir/oferta-1/',
    '/_next/static/x.js',
    '/robots.txt',
    '/sitemap.xml',
    '/sitemap-products-1.xml',
    '/og.png',
  ])('%s queda fuera', (path) => {
    expect(matcher.test(path)).toBe(false);
  });
  it.each([
    '/',
    '/botas-de-futbol/ninos/',
    '/producto/bota-a/',
    '/irlanda/',
    // Direcciones con extensión que no existen: van a la 404 completa (ronda 11B).
    '/no-existe.html',
    '/wp-login.php',
    '/favicon.ico',
  ])('%s pasa', (path) => {
    expect(matcher.test(path)).toBe(true);
  });
});

describe('proxy: codificación rota (13-security B-1, 17-qa M3)', () => {
  it('una página: se reescribe a la 404 completa, sin redirigir y con noindex', () => {
    const response = proxy(new NextRequest(new URL('https://web.example/producto/%E0%A4%A/')));
    expect(response.headers.get('x-middleware-rewrite')).toBe(
      'https://web.example/es/not-found-page/',
    );
    expect(response.headers.get('location')).toBeNull();
    expect(response.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
  });

  it('la dirección de resultados: 404 en texto', async () => {
    const response = proxy(
      new NextRequest(new URL('https://web.example/api/listing/es/%E0%A4%A/')),
    );
    expect(response.status).toBe(404);
    expect(await response.text()).toBe('No encontrado');
  });
});
