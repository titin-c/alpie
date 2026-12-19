// Editor de páginas por bloques (ronda 12): abrir una guía desde Páginas, editar sus textos y bloques,
// vista previa, publicar con Deshacer, frase principal repetida y elegir productos. Datos de ejemplo
// en memoria: cada prueba empieza desde los iniciales.
import { expect, test, type Page } from '@playwright/test';
import { resetExampleData, signIn } from './helpers';

test.beforeEach(async ({ page }) => {
  await signIn(page, 'Persona de ejemplo 1');
  await resetExampleData(page);
});

const status = (page: Page, text: string | RegExp) =>
  page.getByRole('status').filter({ hasText: text });

test('se abre una guía desde Páginas, se edita, se previsualiza, se publica y se deshace', async ({
  page,
}) => {
  await page.goto('/pages');
  await page.getByRole('link', { name: /Qué talla de balón de fútbol necesitas/ }).click();
  await expect(page).toHaveURL(/\/pages\/pagina-talla-balon$/);
  await expect(page.getByText('En la web: revisión 1.')).toBeVisible();

  await page.getByLabel('Título de la página (H1)').fill('Talla de balón de fútbol por edad');
  await page
    .getByLabel('Respuesta corta')
    .fill('Talla 3 hasta 8 años, talla 4 hasta 12 y talla 5 después.');
  await page.getByRole('button', { name: 'Guardar borrador' }).first().click();
  await expect(status(page, 'Borrador guardado')).toBeVisible();
  await expect(page.getByText(/En curso: revisión 2 · Borrador/)).toBeVisible();
  await expect(page.getByLabel('Título de la página (H1)')).toHaveValue(
    'Talla de balón de fútbol por edad',
  );

  // Añadir una pregunta frecuente: guarda lo escrito y vuelve al bloque.
  const faq = page.locator('fieldset', { hasText: 'Preguntas frecuentes' });
  const before = await faq.getByLabel(/^Pregunta \d+$/).count();
  await faq.getByRole('button', { name: 'Añadir pregunta' }).click();
  await expect(faq.getByLabel(/^Pregunta \d+$/)).toHaveCount(before + 1);
  await faq.getByLabel(`Pregunta ${before + 1}`).fill('¿Qué talla usa un niño de 10 años?');
  await faq.getByLabel(`Respuesta ${before + 1}`).fill('La talla 4.');
  await page.getByRole('button', { name: 'Guardar borrador' }).first().click();
  await expect(status(page, 'Borrador guardado')).toBeVisible();

  // Vista previa: lo nuevo y las diferencias con lo publicado.
  await page.getByRole('link', { name: 'Vista previa antes de publicar' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Talla de balón de fútbol por edad',
  );
  await expect(page.getByText('¿Qué talla usa un niño de 10 años?').first()).toBeVisible();
  await expect(page.locator('ins').first()).toBeVisible();
  await page.getByRole('link', { name: 'Volver al editor' }).click();

  await page.getByRole('button', { name: 'Publicar' }).click();
  await expect(status(page, 'Publicado: Talla de balón de fútbol por edad')).toBeVisible();
  await expect(page.getByText('En la web: revisión 2.')).toBeVisible();
  // Al publicar deja de ser de ejemplo.
  await page.goto('/pages');
  const row = page.getByRole('row', { name: /Talla de balón de fútbol por edad/ });
  await expect(row).toBeVisible();
  await expect(row.getByText('Ejemplo')).toHaveCount(0);

  // Deshacer desde el registro devuelve la revisión 1.
  await page.goto('/changes');
  await page
    .getByRole('listitem')
    .filter({ hasText: 'Publicó Talla de balón de fútbol por edad' })
    .first()
    .getByRole('button', { name: 'Deshacer', exact: true })
    .click();
  await expect(status(page, 'Deshecho')).toBeVisible();
  await page.goto('/pages/pagina-talla-balon');
  await expect(page.getByText('En la web: revisión 1.')).toBeVisible();
});

test('una frase principal de otra página avisa con enlace y no deja publicar', async ({ page }) => {
  await page.goto('/pages/pagina-botas-50');
  await page.getByLabel('Frase principal').fill('Botas de fútbol baratas');
  await page.getByRole('button', { name: 'Publicar' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText(
    'la frase principal ya es de «Botas de fútbol baratas (y que aguantan)»',
  );
  await expect(page.getByLabel('Frase principal')).toHaveValue('Botas de fútbol baratas');
  await expect(
    page.getByRole('link', { name: /Botas de fútbol baratas \(y que aguantan\)/ }),
  ).toHaveAttribute('href', '/pages/pagina-botas-baratas');
  await expect(page.getByText('En la web: revisión 1.')).toBeVisible();
});

test('title largo: aviso con el recuento, que se acepta', async ({ page }) => {
  await page.goto('/pages/pagina-talla-balon');
  await page
    .getByLabel('Title (SEO)')
    .fill('Qué talla de balón de fútbol necesitas según la edad del jugador o la jugadora');
  await page.getByRole('button', { name: 'Guardar borrador' }).first().click();
  await expect(page.getByText(/Title largo: con la marca tiene \d+ caracteres/)).toBeVisible();
});

test('se buscan, añaden y ordenan productos en una lista', async ({ page }) => {
  await page.goto('/pages/pagina-talla-balon');
  const list = page.locator('fieldset', { hasText: 'Productos recomendados' });
  await expect(list).toBeVisible();
  await list.getByLabel('Buscar productos para añadir').fill('bota');
  await list.getByRole('button', { name: 'Buscar', exact: true }).click();
  const results = page.locator('fieldset', { hasText: 'Productos recomendados' });
  await expect(results.getByRole('heading', { name: /resultados? para «bota»/ })).toBeVisible();
  const add = results.getByRole('button', { name: /^Añadir / }).first();
  const name = ((await add.textContent()) ?? '').replace(/^Añadir\s*/, '').trim();
  await add.click();
  await expect(status(page, 'Borrador guardado')).toBeVisible();
  await expect(
    page
      .locator('fieldset', { hasText: 'Productos recomendados' })
      .getByText(/productos? elegidos?/),
  ).toContainText('2');
  await page
    .locator('fieldset', { hasText: 'Productos recomendados' })
    .getByRole('button', { name: `Subir ${name}` })
    .click();
  await expect(
    page.locator('fieldset', { hasText: 'Productos recomendados' }).locator('li').first(),
  ).toContainText(name);
});

test('un cambio enviado a revisión aparece en la cola, con enlace al editor', async ({ page }) => {
  await page.goto('/pages/pagina-botas-ninos');
  await page
    .getByLabel('Description (SEO)')
    .fill(
      'Cómo elegir botas de fútbol para niños y niñas: superficie, talla y ajuste, con modelos para cada edad y presupuesto de la familia.',
    );
  await page.getByRole('button', { name: 'Enviar a revisión' }).click();
  await expect(status(page, 'Enviado a revisión')).toBeVisible();
  await page.getByRole('link', { name: 'Ver en la cola de revisión' }).click();
  await expect(page).toHaveURL(/\/review\//);
  await expect(page.getByRole('link', { name: /Abrir en el editor/ })).toBeVisible();
});
