// Comparador (08-ui "Comparador", boceto 7): de la bandeja del listado a /comparar/ y vuelta con
// "Añadir más"; sin desplazamiento horizontal; quitar con Deshacer; noindex.
import { expect, test } from '@playwright/test';

const URL = '/comparar/?ids=example-a,example-b,example-c';

test.describe('comparador', () => {
  test('noindex, migas con "Comparar" y H1', async ({ page }) => {
    await page.goto(URL);
    await expect(page).toHaveTitle(/^Comparar botas \| /);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Comparar botas');
    const crumbs = page.getByRole('navigation', { name: 'Migas de pan' });
    await expect(crumbs.locator('[aria-current="page"]')).toHaveText('Comparar');
  });

  test('sin desplazamiento horizontal y fila de nombres fija al bajar', async ({ page }) => {
    await page.goto(URL);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
    const head = page.getByRole('columnheader').first();
    // Bajar hasta que la fila "Cierre" (la última) quede justo debajo de la fila de nombres.
    // (Dentro del sondeo: la hidratación puede devolver el desplazamiento arriba.)
    await expect
      .poll(async () => {
        await page.evaluate(() => {
          const last = [...document.querySelectorAll('th[scope="rowgroup"]')].at(-1)!;
          window.scrollTo(0, last.getBoundingClientRect().top + window.scrollY - 120);
        });
        return (await head.boundingBox())!.y;
      })
      .toBeLessThanOrEqual(1);
    const padding = await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollPaddingTop,
    );
    expect(parseFloat(padding)).toBeGreaterThan(0);
  });

  test('de la bandeja al comparador y "Añadir más" vuelve a la lista con los elegidos', async ({
    page,
  }) => {
    await page.goto('/botas-de-futbol/ninos/');
    const compare = page.getByRole('button', { name: /^Comparar: / });
    await compare.nth(0).click();
    await compare.nth(1).click();
    await page
      .getByRole('region', { name: /^Comparar \(/ })
      .getByRole('button', { name: 'Comparar' })
      .click();
    await expect(page).toHaveURL(
      /\/comparar\/\?ids=example-a%2Cexample-b&desde=%2Fbotas-de-futbol%2Fninos%2F$/,
    );
    await expect(page.getByRole('columnheader')).toHaveCount(2);
    await page.getByRole('link', { name: 'Añadir más' }).click();
    await expect(page).toHaveURL(/\/botas-de-futbol\/ninos\/$/);
    await expect(page.getByRole('heading', { name: 'Comparar (2 de 3)' })).toBeVisible();
    // Guardada en el dispositivo (ronda 5, 5 B): sigue al volver a abrir, sin errores al hidratar.
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Comparar (2 de 3)' })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('quitar con Deshacer y foco; al quedar 1, "Añade al menos otro…"', async ({ page }) => {
    await page.goto('/comparar/?ids=example-a,example-b');
    await page.getByRole('button', { name: /^Quitar de la comparación: .*modelo A/ }).click();
    await expect(page).toHaveURL(/ids=example-b$/);
    await expect(page.getByText('Añade al menos otro producto para comparar.')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    await page.getByRole('button', { name: 'Deshacer' }).click();
    await expect(page.getByRole('columnheader')).toHaveCount(2);
    await expect(
      page.getByRole('button', { name: /^Quitar de la comparación: .*modelo A/ }),
    ).toBeFocused();
  });

  test('enlace sin ids válidos: estado de error con enlace a la portada', async ({ page }) => {
    await page.goto('/comparar/?ids=nada');
    await expect(page.getByText('No hemos podido cargar la comparación.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Inicio' }).last()).toBeVisible();
  });

  test('sin productos: estado vacío con los accesos de la portada (18-qa B1)', async ({ page }) => {
    await page.goto('/comparar/');
    await expect(page.getByText(/^Aún no has elegido nada para comparar\./)).toBeVisible();
    await expect(page.getByText('No hemos podido cargar la comparación.')).toHaveCount(0);
    await expect(page.getByRole('link', { name: /Para regalar/ })).toBeVisible();
  });
});
