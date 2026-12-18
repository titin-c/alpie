// Ronda 11B (18-12-2026; 17-qa M3, 16-wpo M1): la 404 llega completa en el HTML (cabecera, mensaje,
// enlaces útiles, pie y banner de cookies), con estado 404 y noindex, también sin JavaScript. Antes
// llegaba vacía (`<html id="__next_error__">`) y solo se pintaba con JavaScript.
import { brand } from '@repo/brand/brand';
import { expect, test } from '@playwright/test';

const TITLE = 'No encontramos esta página';

const CASES: [string, string][] = [
  ['ruta inexistente', '/no-existe/'],
  ['ruta bajo una sección fija', '/buscar/x/y/'],
  ['ficha que no existe', '/producto/no-existe/'],
  ['guía que no existe', '/guias/no-existe/'],
  ['subcategoría que no existe', '/botas-de-futbol/no-existe/'],
  ['página numerada fuera de rango', '/botas-de-futbol/pagina/99/'],
  ['codificación rota', '/producto/%E0%A4%A/'],
  ['dirección con extensión', '/no-existe.html'],
];

for (const [name, path] of CASES) {
  test(`404 completa en el HTML: ${name} (${path})`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(404);
    const html = await response.text();
    expect(html).not.toContain('__next_error__');
    expect(html).toMatch(/<html lang="es-ES"/);
    expect(html).toContain(`<title>${TITLE} | ${brand.name}</title>`);
    expect(html).toMatch(new RegExp(`<h1[^>]*>${TITLE}</h1>`));
    expect(html).toMatch(/<header[\s>]/);
    expect(html).toMatch(/<footer[\s>]/);
    // Banner de cookies y su script en el propio HTML (16-wpo M1).
    expect(html).toContain('data-cookie-banner');
    expect(html).toMatch(/<meta name="robots" content="noindex/);
    // Un solo title y un solo H1, aunque la página y el límite 404 pinten la misma plantilla.
    expect(html.match(/<title>/g)).toHaveLength(1);
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
  });
}

test('404 sin JavaScript: se ve entera (cabecera, mensaje, buscador, accesos, Inicio y pie)', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const response = await page.goto('/producto/no-existe/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('banner')).toBeVisible();
  const main = page.locator('main');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText(TITLE);
  await expect(main.getByRole('searchbox').or(main.getByRole('combobox'))).toHaveCount(1);
  for (const link of [/Para mi hijo o hija/, /Para regalar/, /Para mí/, /^Inicio$/]) {
    await expect(main.getByRole('link', { name: link })).toBeVisible();
  }
  await expect(page.getByRole('contentinfo')).toBeVisible();
  await context.close();
});

test('404 con JavaScript: la misma página, sin errores en la consola ni contenido repetido', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    // El único aviso esperado es el del propio documento (estado 404).
    if (message.type() === 'error' && !/status of 404/.test(message.text())) {
      errors.push(message.text());
    }
  });
  const response = await page.goto('/no-existe/');
  expect(response?.status()).toBe(404);
  await page.waitForLoadState('networkidle');
  await expect(page).toHaveTitle(`${TITLE} | ${brand.name}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.locator('main').getByRole('heading', { level: 1 })).toHaveText(TITLE);
  expect(errors).toEqual([]);
});

test('una ficha que existe sigue respondiendo 200 (la 404 no se cuela)', async ({ request }) => {
  const listing = await (await request.get('/botas-de-futbol/')).text();
  const product = listing.match(/href="(\/producto\/[^"]+\/)"/)?.[1];
  expect(product).toBeTruthy();
  expect((await request.get(product!)).status()).toBe(200);
});
