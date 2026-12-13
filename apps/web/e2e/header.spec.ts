// Cabecera en móvil: menú y buscador en drawers, con foco de vuelta al botón al cerrar.
import { expect, test } from '@playwright/test';

test.describe('cabecera (móvil)', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) > 500, 'solo móvil');

  test('Menú por niveles: Botas abre su nivel, "Menú" vuelve y Escape cierra devolviendo el foco', async ({
    page,
  }) => {
    await page.goto('/botas-de-futbol/ninos/');
    const menu = page.getByRole('button', { name: 'Menú' });
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Botas' }).click();
    // El foco va al título del nivel; los enlaces del nivel, con la página actual marcada.
    await expect(dialog.getByRole('heading', { name: 'Botas', level: 3 })).toBeFocused();
    await expect(dialog.getByRole('link', { name: 'Todas las botas de fútbol' })).toHaveAttribute(
      'href',
      '/botas-de-futbol/',
    );
    await expect(dialog.getByRole('link', { name: 'Botas para niños y niñas' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await dialog.getByRole('button', { name: 'Menú' }).click();
    await expect(dialog.getByRole('button', { name: 'Botas' })).toBeFocused();
    await expect(dialog.getByRole('link', { name: 'Guías' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(menu).toBeFocused();
  });

  test('listado: fila de subcategorías bajo el título, con la actual marcada', async ({ page }) => {
    await page.goto('/botas-de-futbol/ninos/');
    const row = page.getByRole('navigation', { name: 'Más botas de fútbol' });
    await expect(row.getByRole('link', { name: 'Todas las botas' })).toHaveAttribute(
      'href',
      '/botas-de-futbol/',
    );
    await expect(row.getByRole('link', { name: 'Botas para niños y niñas' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  test('Buscar abre un campo con etiqueta que envía a /buscar/', async ({ page }) => {
    // En páginas interiores: la portada no tiene lupa porque ya muestra el buscador (prueba aparte).
    await page.goto('/botas-de-futbol/ninos/');
    await page.getByRole('button', { name: 'Buscar' }).first().click();
    const dialog = page.getByRole('dialog', { name: 'Buscar' });
    const field = dialog.getByRole('combobox');
    await expect(field).toBeVisible();
    const action = await dialog.locator('form').getAttribute('action');
    expect(action).toMatch(/^\/buscar\/?$/);
  });

  test('portada: el buscador se ve sin lupa y envía a /buscar/', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Buscar', exact: true })).toHaveCount(0);
    const field = page.getByRole('searchbox', { name: /^Buscar en / }).first();
    await expect(field).toBeVisible();
    const action = await field.locator('xpath=ancestor::form').getAttribute('action');
    expect(action).toMatch(/^\/buscar\/?$/);
  });
});

test.describe('cabecera (escritorio): megamenú y buscador a la derecha', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1000, 'solo escritorio');

  test('el buscador va al otro extremo del logo, en la portada y en las interiores', async ({
    page,
  }) => {
    for (const path of ['/', '/botas-de-futbol/ninos/']) {
      await page.goto(path);
      const search = page.locator('#search-desktop').locator('xpath=ancestor::form');
      const box = (await search.boundingBox())!;
      const viewport = page.viewportSize()!;
      // Pegado al margen derecho (32 px de relleno de la página en escritorio).
      expect(viewport.width - (box.x + box.width)).toBeLessThanOrEqual(33);
    }
  });

  test('disclosure: Intro abre, Tab recorre el panel, Escape cierra y devuelve el foco', async ({
    page,
  }) => {
    await page.goto('/botas-de-futbol/ninos/');
    const nav = page.getByRole('navigation', { name: 'Principal' });
    const boots = nav.getByRole('button', { name: 'Botas' });
    await expect(boots).toHaveAttribute('aria-expanded', 'false');
    // Los enlaces del panel están en el HTML aunque esté cerrado (rastreables).
    await expect(nav.locator('a[href="/botas-de-futbol/cesped-artificial/"]')).toHaveCount(1);
    await boots.focus();
    await page.keyboard.press('Enter');
    await expect(boots).toHaveAttribute('aria-expanded', 'true');
    const panel = page.locator(`#${await boots.getAttribute('aria-controls')}`);
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('link', { name: 'Botas para niños y niñas' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await page.keyboard.press('Tab');
    await expect(panel.getByRole('link', { name: 'Todas las botas de fútbol' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(boots).toBeFocused();
  });

  test('solo un panel abierto; salir con Tab o pulsar fuera lo cierra', async ({ page }) => {
    await page.goto('/botas-de-futbol/ninos/');
    const nav = page.getByRole('navigation', { name: 'Principal' });
    const gifts = nav.getByRole('button', { name: 'Regalos' });
    const boots = nav.getByRole('button', { name: 'Botas' });
    await gifts.click();
    await boots.click();
    await expect(gifts).toHaveAttribute('aria-expanded', 'false');
    await expect(boots).toHaveAttribute('aria-expanded', 'true');
    await page.mouse.click(5, 880);
    await expect(boots).toHaveAttribute('aria-expanded', 'false');
    // Tab desde el último enlace del panel sale del panel y lo cierra.
    await boots.click();
    const panel = page.locator(`#${await boots.getAttribute('aria-controls')}`);
    await panel.getByRole('link').last().focus();
    await page.keyboard.press('Tab');
    await expect(boots).toHaveAttribute('aria-expanded', 'false');
  });

  test('listado: columna de subcategorías a la izquierda y productos en dos columnas', async ({
    page,
  }) => {
    await page.goto('/botas-de-futbol/ninos/');
    const aside = page.getByRole('navigation', { name: 'Botas de fútbol' });
    await expect(aside.getByRole('link', { name: 'Botas para niños y niñas' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    const rows = page.locator('main article');
    const [first, second] = [
      (await rows.nth(0).boundingBox())!,
      (await rows.nth(1).boundingBox())!,
    ];
    expect(second.y).toBeCloseTo(first.y, 0);
    expect(second.x).toBeGreaterThan(first.x + first.width);
    expect((await aside.boundingBox())!.x).toBeLessThan(first.x);
  });
});
