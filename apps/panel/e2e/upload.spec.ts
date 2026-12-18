import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

// "Subir hoja" con los datos de ejemplo (sin base): se ve, pero no deja cargar nada. La comprobación y
// la carga de verdad se prueban contra Postgres (supabase-panel-source.db-check.ts, pnpm db:check).
test('Subir hoja: desde Productos; sin base de datos avisa y no ofrece el formulario', async ({
  page,
}) => {
  await signIn(page, 'Persona de ejemplo 2');
  await page.goto('/products');
  await page.getByRole('link', { name: 'Subir hoja' }).click();
  await expect(page).toHaveURL(/\/products\/upload$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Subir hoja' })).toBeVisible();
  await expect(page.getByText(/necesita la base de datos/)).toBeVisible();
  await expect(page.locator('input[type="file"]')).toHaveCount(0);
});

test('la ruta que recibe la hoja rechaza otro origen y, sin sesión, lleva a /login', async ({
  page,
  baseURL,
}) => {
  const anonymous = await page.request.post('/products/upload/check', {
    headers: { origin: baseURL! },
    multipart: { sheet: { name: 'a.csv', mimeType: 'text/csv', buffer: Buffer.from('a;b\n') } },
    maxRedirects: 0,
  });
  expect(anonymous.status()).toBe(307);
  expect(new URL(anonymous.headers().location!, baseURL).pathname).toBe('/login');

  await signIn(page, 'Persona de ejemplo 1');
  const foreign = await page.request.post('/products/upload/check', {
    headers: { origin: 'https://otra-web.example' },
    multipart: { sheet: { name: 'a.csv', mimeType: 'text/csv', buffer: Buffer.from('a;b\n') } },
    maxRedirects: 0,
  });
  expect(foreign.status()).toBe(403);
});
