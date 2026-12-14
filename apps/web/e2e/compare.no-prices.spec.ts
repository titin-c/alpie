// Comparador mientras la web no tiene precios válidos (usuario, 14-12-2026, opción A): en lugar de la
// fila "Precio", fila "Dónde comprarlo" con "Ver en Amazon" en cada producto, con nombre accesible
// único (lleva el nombre del producto oculto). Servidor sin precios: ver playwright.config.ts.
import { expect, test } from '@playwright/test';
import { axe, summary } from './helpers/axe';
import { NO_PRICES_PORT } from './helpers/servers';

test.use({ baseURL: `http://localhost:${NO_PRICES_PORT}` });

const URL = '/comparar/?ids=example-a,example-b,example-c';

test.describe('comparador sin precios', () => {
  test('fila "Dónde comprarlo" con "Ver en Amazon" por producto, sin fila de precio', async ({
    page,
  }) => {
    await page.goto(URL);
    const table = page.getByRole('table');
    await expect(table.getByRole('rowheader', { name: 'Dónde comprarlo' })).toBeVisible();
    await expect(table.getByRole('rowheader', { name: 'Precio', exact: true })).toHaveCount(0);
    await expect(table.getByText('Precio: consúltalo en Amazon')).toHaveCount(0);

    const names = await page.getByRole('columnheader').allInnerTexts();
    expect(names).toHaveLength(3);
    // (En los datos de ejemplo es un botón desactivado; con datos reales, el enlace /ir/ de la ficha.)
    const buttons = table.getByRole('button', { name: /^Ver en Amazon ?: / });
    await expect(buttons).toHaveCount(3);
    // Nombre accesible único por producto: "Ver en Amazon: {producto}".
    for (const [i, name] of names.entries()) {
      await expect(buttons.nth(i)).toHaveAccessibleName(
        new RegExp(`^Ver en Amazon ?: ${name.trim()}$`),
      );
      await expect(buttons.nth(i)).toHaveAttribute('data-track-id', /\S/);
    }
    // Cada celda se asocia a su fila y a su producto.
    const cell = table.locator('td[headers~="compare-r-buy"]');
    await expect(cell).toHaveCount(3);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });

  test('axe sin fallos', async ({ page }) => {
    await page.goto(URL);
    await expect(page.getByRole('rowheader', { name: 'Dónde comprarlo' })).toBeVisible();
    expect(summary(await axe(page))).toEqual([]);
  });
});
