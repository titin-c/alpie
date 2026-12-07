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
});

for (const url of [
  '/',
  '/botas-de-futbol/ninos/',
  '/producto/ejemplo-bota-multitacos-nino-modelo-a/',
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
