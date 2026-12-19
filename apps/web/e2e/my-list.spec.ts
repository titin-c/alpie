// Mi lista (ronda 13, 18-qa P3 A): lo guardado con el corazón en este dispositivo. Vacía (E12), con
// productos (lo más nuevo arriba), quitar con Deshacer, guardados que ya no existen, noindex y axe.
import { expect, test, type Page } from '@playwright/test';
import { axe, summary } from './helpers/axe';

const save = (page: Page, ids: string[]) =>
  page.addInitScript((list) => {
    // Solo la primera carga: las siguientes leen lo que la página haya escrito.
    if (!sessionStorage.getItem('my-list-seeded')) {
      localStorage.setItem('my-list', JSON.stringify(list));
      sessionStorage.setItem('my-list-seeded', '1');
    }
  }, ids);

test.describe('mi lista', () => {
  test('vacía: noindex, migas, texto E12 y accesos de la portada; axe', async ({ page }) => {
    await page.goto('/mi-lista/');
    await expect(page).toHaveTitle(/^Mi lista \| /);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mi lista');
    const crumbs = page.getByRole('navigation', { name: 'Migas de pan' });
    await expect(crumbs.locator('[aria-current="page"]')).toHaveText('Mi lista');
    await expect(page.getByText(/^Aún no has guardado nada\./)).toBeVisible();
    await expect(page.getByRole('link', { name: /Para regalar/ })).toBeVisible();
    expect(summary(await axe(page))).toEqual([]);
  });

  test('el corazón de la cabecera lleva a Mi lista', async ({ page }) => {
    await page.goto('/guias/');
    await page.getByRole('link', { name: 'Mi lista' }).click();
    await expect(page).toHaveURL(/\/mi-lista\/$/);
  });

  test('guardar en un listado y verlo en Mi lista, lo más nuevo arriba', async ({ page }) => {
    await page.goto('/botas-de-futbol/ninos/');
    const hearts = page.getByRole('button', { name: /^Guardar en mi lista: / });
    const first = (await hearts.nth(0).getAttribute('aria-label'))!.replace(/^.*: /, '');
    const second = (await hearts.nth(1).getAttribute('aria-label'))!.replace(/^.*: /, '');
    await hearts.nth(0).click();
    await hearts.nth(1).click();
    await page.getByRole('link', { name: 'Mi lista' }).click();
    await expect(page).toHaveURL(/\/mi-lista\/\?ids=/);
    const names = page.getByRole('heading', { level: 3 });
    await expect(names).toHaveCount(2);
    await expect(names.nth(0)).toContainText(second);
    await expect(names.nth(1)).toContainText(first);
    await expect(
      page.getByText(/^2 productos guardados\. Se guarda solo en este dispositivo\./),
    ).toBeVisible();
    // En la navegación de cliente el title llega con los metadatos, un poco después de las filas.
    await expect(page).toHaveTitle(/^Mi lista \| /);
    expect(summary(await axe(page))).toEqual([]);
  });

  test('quitar con el corazón deja "Deshacer" con el foco; Deshacer la devuelve', async ({
    page,
  }) => {
    await save(page, ['example-a', 'example-b']);
    await page.goto('/mi-lista/');
    const names = page.getByRole('heading', { level: 3 });
    await expect(names).toHaveCount(2);
    const top = (await names.nth(0).textContent())!.replace(/^Ejemplo/, '').trim();
    await page.getByRole('button', { name: `Guardar en mi lista: ${top}` }).click();
    await expect(names).toHaveCount(1);
    await expect(page.getByRole('status').filter({ hasText: 'Quitado de tu lista' })).toContainText(
      top,
    );
    const undo = page.getByRole('button', { name: 'Deshacer' });
    await expect(undo).toBeFocused();
    await undo.click();
    await expect(names).toHaveCount(2);
    await expect(names.nth(0)).toContainText(top);
    await page.reload();
    await expect(names).toHaveCount(2);
  });

  test('un guardado que ya no existe se avisa y se puede quitar', async ({ page }) => {
    await save(page, ['example-a', 'ya-no-existe']);
    await page.goto('/mi-lista/');
    await expect(page.getByText('Un producto que guardaste ya no está disponible.')).toBeVisible();
    expect(summary(await axe(page))).toEqual([]);
    await page.getByRole('button', { name: 'Quitarlo de la lista' }).click();
    await expect(page.getByText('Un producto que guardaste ya no está disponible.')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    expect(await page.evaluate(() => localStorage.getItem('my-list'))).toBe('["example-a"]');
  });

  test('sin desplazamiento horizontal', async ({ page }) => {
    await save(page, ['example-a', 'example-b', 'example-c']);
    await page.goto('/mi-lista/');
    await expect(page.getByRole('heading', { level: 3 })).toHaveCount(3);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
});
