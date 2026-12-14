// Ajustes de la revisión del usuario en local (08-12-2026, PENDIENTES §18; ronda 4 de 11-dev.md):
// bloques oscuros seguidos sin aire blanco (§18.4), carrusel corto que reparte el ancho sin
// controles (§18.3) y pie con copyright y textos legales (§18.5).
import { brand } from '@repo/brand/brand';
import { expect, test, type Page } from '@playwright/test';

/** Hueco en px entre el final del último bloque de <main> y el principio del pie. */
const gapBeforeFooter = (page: Page) =>
  page.evaluate(() => {
    const last = document.querySelector('main')!.lastElementChild!.getBoundingClientRect();
    const footer = document.querySelector('footer')!.getBoundingClientRect();
    return Math.round(footer.top - last.bottom);
  });

test.describe('bloques oscuros seguidos (§18.4)', () => {
  test('portada: tras las preguntas frecuentes (blanco, 03 §14.5) el pie mantiene su aire', async ({
    page,
  }) => {
    await page.goto('/');
    expect(await gapBeforeFooter(page)).toBeGreaterThan(0);
  });

  test('listado, página 2: el bloque negro del asistente y el pie van pegados', async ({
    page,
  }) => {
    await page.goto('/botas-de-futbol/pagina/2/');
    await expect(page.locator('main > [data-dark-section]').last()).toBeVisible();
    expect(await gapBeforeFooter(page)).toBe(0);
  });

  test('listado, página 1: con contenido blanco antes del pie, el pie mantiene su aire', async ({
    page,
  }) => {
    await page.goto('/botas-de-futbol/');
    expect(await gapBeforeFooter(page)).toBeGreaterThan(0);
  });
});

test.describe('carrusel corto (§18.3)', () => {
  test('"Por presupuesto" (4 colecciones): en escritorio reparten el ancho y sin controles', async ({
    page,
  }, testInfo) => {
    await page.goto('/');
    const section = page.getByRole('region', { name: 'Por presupuesto' });
    const track = section.locator('ul').first();
    if (testInfo.project.name === 'desktop') {
      await expect(section.getByRole('button', { name: 'Siguiente' })).toBeHidden();
      const [trackBox, lastBox] = await Promise.all([
        track.boundingBox(),
        track.locator('li').last().boundingBox(),
      ]);
      // Sin hueco a la derecha: el último llega al final de la pista (menos su relleno de 4 px).
      expect(trackBox!.x + trackBox!.width - (lastBox!.x + lastBox!.width)).toBeLessThanOrEqual(4);
    } else {
      // En el móvil no caben (72 % por elemento): todo sigue igual.
      await expect(section.getByRole('button', { name: 'Siguiente' })).toBeVisible();
    }
  });

  test('"Nuestra selección" (5 productos, caben 4): flechas y barra como antes', async ({
    page,
  }) => {
    await page.goto('/');
    const section = page.getByRole('region', { name: 'Nuestra selección' });
    await expect(section.getByRole('button', { name: 'Siguiente' })).toBeVisible();
  });
});

test('pie: copyright con la marca y enlaces a los textos legales', async ({ page }) => {
  await page.goto('/');
  const footer = page.locator('footer');
  await expect(footer).toContainText(`© ${new Date().getFullYear()} ${brand.name}`);
  const legal = footer.getByRole('navigation', { name: 'Textos legales' });
  await expect(legal.getByRole('link')).toHaveText(['Aviso legal', 'Privacidad', 'Cookies']);
  await expect(legal.getByRole('link', { name: 'Aviso legal' })).toHaveAttribute(
    'href',
    '/aviso-legal/',
  );
  // Grosores: párrafos y enlaces a 300, rótulos a 500.
  const weight = (locator: ReturnType<Page['locator']>) =>
    locator.evaluate((el) => getComputedStyle(el).fontWeight);
  expect(await weight(footer.locator('ul a').first())).toBe('300');
  expect(await weight(footer.locator('p').nth(1))).toBe('300');
  expect(await weight(footer.locator('h2').first())).toBe('500');
});

// Frase de afiliación una vez por pantalla (usuario, 12-12-2026, ronda 5, pregunta 6 B): en la ficha y
// en el comparador va junto a los botones de tienda y no en el pie; en el resto, en el pie.
for (const [url, inline] of [
  ['/', false],
  ['/botas-de-futbol/ninos/', false],
  ['/producto/ejemplo-bota-multitacos-nino-modelo-a/', true],
  ['/comparar/?ids=example-a,example-b', true],
  ['/comparar/?ids=example-a', false],
] as const) {
  test(`frase de afiliación una sola vez: ${url}`, async ({ page }) => {
    await page.goto(url);
    const visible = page
      .getByText(/la tienda nos paga una pequeña comisión/)
      .filter({ visible: true });
    await expect(visible).toHaveCount(1);
    await expect(visible).toHaveAttribute('data-affiliate', inline ? 'offers' : 'footer');
  });
}
