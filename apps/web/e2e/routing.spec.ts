// Rutas: redirección antes del 404, 404, barra final, prefijo de idioma y robots.txt.
import { expect, test } from '@playwright/test';

test.describe('rutas', () => {
  test('redirección de la tabla (301) antes del 404: sale permanente (308)', async ({
    request,
  }) => {
    const response = await request.get('/botas-de-futbol/nino/', { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers().location).toMatch(/\/botas-de-futbol\/ninos\/$/);
  });

  test('ruta desconocida: 404 con buscador y enlace a inicio', async ({ page }) => {
    const response = await page.goto('/no-existe/');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('No encontramos esta página');
    await expect(page.getByRole('link', { name: 'Inicio' }).last()).toBeVisible();
  });

  test('ficha desconocida: 404', async ({ request }) => {
    expect((await request.get('/producto/no-existe/')).status()).toBe(404);
  });

  test('sin barra final: redirección permanente a la URL con barra', async ({ request }) => {
    const response = await request.get('/botas-de-futbol/ninos', { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers().location).toMatch(/\/botas-de-futbol\/ninos\/$/);
  });

  test('/es/ no existe como prefijo: lleva a la URL sin él', async ({ request }) => {
    const response = await request.get('/es/botas-de-futbol/', { maxRedirects: 0 });
    expect([301, 307, 308]).toContain(response.status());
    expect(response.headers().location).toMatch(/^(https?:\/\/[^/]+)?\/botas-de-futbol\/?$/);
  });

  test('fuera de producción: robots.txt lo bloquea todo y las páginas llevan noindex', async ({
    request,
  }) => {
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toMatch(/User-Agent: \*\s+Disallow: \//i);
    expect((await request.get('/')).headers()['x-robots-tag']).toBe('noindex, follow');
  });

  test('el favicon (/icon) responde con una imagen, sin pasar por el prefijo de idioma', async ({
    request,
  }) => {
    const response = await request.get('/icon/');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toBe('image/png');
  });
});

for (const url of [
  '/',
  '/botas-de-futbol/ninos/',
  '/botas-de-futbol/pagina/2/',
  '/producto/ejemplo-bota-multitacos-nino-modelo-a/',
  '/comparar/?ids=example-a,example-b,example-c',
  '/guias/regalos-de-futbol-ninos-11-y-12-anos/',
  '/guias/regalos-de-futbol-baratos/',
  '/guias/tallas-de-balon-de-futbol/',
  '/guias/tacos-fg-ag-mg-tf/',
  '/guias/',
  '/guias/botas-de-futbol-baratas/',
  '/como-elegimos/',
  '/balones-de-futbol/',
  '/para-mi/',
  '/encuentra-tu-bota/',
  '/encuentra-tu-bota/resultado/?quien=nino&campo=ag&gasto=30&cordones=no',
  '/encuentra-tu-bota/resultado/?quien=hombre&campo=nose&gasto=sin&cordones=igual',
]) {
  test(`sin errores en la consola ni desbordamiento horizontal: ${url}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(url);
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test.describe('salida a tienda /ir/{oferta}/', () => {
  test('oferta sin enlace (datos de ejemplo) o inexistente: 404, sin caché y noindex', async ({
    request,
  }) => {
    for (const path of ['/ir/example-offer-a/', '/ir/0b6f9c0e-4c7a-4a59-9d3e-2f7f5f0b2a11/']) {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status(), path).toBe(404);
      expect(response.headers()['x-robots-tag']).toBe('noindex, nofollow');
      expect(response.headers()['cache-control']).toBe('no-store');
    }
  });

  test('sin barra final: lleva a la URL con barra', async ({ request }) => {
    const response = await request.get('/ir/example-offer-a', { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers()['location']).toBe('/ir/example-offer-a/');
  });
});
