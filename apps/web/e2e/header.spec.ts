// Cabecera en móvil: menú y buscador en drawers, con foco de vuelta al botón al cerrar.
import { expect, test } from '@playwright/test';

test.describe('cabecera (móvil)', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) > 500, 'solo móvil');

  test('Menú abre la navegación principal y Escape la cierra devolviendo el foco', async ({
    page,
  }) => {
    await page.goto('/botas-de-futbol/ninos/');
    const menu = page.getByRole('button', { name: 'Menú' });
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('link', { name: 'Botas' })).toHaveAttribute(
      'href',
      '/botas-de-futbol/',
    );
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(menu).toBeFocused();
  });

  test('Buscar abre un campo con etiqueta que envía a /buscar/', async ({ page }) => {
    // En páginas interiores: la portada no tiene lupa porque ya muestra el buscador (prueba aparte).
    await page.goto('/botas-de-futbol/ninos/');
    await page.getByRole('button', { name: 'Buscar' }).first().click();
    const dialog = page.getByRole('dialog', { name: 'Buscar' });
    const field = dialog.getByRole('searchbox').or(dialog.getByRole('textbox'));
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
