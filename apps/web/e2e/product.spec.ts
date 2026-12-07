// Ficha de ejemplo: tabla de ofertas por grupos, Guardar y migas.
import { expect, test } from '@playwright/test';

const URL = '/producto/ejemplo-bota-multitacos-nino-modelo-a/';

test.describe('ficha', () => {
  test('ofertas: comprobadas arriba; caducadas, Amazon y agotadas tras "Ver 3 tiendas más"', async ({
    page,
  }) => {
    await page.goto(URL);
    await expect(page.getByText('Desde 00,00 € en 2 tiendas')).toBeVisible();
    const checked = page.getByRole('region', { name: 'Precios comprobados' });
    await expect(checked.getByRole('listitem')).toHaveCount(2);
    const more = page.getByText('Ver 3 tiendas más');
    await expect(page.getByRole('region', { name: 'Agotado' })).toBeHidden();
    await more.click();
    await expect(page.getByRole('region', { name: 'Agotado' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Sin precio en nuestra web' })).toContainText(
      'Precio: consúltalo en Amazon',
    );
    await expect(
      page.getByRole('region', { name: 'Precios sin comprobar recientemente' }),
    ).toBeVisible();
  });

  test('Elegir talla: drawer por la derecha, talla 32, talla agotada (E5) y vuelta a todas', async ({
    page,
  }) => {
    await page.goto(URL);
    const open = page.getByRole('button', { name: 'Elegir talla' });
    await open.click();
    const dialog = page.getByRole('dialog', { name: 'Elegir talla' });
    await expect(dialog).toBeVisible();
    const box = (await dialog.boundingBox())!;
    expect(box.x + box.width).toBeCloseTo(page.viewportSize()!.width, 0);
    await dialog.getByRole('radio', { name: '32', exact: true }).check();
    await dialog.getByRole('button', { name: 'Ver esta talla' }).click();
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();
    await expect(page.getByText('Ofertas en talla 32')).toBeVisible();
    await open.click();
    await dialog.getByRole('radio', { name: /^33/ }).check();
    await dialog.getByRole('button', { name: 'Ver esta talla' }).click();
    await expect(page.getByText('Talla 33: sin ofertas')).toBeVisible();
    await expect(page.getByText('Tallas cercanas: 32 y 34', { exact: false })).toBeVisible();
    await page.getByRole('button', { name: 'Ver todas las tallas' }).click();
    await expect(page.getByText('Todas las tallas', { exact: true })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Precios comprobados' })).toBeVisible();
  });

  test('ejemplo: botones de tienda desactivados y sin enlace a /ir/', async ({ page }) => {
    await page.goto(URL);
    await expect(page.locator('a[href^="/ir/"]')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Ver en la tienda/ }).first()).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  test('Guardar: aria-pressed cambia, el mensaje se ve y se conserva al recargar', async ({
    page,
  }) => {
    await page.goto(URL);
    // Ficha: nombre corto y mensaje visible bajo el corazón (usuario, 07-12-2026, 12-testing P2).
    const heart = page.getByRole('button', { name: 'Guardar en mi lista', exact: true });
    await expect(heart).toHaveAttribute('aria-pressed', 'false');
    await heart.click();
    await expect(heart).toHaveAttribute('aria-pressed', 'true');
    await expect(
      page.getByRole('status').filter({ hasText: 'Guardado en tu lista' }),
    ).toBeVisible();
    await page.reload();
    await expect(
      page.getByRole('button', { name: 'Guardar en mi lista', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  test('migas con URL canónicas (barra final); BreadcrumbList acaba en la ficha', async ({
    page,
  }, testInfo) => {
    await page.goto(URL);
    const links = page.getByRole('navigation', { name: 'Migas de pan' }).getByRole('link');
    const hrefs = () => links.evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    if (testInfo.project.name === 'mobile') {
      // Móvil: a la vista solo "‹ nivel anterior" (06 §7.3); el lector de pantalla oye el camino
      // completo (usuario, 07-12-2026, 12-testing P4).
      await expect(links).toHaveCount(3);
      const visible = await links.evaluateAll((as) =>
        as
          .filter((a) => a.closest('li')!.getBoundingClientRect().width > 1)
          .map((a) => a.getAttribute('href')),
      );
      expect(visible).toEqual(['/botas-de-futbol/ninos/']);
    } else {
      await expect(links).toHaveCount(3);
      expect(await hrefs()).toEqual(['/', '/botas-de-futbol/', '/botas-de-futbol/ninos/']);
    }
    const graph = JSON.parse(
      (await page.locator('script[type="application/ld+json"]').textContent())!,
    )['@graph'] as { '@type': string; itemListElement?: { item: string }[]; offers?: unknown }[];
    const list = graph.find((n) => n['@type'] === 'BreadcrumbList')!;
    expect(list.itemListElement!.at(-1)!.item).toMatch(new RegExp(`${URL}$`));
    expect(graph.find((n) => n['@type'] === 'Product')).not.toHaveProperty('offers');
  });
});
