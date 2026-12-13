// Accesibilidad automatizable con axe-core (WCAG 2.2 A y AA). Complementa, no sustituye, la
// auditoría manual del paso 13 (accessibility-agent [interface]).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const require = createRequire(import.meta.url);
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

type Violation = { id: string; impact: string; nodes: { target: string[] }[] };

async function axe(page: Page): Promise<Violation[]> {
  await page.addScriptTag({ content: axeSource });
  return page.evaluate(async () => {
    const result = await (
      window as unknown as {
        axe: { run: (ctx: Document, opts: object) => Promise<{ violations: Violation[] }> };
      }
    ).axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    });
    return result.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.map((n) => ({ target: n.target })),
    }));
  });
}

const summary = (violations: Violation[]) =>
  violations.map(
    (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
  );

for (const [name, url] of [
  ['portada', '/'],
  ['listado', '/botas-de-futbol/ninos/'],
  ['listado, página 2', '/botas-de-futbol/pagina/2/'],
  ['ficha', '/producto/ejemplo-bota-multitacos-nino-modelo-a/'],
  ['comparador', '/comparar/?ids=example-a,example-b,example-c'],
  ['comparador con avisos', '/comparar/?ids=example-a,example-bal,example-zzz'],
  ['comparador sin ids', '/comparar/'],
  ['404', '/no-existe/'],
  ['aviso legal', '/aviso-legal/'],
  ['privacidad', '/privacidad/'],
  ['política de cookies', '/cookies/'],
  ['afiliación', '/afiliacion/'],
  ['autenticidad de camisetas', '/autenticidad-camisetas/'],
  ['buscar, con resultados', '/buscar/?q=regalo%2012%20a%C3%B1os'],
  ['buscar, con corrección', '/buscar/?q=espinileras'],
  ['buscar, sin resultados', '/buscar/?q=camiseta%20retro'],
  ['buscar, sin búsqueda', '/buscar/'],
  ['regalos', '/guias/regalos-de-futbol-ninos-11-y-12-anos/'],
  ['regalos baratos', '/guias/regalos-de-futbol-baratos/'],
  ['guía', '/guias/tallas-de-balon-de-futbol/'],
  ['guía con tabla', '/guias/tacos-fg-ag-mg-tf/'],
  ['índice de guías', '/guias/'],
  ['lista de contenido', '/guias/botas-de-futbol-baratas/'],
  ['cómo elegimos', '/como-elegimos/'],
  ['hub de balones', '/balones-de-futbol/'],
  ['entrada para mí', '/para-mi/'],
  ['asistente', '/encuentra-tu-bota/'],
  [
    'resultado del asistente',
    '/encuentra-tu-bota/resultado/?quien=nino&campo=ag&gasto=30&cordones=no',
  ],
  [
    'resultado por campos',
    '/encuentra-tu-bota/resultado/?quien=hombre&campo=nose&gasto=sin&cordones=igual',
  ],
] as const) {
  test(`axe sin fallos WCAG 2.2 AA: ${name}`, async ({ page }) => {
    await page.goto(url);
    expect(summary(await axe(page))).toEqual([]);
  });
}

test('axe sin fallos con el megamenú abierto (escritorio) o el menú por niveles (móvil)', async ({
  page,
}, testInfo) => {
  await page.goto('/');
  if (testInfo.project.name === 'desktop') {
    await page.getByRole('button', { name: 'Botas', exact: true }).click();
  } else {
    await page.getByRole('button', { name: 'Menú' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Botas' }).click();
  }
  await expect(page.getByRole('link', { name: 'Todas las botas de fútbol' }).first()).toBeVisible();
  expect(summary(await axe(page))).toEqual([]);
});

test('axe sin fallos con el banner de cookies y con el panel abierto', async ({ browser }) => {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const page = await context.newPage();
  await page.goto('http://localhost:3100/');
  await expect(page.getByRole('region', { name: 'Cookies' })).toBeVisible();
  expect(summary(await axe(page))).toEqual([]);
  await page
    .getByRole('region', { name: 'Cookies' })
    .getByRole('button', { name: 'Configurar' })
    .click();
  await expect(page.getByRole('dialog', { name: 'Configurar cookies' })).toBeVisible();
  expect(summary(await axe(page))).toEqual([]);
  await context.close();
});

test('axe sin fallos con las sugerencias del buscador abiertas', async ({ page }, testInfo) => {
  await page.goto('/guias/');
  if (testInfo.project.name === 'mobile') {
    await page
      .getByRole('button', { name: /Buscar/ })
      .first()
      .click();
  }
  await page.getByRole('combobox').first().fill('bota');
  await expect(page.getByRole('option').first()).toBeVisible();
  expect(summary(await axe(page))).toEqual([]);
});

test('axe sin fallos con el drawer de filtros abierto', async ({ page }) => {
  await page.goto('/botas-de-futbol/ninos/');
  await page.getByRole('button', { name: 'Filtrar' }).click();
  await expect(page.getByRole('dialog', { name: 'Filtrar' })).toBeVisible();
  expect(summary(await axe(page))).toEqual([]);
});

test('axe sin fallos al comparar, con la bandeja abajo y dos elegidos', async ({ page }) => {
  await page.goto('/botas-de-futbol/ninos/');
  const choose = page.getByRole('button', { name: /^Comparar: / });
  await choose.nth(0).click();
  await choose.nth(1).click();
  await expect(page.getByRole('heading', { name: 'Comparar (2 de 3)' })).toBeVisible();
  expect(summary(await axe(page))).toEqual([]);
});

test('axe sin fallos con "Elegir talla" abierto, en la vista de tallas y en "No sé su talla"', async ({
  page,
}) => {
  await page.goto('/producto/ejemplo-bota-multitacos-nino-modelo-a/');
  await page.getByRole('button', { name: 'Elegir talla' }).click();
  const dialog = page.getByRole('dialog', { name: 'Elegir talla' });
  await expect(dialog).toBeVisible();
  expect(summary(await axe(page))).toEqual([]);
  await dialog.getByRole('button', { name: 'No sé su talla' }).click();
  await expect(dialog.getByRole('heading', { name: 'Cómo acertar con la talla' })).toBeFocused();
  expect(summary(await axe(page))).toEqual([]);
});

test('cada campo de formulario tiene etiqueta (buscador incluido)', async ({ page }) => {
  await page.goto('/');
  const unlabeled = await page
    .locator('input:not([type="hidden"])')
    .evaluateAll((inputs) =>
      inputs
        .filter((i) => !(i as HTMLInputElement).labels?.length && !i.getAttribute('aria-label'))
        .map((i) => i.outerHTML),
    );
  expect(unlabeled).toEqual([]);
});

test('el primer tabulador es "Saltar al contenido" y lleva al main', async ({ page }) => {
  await page.goto('/botas-de-futbol/ninos/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Saltar al contenido' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main#content')).toBeFocused();
});
