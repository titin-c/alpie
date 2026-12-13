import { expect, test } from '@playwright/test';

// Ronda 8, 15-seo: title ≤ 60 (M2), imagen para compartir (M3), principal en H2 (B3) y /es/ con 308 (L3).
// Titles con dos puntos: se recorta el complemento. Los que no los llevan y pasan de 60 (20 con los
// datos de ejemplo) esperan la decisión del usuario (pregunta de la ronda 8).
const PAGES = [
  '/botas-de-futbol/',
  '/botas-de-futbol/pagina/2/',
  '/guias/tacos-fg-ag-mg-tf/',
  '/para-ninos-y-ninas/',
];

for (const path of PAGES) {
  test(`${path}: title de 60 caracteres como máximo e imagen para compartir`, async ({ page }) => {
    await page.goto(path);
    expect((await page.title()).length).toBeLessThanOrEqual(60);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      /\/og\.png$/,
    );
  });
}

test('la imagen para compartir es un PNG de 1200×630', async ({ request }) => {
  const response = await request.get('/og.png');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toBe('image/png');
  const png = await response.body();
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
});

test('hub de botas: la principal en el H2 del listado y en el de preguntas', async ({ page }) => {
  await page.goto('/botas-de-futbol/');
  await expect(
    page.getByRole('heading', { level: 2, name: /^Preguntas frecuentes sobre botas de fútbol$/ }),
  ).toHaveCount(1);
  await expect(
    page.getByRole('heading', { level: 2, name: /^Botas de fútbol: todas las botas$/ }),
  ).toHaveCount(1);
});

test('H1 con la principal (15-seo B2)', async ({ page }) => {
  for (const [path, h1] of [
    ['/porterias-de-futbol/', 'Mini porterías de fútbol para casa y entrenar'],
    ['/guias/tacos-fg-ag-mg-tf/', 'Tacos FG, AG, MG y TF: qué significa cada uno'],
    ['/guias/talla-de-botas-de-futbol/', 'Qué talla de botas de fútbol elegir'],
  ]) {
    await page.goto(path!);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1!);
  }
});

test('/es/… redirige con 308 (permanente)', async ({ request }) => {
  const response = await request.get('/es/botas-de-futbol/', { maxRedirects: 0 });
  expect(response.status()).toBe(308);
});
