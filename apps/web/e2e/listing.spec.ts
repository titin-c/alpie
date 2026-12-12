// Recorrido crítico: listado de botas de niño (filtrar, ordenar, quitar filtros) en el navegador.
import { expect, test } from '@playwright/test';

const URL = '/botas-de-futbol/ninos/';

test.describe('listado /botas-de-futbol/ninos/', () => {
  test('H1, migas, contador y filas de ejemplo', async ({ page }) => {
    await page.goto(URL);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Botas de fútbol para niños y niñas',
    );
    await expect(page.getByRole('navigation', { name: 'Migas de pan' })).toBeVisible();
    await expect(page.getByRole('status').first()).toContainText('5 botas · nuestro orden');
    await expect(page.locator('article')).toHaveCount(5);
  });

  test('Filtrar → Velcro → Ver 1 bota: URL, fila, chip y foco en "Filtrar (1)"', async ({
    page,
  }) => {
    await page.goto(URL);
    await page.getByRole('button', { name: 'Filtrar' }).click();
    const dialog = page.getByRole('dialog', { name: 'Filtrar' });
    await dialog.getByRole('checkbox', { name: /Velcro/ }).check();
    await dialog.getByRole('button', { name: 'Ver 1 bota' }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\?cierre=velcro$/);
    await expect(page.locator('article')).toHaveCount(1);
    await expect(page.locator('article')).toContainText('Bota con velcro, modelo C');
    await expect(page.getByRole('button', { name: 'Filtrar (1)' })).toBeFocused();
    await page.getByRole('button', { name: 'Quitar filtro: Velcro' }).click();
    await expect(page.locator('article')).toHaveCount(5);
    await expect(page).toHaveURL(new RegExp(`${URL}$`));
  });

  test('una URL con filtros llega ya filtrada y lleva noindex', async ({ page }) => {
    const response = await page.goto(`${URL}?superficie=tf`);
    expect(response?.headers()['x-robots-tag']).toBe('noindex, follow');
    await expect(page.locator('article')).toHaveCount(1);
    // El canonical sigue apuntando a la URL limpia.
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /\/botas-de-futbol\/ninos\/$/,
    );
  });

  test('Ordenar por precio deja las de Amazon (sin cifra) al final', async ({ page }) => {
    await page.goto(URL);
    await page.getByRole('button', { name: 'Ordenar' }).click();
    const dialog = page.getByRole('dialog', { name: 'Ordenar' });
    await dialog.getByRole('radio', { name: 'Precio: de menor a mayor' }).check();
    await dialog.getByRole('button', { name: 'Aplicar' }).click();
    await expect(page).toHaveURL(/orden=precio-asc/);
    await expect(page.locator('article').last()).toContainText('Precio: consúltalo en Amazon');
  });

  test('estado vacío y "Quitar filtros"', async ({ page }) => {
    await page.goto(`${URL}?cierre=velcro&superficie=fg`);
    await expect(
      page.getByRole('heading', { name: 'No hay botas con estos filtros.' }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Quitar filtros' }).click();
    await expect(page.locator('article')).toHaveCount(5);
  });

  test('Comparar: icono en cada fila, elegir 2, bandeja abajo sin tapar el final, Quitar todos y Deshacer', async ({
    page,
  }) => {
    await page.goto(URL);
    // Sin modo Comparar: el icono está en cada fila desde el principio (§18.2).
    await expect(page.getByRole('button', { name: 'Comparar', exact: true })).toHaveCount(0);
    const choose = page.getByRole('button', { name: /^Comparar: / });
    await expect(choose).toHaveCount(5);
    await expect(page.getByRole('region', { name: /^Comparar \(/ })).toHaveCount(0);
    await choose.nth(0).click();
    await choose.nth(2).click();
    const tray = page.getByRole('region', { name: /^Comparar \(/ });
    await expect(tray.getByRole('heading')).toHaveText('Comparar (2 de 3)');
    await expect(tray.getByRole('status')).toHaveText('Listo para comparar.');
    // La página reserva el alto de la bandeja: el pie se puede leer entero.
    const padding = await page.evaluate(() => getComputedStyle(document.body).paddingBottom);
    expect(parseFloat(padding)).toBeGreaterThan(0);
    // Quitar todos → Deshacer (con el foco) → vuelven los dos.
    await tray.getByRole('button', { name: 'Quitar todos' }).click();
    await expect(tray.getByRole('heading')).toHaveText('Comparar (0 de 3)');
    await expect(tray.getByRole('button', { name: 'Deshacer' })).toBeFocused();
    await expect(page.getByRole('button', { name: /^Comparar: /, pressed: true })).toHaveCount(0);
    await tray.getByRole('button', { name: 'Deshacer' }).click();
    await expect(tray.getByRole('heading')).toHaveText('Comparar (2 de 3)');
    // Quitar uno a uno: al quedar ninguno, la bandeja se va.
    await page
      .getByRole('button', { name: /^Comparar: /, pressed: true })
      .first()
      .click();
    await page
      .getByRole('button', { name: /^Comparar: /, pressed: true })
      .first()
      .click();
    await expect(tray).toBeHidden();
  });

  test('JSON-LD: CollectionPage con 5 productos, BreadcrumbList y sin precios', async ({
    page,
  }) => {
    await page.goto(URL);
    const json = await page.locator('script[type="application/ld+json"]').textContent();
    const graph = JSON.parse(json!)['@graph'] as { '@type': string; [k: string]: unknown }[];
    const collection = graph.find((n) => n['@type'] === 'CollectionPage') as unknown as {
      mainEntity: { numberOfItems: number };
    };
    expect(collection.mainEntity.numberOfItems).toBe(5);
    expect(graph.some((n) => n['@type'] === 'BreadcrumbList')).toBe(true);
    expect(json).not.toMatch(/"price"|lowPrice/);
  });
});

test.describe('hub /botas-de-futbol/ (más de 24: resultados pedidos al servidor)', () => {
  const HUB = '/botas-de-futbol/';

  test('trae 24; "Ver más" pide la siguiente tanda y lleva el foco a la primera nueva', async ({
    page,
  }) => {
    await page.goto(HUB);
    await expect(page.locator('article')).toHaveCount(24);
    const counter = await page.getByRole('status').first().textContent();
    const total = Number(counter!.match(/(\d+) botas/)![1]);
    expect(total).toBeGreaterThan(24);
    const request = page.waitForRequest((r) =>
      r.url().includes('/api/listing/es/botas-de-futbol/'),
    );
    await page.getByRole('button', { name: 'Ver más botas' }).click();
    expect((await request).url()).toContain('desde=24');
    await expect(page.locator('article')).toHaveCount(total);
    await expect(page.locator('article').nth(24).getByRole('link')).toBeFocused();
  });

  test('filtrar pide los resultados al servidor; la URL lleva noindex y el canonical no cambia', async ({
    page,
  }) => {
    await page.goto(HUB);
    await page.getByRole('button', { name: 'Filtrar' }).click();
    const dialog = page.getByRole('dialog', { name: 'Filtrar' });
    await dialog.getByRole('checkbox', { name: /Velcro/ }).check();
    const apply = dialog.getByRole('button', { name: /^Ver \d+ botas?$/ });
    await expect(apply).not.toHaveText('Ver 28 botas');
    const n = Number((await apply.textContent())!.match(/\d+/)![0]);
    await apply.click();
    await expect(page).toHaveURL(/\?cierre=velcro$/);
    await expect(page.locator('article')).toHaveCount(n);
    const response = await page.request.get(`${HUB}?cierre=velcro`);
    expect(response.headers()['x-robots-tag']).toBe('noindex, follow');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /\/botas-de-futbol\/$/,
    );
  });

  test('la dirección de resultados: JSON en caché, noindex y 404 si la ruta no existe', async ({
    request,
  }) => {
    const ok = await request.get('/api/listing/es/botas-de-futbol/?talla=40&limite=24');
    expect(ok.status()).toBe(200);
    expect(ok.headers()['cache-control']).toContain('s-maxage=3600');
    expect(ok.headers()['x-robots-tag']).toBe('noindex, nofollow');
    const body = await ok.json();
    for (const item of body.items) expect(item.filterValues.size).toContain('40');
    expect((await request.get('/api/listing/es/no-existe/')).status()).toBe(404);
  });
});
