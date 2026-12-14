// Paginación rastreable de los listados (usuario, 07-12-2026, pregunta 1 de la ronda 2, A; 03 §7.2):
// /{categoria}/pagina/{n}/ estática, canonical a sí misma, title con " – página N", enlaces <a href>
// a las páginas, /pagina/1/ → 308 a la URL sin número y número fuera de rango → 404.
// Datos de ejemplo: el hub /botas-de-futbol/ tiene 28 botas (2 páginas); niños, 5 (1 página).
import { brand } from '@repo/brand/brand';
import { expect, test } from '@playwright/test';

const HUB = '/botas-de-futbol/';
const PAGE2 = '/botas-de-futbol/pagina/2/';

test.describe('paginación /{categoria}/pagina/{n}/', () => {
  test('página 2: title, canonical a sí misma, H1, migas y sus productos (25 a 28)', async ({
    page,
  }) => {
    const response = await page.goto(PAGE2);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(`Botas de fútbol – página 2 | ${brand.name}`);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /\/botas-de-futbol\/pagina\/2\/$/,
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      'content',
      /\/botas-de-futbol\/pagina\/2\/$/,
    );
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Botas de fútbol');
    await expect(page.locator('article')).toHaveCount(4);
    await expect(page.getByRole('status').first()).toContainText('28 botas · nuestro orden');
    // En la página 2 la última miga lleva a la página 1: ya no es la actual.
    const crumbs = page.getByRole('navigation', { name: 'Migas de pan' });
    await expect(crumbs.locator('[aria-current="page"]')).toHaveCount(0);
    // Sin "Ver más": la página 2 es la última.
    await expect(page.getByRole('button', { name: 'Ver más botas' })).toHaveCount(0);
  });

  test('las dos páginas se enlazan con <a href> rastreables; la actual con aria-current', async ({
    page,
  }) => {
    for (const [url, current] of [
      [HUB, 'Página 1'],
      [PAGE2, 'Página 2'],
    ] as const) {
      await page.goto(url);
      const nav = page.getByRole('navigation', { name: 'Páginas' });
      await expect(nav.getByRole('link')).toHaveText(['Página 1', 'Página 2']);
      await expect(nav.getByRole('link', { name: 'Página 1' })).toHaveAttribute('href', HUB);
      await expect(nav.getByRole('link', { name: 'Página 2' })).toHaveAttribute('href', PAGE2);
      await expect(nav.locator('a[aria-current="page"]')).toHaveText(current);
      await expect(nav.getByRole('link', { name: 'Página 2' })).toHaveAttribute(
        'data-track-id',
        'listing-pagination:botas-de-futbol-pagina-2',
      );
    }
    // Y se llega sin JavaScript de por medio: es un enlace normal.
    await page
      .getByRole('navigation', { name: 'Páginas' })
      .getByRole('link', { name: 'Página 1' })
      .click();
    await expect(page).toHaveURL(new RegExp(`${HUB}$`));
    await expect(page.locator('article')).toHaveCount(24);
  });

  test('el HTML de la página 2 ya trae sus productos y los enlaces (rastreable sin JavaScript)', async ({
    request,
  }) => {
    const html = await (await request.get(PAGE2)).text();
    expect(html).toContain('href="/botas-de-futbol/"');
    expect(html).toMatch(/<a[^>]*aria-current="page"[^>]*href="\/botas-de-futbol\/pagina\/2\/"/);
    expect(html.match(/<article/g)).toHaveLength(4);
    // JSON-LD: CollectionPage de la página 2 con su ItemList de 4.
    const ld = JSON.parse(
      html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)![1]!,
    ) as { '@graph': { '@type': string; url?: string; mainEntity?: { numberOfItems: number } }[] };
    const collection = ld['@graph'].find((n) => n['@type'] === 'CollectionPage')!;
    expect(collection.url).toMatch(/\/botas-de-futbol\/pagina\/2\/$/);
    expect(collection.mainEntity?.numberOfItems).toBe(4);
  });

  test('Respuesta corta, "También te puede servir" y preguntas frecuentes solo en la página 1', async ({
    page,
  }) => {
    // Usuario, 12-12-2026, ronda 3, pregunta 2: A.
    // 15-seo B3: "Preguntas frecuentes sobre {principal}".
    const sections = [/^Respuesta corta$/, /^También te puede servir$/, /^Preguntas frecuentes/];
    await page.goto(HUB);
    for (const name of sections) {
      await expect(page.getByRole('heading', { name }), String(name)).toHaveCount(1);
    }
    const ldTypes = async () =>
      (
        JSON.parse(
          (await page.locator('script[type="application/ld+json"]').first().textContent())!,
        ) as { '@graph': { '@type': string }[] }
      )['@graph'].map((n) => n['@type']);
    expect(await ldTypes()).toContain('FAQPage');
    await page.goto(PAGE2);
    for (const name of sections) {
      await expect(page.getByRole('heading', { name }), String(name)).toHaveCount(0);
    }
    expect(await ldTypes()).not.toContain('FAQPage');
  });

  test('/pagina/1/ redirige (308) a la URL sin número', async ({ request }) => {
    for (const [from, to] of [
      ['/botas-de-futbol/pagina/1/', /\/botas-de-futbol\/$/],
      ['/botas-de-futbol/ninos/pagina/1/', /\/botas-de-futbol\/ninos\/$/],
    ] as const) {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status(), from).toBe(308);
      expect(response.headers().location, from).toMatch(to);
    }
  });

  test('número fuera de rango o mal escrito: 404', async ({ request }) => {
    for (const path of [
      '/botas-de-futbol/pagina/3/',
      '/botas-de-futbol/pagina/0/',
      '/botas-de-futbol/pagina/02/',
      '/botas-de-futbol/pagina/dos/',
      '/botas-de-futbol/ninos/pagina/2/',
      '/botas-de-futbol/pagina/',
      '/no-existe/pagina/2/',
    ]) {
      expect((await request.get(path, { maxRedirects: 0 })).status(), path).toBe(404);
    }
  });

  test('listado de una sola página: sin enlaces a páginas', async ({ page }) => {
    await page.goto('/botas-de-futbol/ninos/');
    await expect(page.getByRole('navigation', { name: 'Páginas' })).toHaveCount(0);
  });

  test('con filtros, los resultados empiezan en la 1 y se ocultan los enlaces a páginas', async ({
    page,
  }) => {
    // Las mismas botas con velcro que en la página 1 con el mismo filtro (todas caben en la tanda).
    await page.goto(`${HUB}?cierre=velcro`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
    const velcro = await page.locator('article h3').allTextContents();
    expect(velcro.length).toBeGreaterThan(0);
    await page.goto(`${PAGE2}?cierre=velcro`);
    await expect(page.locator('article h3')).toHaveText(velcro);
    await expect(page.getByRole('navigation', { name: 'Páginas' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Quitar filtro: Velcro' }).click();
    await expect(page.locator('article')).toHaveCount(4);
    await expect(page.getByRole('navigation', { name: 'Páginas' })).toBeVisible();
  });
});
