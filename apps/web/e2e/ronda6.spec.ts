// Ronda 6 (12-12-2026): regalos con la ruleta, asistente, guías, hubs y sitemap.
import { expect, test } from '@playwright/test';
import { BASE_URL } from './helpers/servers';

const GIFTS = '/guias/regalos-de-futbol-ninos-11-y-12-anos/';

test.describe('regalos y ruleta', () => {
  test('la primera idea lleva el foco a su nombre; "Otra idea" la anuncia y no repite', async ({
    page,
  }) => {
    await page.goto(GIFTS);
    const roulette = page.getByRole('region', { name: '¿Sigues sin decidirte?' });
    await roulette.getByRole('button', { name: 'Ruleta de regalos' }).click();
    const name = roulette.locator('p[tabindex="-1"]');
    await expect(name).toBeFocused({ timeout: 2000 });
    const first = await name.textContent();
    await roulette.getByRole('button', { name: 'Otra idea' }).click();
    await expect(roulette.getByRole('status').filter({ hasText: 'Idea:' })).toHaveCount(1, {
      timeout: 2000,
    });
    await expect(roulette.getByRole('button', { name: 'Otra idea' })).toBeFocused();
    expect(await name.textContent()).not.toBe(first);
  });

  test('con reducir movimiento, la idea sale sin giro', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(`${BASE_URL}${GIFTS}`);
    const roulette = page.getByRole('region', { name: '¿Sigues sin decidirte?' });
    await roulette.getByRole('button', { name: 'Ruleta de regalos' }).click();
    // Sin animación: la idea (enlace a su ficha) está ya, sin esperar el giro de 900 ms.
    await expect(roulette.getByRole('link')).toBeVisible({ timeout: 300 });
    await context.close();
  });

  test('tramo sin ideas: lo dice, propone el de al lado y lo anuncia', async ({ page }) => {
    await page.goto(GIFTS);
    const tiers = page.getByRole('list', { name: 'Precio' });
    await tiers.getByRole('button', { name: 'Entre 40 y 70 €' }).click();
    await expect(
      page.getByRole('heading', { name: /Entre 40 y 70 € no tenemos ideas/ }),
    ).toBeFocused();
    await expect(page.getByRole('status').filter({ hasText: 'Mostrando ideas' })).toHaveText(
      'Mostrando ideas entre 40 y 70 €',
    );
    await page.getByRole('button', { name: 'Hasta 10 €' }).last().click();
    await expect(tiers.getByRole('button', { name: 'Hasta 10 €' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(tiers.getByRole('button', { name: 'Hasta 10 €' })).toBeFocused();
  });

  test('con 6 ideas o menos no hay ruleta', async ({ page }) => {
    await page.goto('/guias/regalos-para-entrenadores-de-futbol/');
    await expect(page.getByRole('button', { name: 'Ruleta de regalos' })).toHaveCount(0);
  });
});

test.describe('asistente', () => {
  test('4 preguntas con foco en cada una y resultado con las respuestas en la URL', async ({
    page,
  }) => {
    await page.goto('/encuentra-tu-bota/');
    const main = page.locator('main');
    await main.getByRole('button', { name: /Un niño o una niña/ }).click();
    await expect(
      page.getByRole('heading', { name: '¿En qué tipo de campo juega casi siempre?' }),
    ).toBeFocused();
    await main.getByRole('button', { name: /Césped artificial/ }).click();
    await main.getByRole('button', { name: 'Hasta 30 €' }).click();
    await expect(
      page.getByRole('heading', { name: '¿Se ata los cordones sin ayuda?' }),
    ).toBeVisible();
    await main.getByRole('button', { name: /Todavía no/ }).click();
    await expect(page).toHaveURL(
      /\/encuentra-tu-bota\/resultado\/\?quien=nino&campo=ag&gasto=30&cordones=no/,
    );
    await expect(page.getByRole('heading', { name: /Te recomendamos/ })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('"Cambiar respuestas" abre por la izquierda "Tus respuestas" y vuelve a la pregunta', async ({
    page,
  }) => {
    await page.goto('/encuentra-tu-bota/resultado/?quien=nino&campo=ag&gasto=30&cordones=no');
    await page.getByRole('button', { name: 'Cambiar respuestas' }).click();
    const drawer = page.getByRole('dialog', { name: 'Tus respuestas' });
    await drawer.getByRole('link', { name: 'Cambiar: Campo' }).click();
    await expect(
      page.getByRole('heading', { name: '¿En qué tipo de campo juega casi siempre?' }),
    ).toBeVisible();
    await expect(
      page.locator('main').getByRole('button', { name: /Césped artificial/ }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  test('vuelve a medias: "¿Seguir donde lo dejaste?"', async ({ page }) => {
    await page.goto('/encuentra-tu-bota/');
    await page
      .locator('main')
      .getByRole('button', { name: /Un chico o un hombre/ })
      .click();
    await expect(
      page.getByRole('heading', { name: '¿En qué tipo de campo juega casi siempre?' }),
    ).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: '¿Seguir donde lo dejaste?' })).toBeVisible();
    await page.getByRole('button', { name: 'Seguir' }).click();
    await expect(
      page.getByRole('heading', { name: '¿En qué tipo de campo juega casi siempre?' }),
    ).toBeVisible();
  });

  test('sin las 4 respuestas, el resultado lleva al asistente', async ({ page }) => {
    await page.goto('/encuentra-tu-bota/resultado/?quien=nino');
    await expect(page).toHaveURL(/\/encuentra-tu-bota\/$/);
  });
});

// Ronda 7: ya no hay páginas "pendientes"; se recorre toda la web pública desde la portada.
test('ningún enlace interno de la web pública da 404 (recorrido completo desde la portada)', async ({
  request,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'el HTML es el mismo en los dos proyectos');
  test.setTimeout(180_000);
  const seen = new Set<string>(['/']);
  const queue = ['/'];
  const broken: string[] = [];
  while (queue.length) {
    const path = queue.shift()!;
    const response = await request.get(path);
    if (response.status() !== 200) {
      broken.push(`${path} → ${response.status()}`);
      continue;
    }
    if (!(response.headers()['content-type'] ?? '').includes('text/html')) continue;
    const html = await response.text();
    for (const [, raw] of html.matchAll(/<a\b[^>]*?\shref="([^"#]+)/g)) {
      const url = new URL(raw!.replaceAll('&amp;', '&'), BASE_URL);
      if (url.origin !== BASE_URL) continue;
      // /ir/ redirige a la tienda (fuera de la web); /api/ no son páginas.
      if (/^\/(ir|api)\//.test(url.pathname)) continue;
      const key = url.pathname + url.search;
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push(key);
    }
  }
  expect(broken).toEqual([]);
  expect(seen.size).toBeGreaterThan(60);
});

test('sitemap: índice y urlset válidos; con datos de ejemplo (noindex), sin URL', async ({
  request,
}) => {
  const index = await request.get('/sitemap.xml');
  expect(index.status()).toBe(200);
  expect(index.headers()['content-type']).toContain('application/xml');
  expect(await index.text()).toContain('<sitemapindex');
  const catalog = await request.get('/sitemap-catalog.xml');
  expect(await catalog.text()).not.toContain('<url>');
});
