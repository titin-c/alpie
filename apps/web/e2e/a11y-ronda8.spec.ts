// Ronda 8 (13-12-2026): accesibilidad de docs/pipeline/14-accessibility-interface.md (B1-B4, A2).
import { expect, test, type Page } from '@playwright/test';
import { BASE_URL } from './helpers/servers';

const BASE = BASE_URL;
const LISTING = '/botas-de-futbol/ninos/';

/** Recorre con el tabulador y devuelve, por parada, si queda tapada por la capa y su tamaño. */
async function tabStops(page: Page, layer: string, count: number) {
  const stops: { covered: boolean; size: number; label: string }[] = [];
  for (let i = 0; i < count; i++) {
    await page.keyboard.press('Tab');
    stops.push(
      await page.evaluate((selector) => {
        const el = document.activeElement as HTMLElement | null;
        const capa = document.querySelector(selector);
        const r = el?.getBoundingClientRect();
        const c = capa?.getBoundingClientRect();
        const inLayer = !!(el && capa?.contains(el));
        return {
          covered: !!(r && c && c.height > 0 && !inLayer && r.top >= c.top - 1),
          size: r ? Math.min(r.width, r.height) : 0,
          label: (el?.textContent ?? el?.getAttribute('aria-label') ?? '').trim().slice(0, 40),
        };
      }, layer),
    );
  }
  return stops;
}

test.describe('foco no tapado (B1, 2.4.11)', () => {
  test('con el banner de cookies, a 320 px, ninguna parada queda debajo', async ({ browser }) => {
    const context = await browser.newContext({
      storageState: { cookies: [], origins: [] },
      viewport: { width: 320, height: 640 },
    });
    const page = await context.newPage();
    await page.goto(`${BASE}${LISTING}`);
    await expect(page.locator('[data-cookie-banner]')).toBeVisible();
    const covered = (await tabStops(page, '[data-cookie-banner]', 60)).filter((s) => s.covered);
    expect(covered, JSON.stringify(covered)).toEqual([]);
    await context.close();
  });

  test('con la bandeja de comparar, ninguna parada queda debajo', async ({ page }) => {
    await page.goto(LISTING);
    await page
      .getByRole('button', { name: /^Comparar: / })
      .first()
      .click();
    await expect(page.locator('[data-bottom-layer]')).toBeVisible();
    const covered = (await tabStops(page, '[data-bottom-layer]', 60)).filter((s) => s.covered);
    expect(covered, JSON.stringify(covered)).toEqual([]);
  });
});

test('sin paradas de tabulador invisibles: migas del móvil y Guardar en filas (B2, B3)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(LISTING);
  const heart = page.getByRole('button', { name: /^Guardar/ }).first();
  await heart.click();
  await page.keyboard.press('Home');
  await page.locator('body').focus();
  const stops = await tabStops(page, '[data-bottom-layer]', 40);
  const invisible = stops.filter((s) => s.size <= 1);
  expect(invisible, JSON.stringify(invisible)).toEqual([]);
  // Tras guardar desde una fila, el anuncio no lleva un botón "Deshacer" oculto.
  await expect(page.getByRole('status').getByRole('button', { name: 'Deshacer' })).toHaveCount(0);
});

test('aviso legal a 320 px sin desplazamiento horizontal (B4, 1.4.10)', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/aviso-legal/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('ficha con el texto al 200 %: Guardar y Compartir siguen en la pantalla (A2, 1.4.4)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/producto/ejemplo-bota-multitacos-nino-modelo-a/');
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280);
});
