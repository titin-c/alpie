import { expect, test } from '@playwright/test';
import { resetExampleData, signIn } from './helpers';

test.beforeEach(async ({ page }) => {
  await signIn(page, 'Persona de ejemplo 1');
  await resetExampleData(page);
  await page.goto('/');
});

test('la cola enseña los cuatro casos de las reglas de publicación y filtra por motivo', async ({
  page,
}) => {
  await page.goto('/review');
  const main = page.getByRole('main');
  for (const reason of [
    'Precio anómalo',
    'Datos contradictorios',
    'Fuera del alcance',
    'Texto valorativo',
  ]) {
    await expect(main.getByRole('link', { name: reason })).toBeVisible();
  }
  await main.getByRole('link', { name: 'Fuera del alcance' }).click();
  await expect(page).toHaveURL(/motivo=out_of_scope/);
  await expect(main.getByRole('link', { name: /Mochila escolar, modelo K/ })).toBeVisible();
  await expect(main.getByText('1 elemento')).toBeVisible();
});

test('aprobar el texto de una ficha la pasa a indexable; Deshacer la devuelve', async ({
  page,
}) => {
  await page.goto('/review/cola-texto-ficha');
  await page.getByRole('button', { name: 'Aprobar y publicar' }).click();
  // Pasa al siguiente elemento de la cola, con el resultado y "Deshacer".
  const status = page.getByRole('status').filter({ hasText: 'Aprobado y publicado' });
  await expect(status).toContainText('Bota de tacos de niña y niño, modelo B');
  await page.goto('/products');
  const row = page.getByRole('row', { name: /Bota de tacos de niña y niño, modelo B/ });
  await expect(row).toContainText('Publicada');
  await expect(row).toContainText('Indexable');

  await page.goto('/changes');
  await page
    .getByRole('listitem')
    .filter({ hasText: 'Aprobó Bota de tacos' })
    .first()
    .getByRole('button', { name: 'Deshacer', exact: true })
    .click();
  await expect(page.getByRole('status')).toContainText('Deshecho');
  await page.goto('/products');
  await expect(
    page.getByRole('row', { name: /Bota de tacos de niña y niño, modelo B/ }),
  ).toContainText('No: sin texto propio aprobado');
});

test('un texto con comprobaciones que bloquean no se puede aprobar', async ({ page }) => {
  await page.goto('/review/cola-mas-vendidos');
  await expect(page.getByText('Bloquea: hay un precio escrito en el title')).toBeVisible();
  await expect(page.getByText('Bloquea: dice «más vendidos» sin fuente válida.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Aprobar y publicar' })).toHaveCount(0);
});

test('pedir cambios exige comentario y saca el elemento de la cola; se puede deshacer', async ({
  page,
}) => {
  await page.goto('/review/cola-guia-agente');
  await expect(page.getByText(/«talla de guantes de portero»/)).toBeVisible();
  await page.getByText('Pedir cambios', { exact: true }).first().click();
  const comment = page.getByLabel('Qué hay que cambiar');
  await expect(comment).toHaveAttribute('required', '');
  await comment.fill('Falta la fuente de la tabla de tallas.');
  await page.getByRole('button', { name: 'Pedir cambios' }).click();
  const status = page.getByRole('status').filter({ hasText: 'Cambios pedidos' });
  await expect(status).toBeVisible();
  await status.getByRole('button', { name: 'Deshacer' }).click();
  await page.goto('/review/cola-guia-agente');
  await expect(page.getByRole('button', { name: 'Aprobar y publicar' })).toBeVisible();
});

test('editar quita el texto valorativo y queda en el registro', async ({ page }) => {
  await page.goto('/review/cola-texto-valorativo');
  await page.getByText('Editar', { exact: true }).click();
  const field = page.getByLabel('Descripción');
  await field.fill('Descripción del feed de ejemplo.');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();
  const status = page.getByRole('status').filter({ hasText: 'Cambios guardados' });
  await expect(status).toBeVisible();
  await expect(page.getByRole('main')).not.toContainText('las mejores espinilleras del mercado.');
  await status.getByRole('button', { name: 'Deshacer' }).click();
  await expect(page.getByRole('main')).toContainText('las mejores espinilleras del mercado.');
});

test('diferencias con lo publicado: lo añadido y lo quitado se marcan', async ({ page }) => {
  await page.goto('/review/cola-cambio-hub');
  await expect(page.locator('ins').first()).toBeVisible();
  await expect(page.locator('del').first()).toBeVisible();
  await expect(page.locator('ins .sr-only').first()).toHaveText('Añadido:');
});
