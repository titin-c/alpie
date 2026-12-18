// Ronda 7 (12-12-2026): buscador, textos legales, cookies, 404 y aviso del asistente.
import { expect, test, type Browser } from '@playwright/test';
import { BASE_URL } from './helpers/servers';

const BASE = BASE_URL;

/** Contexto sin la cookie `consent` de playwright.config.ts: como un visitante nuevo. */
async function freshPage(browser: Browser, viewport = { width: 1280, height: 900 }) {
  const context = await browser.newContext({
    storageState: { cookies: [], origins: [] },
    viewport,
    locale: 'es-ES',
  });
  return { context, page: await context.newPage() };
}

test.describe('cookies', () => {
  test('banner al llegar: Rechazar y Aceptar iguales, Configurar enlace; Aceptar guarda y lo quita', async ({
    browser,
  }) => {
    const { context, page } = await freshPage(browser);
    await page.goto(`${BASE}/`);
    const banner = page.getByRole('region', { name: 'Cookies' });
    await expect(banner).toBeVisible();
    const reject = banner.getByRole('button', { name: 'Rechazar', exact: true });
    const accept = banner.getByRole('button', { name: 'Aceptar', exact: true });
    expect(await reject.getAttribute('class')).toBe(await accept.getAttribute('class'));
    await expect(banner.getByRole('button', { name: 'Configurar' })).toHaveAttribute(
      'data-cookie-settings',
      '',
    );
    await accept.click();
    await expect(banner).toBeHidden();
    const cookies = await context.cookies();
    expect(cookies.find((c) => c.name === 'consent')?.value).toBe('granted');
    // Sin ID de GA4 en la compilación de prueba: no se carga nada de Google.
    expect(
      await page.locator('script[src*="googletagmanager"]').count(),
      'sin ID, nada de Google',
    ).toBe(0);
    await page.reload();
    await expect(banner).toBeHidden();
    await context.close();
  });

  test('panel desde el pie: Analítica sin marcar, Escape cierra y devuelve el foco', async ({
    page,
  }) => {
    await page.goto('/');
    const opener = page.locator('footer').getByRole('button', { name: 'Configurar cookies' });
    await opener.click();
    const panel = page.getByRole('dialog', { name: 'Configurar cookies' });
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('checkbox', { name: /Analítica/ })).not.toBeChecked();
    await panel.getByRole('checkbox', { name: /Analítica/ }).check();
    await panel.getByRole('button', { name: 'Guardar mi elección' }).click();
    await expect(panel).toBeHidden();
    expect((await page.context().cookies()).find((c) => c.name === 'consent')?.value).toBe(
      'granted',
    );
    await opener.click();
    await expect(panel.getByRole('checkbox', { name: /Analítica/ })).toBeChecked();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(opener).toBeFocused();
  });
});

test.describe('textos legales', () => {
  for (const [path, title] of [
    ['/aviso-legal/', 'Aviso legal'],
    ['/privacidad/', 'Política de privacidad'],
    ['/cookies/', 'Política de cookies'],
  ] as const) {
    test(`${path}: H1, noindex, huecos marcados y "Relleno"`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(new RegExp(title, 'i'));
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      expect(await page.locator('[data-legal-pending]').count()).toBeGreaterThan(0);
      expect(await page.locator('main [data-legal-placeholder]').count()).toBeGreaterThan(0);
    });
  }

  test('aviso legal: los créditos de las fotos son la última sección y salen del índice', async ({
    page,
  }) => {
    await page.goto('/aviso-legal/');
    const credits = page.getByRole('heading', { name: /Créditos de las fotografías/i });
    await expect(credits).toHaveCount(1);
    const lastSection = page.locator('main article section').last();
    await expect(
      lastSection.getByRole('heading', { name: /Créditos de las fotografías/i }),
    ).toHaveCount(1);
    expect(await lastSection.getByRole('row').count()).toBeGreaterThan(1);
    // En móvil el índice va plegado: se comprueba el enlace aunque no se vea.
    const toc = page.locator('a[href^="#"]').filter({ hasText: /Créditos de las fotografías/i });
    expect(await toc.count()).toBeGreaterThan(0);
  });
});

test.describe('buscador', () => {
  test('sugerencias con teclado: flechas, Escape y Enter en una opción', async ({
    page,
  }, testInfo) => {
    await page.goto('/guias/');
    if (testInfo.project.name === 'mobile') {
      await page
        .getByRole('button', { name: /Buscar/ })
        .first()
        .click();
    }
    const box = page.getByRole('combobox').first();
    await box.focus();
    await box.fill('bota');
    const options = page.getByRole('option');
    await expect(options.first()).toBeVisible();
    await expect(box).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('ArrowDown');
    const first = await box.getAttribute('aria-activedescendant');
    expect(first).toBeTruthy();
    await expect(page.locator(`#${first}`)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowUp');
    expect(await box.getAttribute('aria-activedescendant')).not.toBe(first);
    if (testInfo.project.name === 'desktop') {
      // Desplegable: Escape cierra solo la lista. En móvil (pantalla completa) cierra el buscador.
      await page.keyboard.press('Escape');
      await expect(box).toHaveAttribute('aria-expanded', 'false');
      await expect(box).toHaveValue('bota');
    }
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/botas-de-futbol\/$/);
  });

  test('Enter sin opción activa abre /buscar/ con resultados y página destacada', async ({
    page,
  }, testInfo) => {
    await page.goto('/guias/');
    if (testInfo.project.name === 'mobile') {
      await page
        .getByRole('button', { name: /Buscar/ })
        .first()
        .click();
    }
    const box = page.getByRole('combobox').first();
    await box.fill('regalo 12 años');
    await box.press('Enter');
    await expect(page).toHaveURL(/\/buscar\/\?q=regalo/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Resultados de/i);
    await expect(page.getByRole('link', { name: 'Ver la página' })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('sinónimo, corrección y sin resultados', async ({ page }) => {
    await page.goto('/buscar/?q=canilleras');
    await expect(page.getByText('También buscamos «espinilleras», que es lo mismo.')).toBeVisible();
    await page.goto('/buscar/?q=espinileras');
    await expect(page.getByText('Mostramos resultados de «espinilleras».')).toBeVisible();
    await page.getByRole('link', { name: 'Buscar solo «espinileras»' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/No encontramos/i);
    await page.goto('/buscar/?q=camiseta%20retro');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/No encontramos/i);
    await expect(page.getByRole('heading', { name: 'Búsquedas populares' })).toBeVisible();
  });
});

test('404: buscador, los tres accesos de la portada e Inicio', async ({ page }) => {
  const response = await page.goto('/no-existe/');
  expect(response?.status()).toBe(404);
  const main = page.locator('main');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText(/No encontramos esta página/i);
  await expect(main.getByRole('combobox').or(main.getByRole('searchbox'))).toHaveCount(1);
  for (const name of [/Para mi hijo o hija/, /Para regalar/, /Para mí/]) {
    await expect(main.getByRole('link', { name })).toBeVisible();
  }
  await expect(main.getByRole('link', { name: 'Inicio' })).toBeVisible();
});

test('asistente: "Empezar de nuevo" avisa antes de borrar las respuestas', async ({ page }) => {
  await page.goto('/encuentra-tu-bota/');
  const main = page.locator('main');
  await main.getByRole('button', { name: /Un chico o un hombre/ }).click();
  await expect(
    page.getByRole('heading', { name: '¿En qué tipo de campo juega casi siempre?' }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: '¿Seguir donde lo dejaste?' })).toBeVisible();
  const restart = main.getByRole('button', { name: 'Empezar de nuevo' });
  await restart.click();
  const dialog = page.getByRole('alertdialog', { name: '¿Empezar de nuevo?' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Cancelar' })).toBeFocused();
  await dialog.getByRole('button', { name: 'Cancelar' }).click();
  await expect(dialog).toBeHidden();
  await expect(restart).toBeFocused();
  await restart.click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Sí, empezar' }).click();
  await expect(
    page.getByRole('heading', { name: '¿Quién va a jugar con las botas?' }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: '¿Seguir donde lo dejaste?' })).toHaveCount(0);
});
