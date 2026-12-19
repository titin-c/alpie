import { expect, test, type Locator, type Page } from '@playwright/test';
import { resetExampleData, signIn } from './helpers';

/** Pulsa un botón de formulario y espera a que el servidor responda al envío (acción de servidor). */
async function submit(page: Page, button: Locator) {
  await Promise.all([page.waitForResponse((r) => r.request().method() === 'POST'), button.click()]);
  await page.waitForLoadState('networkidle');
}

test.beforeEach(async ({ page }) => {
  await signIn(page, 'Persona de ejemplo 1');
  await resetExampleData(page);
  await page.goto('/');
});

test('Hoy: aviso de la frase de Amazon, límite diario y resumen del día', async ({ page }) => {
  await expect(
    page.getByText(
      'Hay ofertas de Amazon publicadas y la frase de afiliado de Amazon está desactivada.',
    ),
  ).toBeVisible();
  await expect(page.getByText(/Publicadas solas hoy: 18 de 20/)).toBeVisible();
  await expect(page.getByText('3 esperan a mañana por el límite o la pausa.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Resumen del día' })).toBeVisible();
});

test('deshacer el lote de la importación quita el aviso de Amazon; deshacerlo otra vez lo devuelve', async ({
  page,
}) => {
  await page.goto('/changes');
  await submit(page, page.getByRole('button', { name: 'Deshacer todo el lote' }));
  await expect(page.getByRole('status')).toContainText('Deshecho');
  await page.goto('/');
  await expect(page.getByText(/frase de afiliado de Amazon está desactivada/)).toHaveCount(0);
  // Los dos "deshacer" forman su propio lote, arriba del registro: deshacerlo devuelve las fichas.
  await page.goto('/changes');
  await submit(page, page.getByRole('button', { name: 'Deshacer todo el lote' }).first());
  await page.goto('/');
  await expect(page.getByText(/frase de afiliado de Amazon está desactivada/)).toBeVisible();
});

test('pausa a mano y por alertas', async ({ page }) => {
  await page.goto('/settings');
  await submit(page, page.getByRole('button', { name: 'Pausar la publicación automática' }));
  await page.goto('/');
  await expect(
    page.getByText('Publicación automática en pausa (la pausó una persona).'),
  ).toBeVisible();
  await expect(page.getByText('5 esperan a mañana por el límite o la pausa.')).toBeVisible();
  await page.goto('/settings');
  await submit(page, page.getByRole('button', { name: 'Reanudar la publicación automática' }));

  // Umbral de alertas a 5 (4 avisos del importador + 1 feed caído): se pausa sola.
  const threshold = page.getByLabel('Pausa automática con este número de alertas abiertas');
  await threshold.fill('5');
  await submit(page, page.getByRole('button', { name: 'Guardar' }));
  await expect(page.getByRole('status')).toHaveText('Ajustes guardados.');
  await page.goto('/');
  await expect(
    page.getByText('Publicación automática en pausa: hay 5 alertas abiertas y el umbral es 5.'),
  ).toBeVisible();
  await page.goto('/settings');
  await page.getByLabel('Pausa automática con este número de alertas abiertas').fill('10');
  await submit(page, page.getByRole('button', { name: 'Guardar' }));
  await expect(page.getByRole('status')).toHaveText('Ajustes guardados.');
});

test('no deja quitar el último administrador', async ({ page }) => {
  await page.goto('/settings');
  await page.getByLabel('Rol de Persona de ejemplo 1').selectOption('editor');
  await page
    .getByRole('row', { name: /Persona de ejemplo 1/ })
    .getByRole('button', { name: 'Cambiar' })
    .click();
  await expect(page.getByRole('alert').filter({ hasText: 'Administración' })).toHaveText(
    'Tiene que quedar al menos una persona con Administración.',
  );
});

test('Ajustes > Amazon Afiliados: los dos interruptores, encender con aviso si no coinciden y Deshacer', async ({
  page,
}) => {
  await page.goto('/settings');
  const amazon = page.getByRole('region', { name: 'Amazon Afiliados' });
  await expect(amazon.getByText(/^Apagado: la base de datos no deja publicar/)).toBeVisible();
  await expect(amazon.getByText(/^Apagada: la web no muestra la frase/)).toBeVisible();
  await submit(page, amazon.getByRole('button', { name: 'Encender el ajuste de Amazon' }));
  await expect(page.getByRole('status')).toHaveText(
    'Ajuste de Amazon guardado. Recuerda cambiar también el de brand.ts.',
  );
  await expect(amazon.getByText(/^Encendido: se pueden publicar/)).toBeVisible();
  await expect(amazon.getByText(/^Los dos interruptores no coinciden/)).toBeVisible();

  // Con su entrada en Cambios y Deshacer.
  await page.goto('/changes');
  await submit(
    page,
    page
      .getByRole('main')
      .getByRole('listitem')
      .filter({ hasText: 'Ajustes' })
      .first()
      .getByRole('button', { name: 'Deshacer', exact: true }),
  );
  await page.goto('/settings');
  await expect(amazon.getByText(/^Apagado: la base de datos no deja publicar/)).toBeVisible();
  await expect(amazon.getByText(/^Los dos interruptores no coinciden/)).toHaveCount(0);
});
