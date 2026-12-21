// Ronda 14 (usuario, 21-12-2026): accesos al asistente "Encuentra tu bota" (portada, entradas, guía de
// primeras botas y menú de Botas), iconos de los accesos de la portada (18-qa M4 B) y H1 propio del
// resultado del asistente (18-qa M3 A).
import { expect, test, type Page } from '@playwright/test';
import { axe, summary } from './helpers/axe';

/** Bloque negro hacia el asistente: título, botón y destino. */
async function expectFinder(
  page: Page,
  { title, cta, track, example }: { title: string; cta: string; track: string; example: boolean },
) {
  const block = page.getByRole('region', { name: title });
  await expect(block).toBeVisible();
  const link = block.getByRole('link', { name: cta });
  await expect(link).toHaveAttribute('href', '/encuentra-tu-bota/');
  await expect(link).toHaveAttribute('data-track-id', track);
  await expect(block.locator('[data-example]')).toHaveCount(example ? 1 : 0);
}

test.describe('accesos al asistente', () => {
  test('portada: bloque negro tras "Por tipo de producto", pegado a "Ideas por edad"', async ({
    page,
  }) => {
    await page.goto('/');
    await expectFinder(page, {
      title: '¿No sabes qué botas elegir?',
      cta: 'Encuentra tu bota',
      track: 'home-finder-cta:boot-finder',
      // Texto aprobado por el usuario (21-12-2026).
      example: false,
    });
    const finder = page.getByRole('region', { name: '¿No sabes qué botas elegir?' });
    const finderBox = (await finder.boundingBox())!;
    // El bloque siguiente es "Ideas por edad", también oscuro.
    const next = finder.locator('xpath=following-sibling::*[1]');
    await expect(next).toHaveAttribute('data-dark-section');
    await expect(next.getByRole('heading', { name: /Ideas por edad/ })).toBeVisible();
    const ideasBox = (await next.boundingBox())!;
    // Dos oscuros seguidos, sin aire blanco entre ellos (CLAUDE.md, composición).
    expect(Math.abs(ideasBox.y - (finderBox.y + finderBox.height))).toBeLessThanOrEqual(1);
    // La portada no compite con otra página: la principal sigue siendo solo suya en el H1.
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Tiendas de fútbol online, comparadas con criterio',
    );
  });

  test('"Para mi hijo o hija" habla a la familia; "Para mí", al jugador', async ({ page }) => {
    await page.goto('/para-ninos-y-ninas/');
    await expectFinder(page, {
      title: '¿No sabes cuál elegir?',
      cta: 'Encuentra su bota',
      track: 'listing-finder-cta:boot-finder',
      example: false,
    });
    await page.goto('/para-mi/');
    await expectFinder(page, {
      title: '¿No sabes cuál elegir?',
      cta: 'Encuentra tu bota',
      track: 'listing-finder-cta:boot-finder',
      example: false,
    });
    // "Para regalar" no lleva el asistente (no se pidió).
    await page.goto('/para-regalar/');
    await expect(page.locator('[data-track-id="listing-finder-cta:boot-finder"]')).toHaveCount(0);
  });

  test('guía de primeras botas', async ({ page }) => {
    await page.goto('/guias/primeras-botas-de-futbol/');
    await expectFinder(page, {
      title: '¿No sabes cuál elegir?',
      cta: 'Encuentra su bota',
      track: 'guide-finder-cta:boot-finder',
      example: false,
    });
  });

  test('menú de Botas (megamenú y menú del móvil): "Encuentra tu bota" en Guías', async ({
    page,
    viewport,
  }) => {
    await page.goto('/botas-de-futbol/');
    if ((viewport?.width ?? 0) >= 1000) {
      const nav = page.getByRole('navigation', { name: 'Principal' });
      await nav.getByRole('button', { name: 'Botas' }).click();
      const panel = page.locator(
        `#${await nav.getByRole('button', { name: 'Botas' }).getAttribute('aria-controls')}`,
      );
      await expect(panel.getByRole('link', { name: 'Encuentra tu bota' })).toHaveAttribute(
        'href',
        '/encuentra-tu-bota/',
      );
    } else {
      await page.getByRole('button', { name: 'Menú' }).click();
      const dialog = page.getByRole('dialog');
      await dialog.getByRole('button', { name: 'Botas' }).click();
      await expect(dialog.getByRole('link', { name: 'Encuentra tu bota' })).toHaveAttribute(
        'href',
        '/encuentra-tu-bota/',
      );
    }
  });

  test('axe sin fallos en las páginas con el bloque nuevo', async ({ page }) => {
    for (const path of [
      '/',
      '/para-mi/',
      '/para-ninos-y-ninas/',
      '/guias/primeras-botas-de-futbol/',
    ]) {
      await page.goto(path);
      expect(summary(await axe(page)), path).toEqual([]);
    }
  });
});

test('accesos de la portada con icono decorativo (18-qa M4 B)', async ({ page }) => {
  await page.goto('/');
  for (const name of ['Para mi hijo o hija', 'Para regalar', 'Para mí']) {
    const link = page.getByRole('link', { name: new RegExp(`^${name}`) }).first();
    const icons = link.locator('svg');
    await expect(icons).toHaveCount(2);
    for (const svg of await icons.all()) await expect(svg).toHaveAttribute('aria-hidden', 'true');
  }
});

test('resultado del asistente: H1 propio, title igual y noindex (18-qa M3 A)', async ({ page }) => {
  await page.goto('/encuentra-tu-bota/resultado/?quien=nino&campo=ag&gasto=30&cordones=no');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tus botas recomendadas');
  await expect(page).toHaveTitle(/^Tus botas recomendadas \| .+/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  // El asistente conserva el suyo.
  await page.goto('/encuentra-tu-bota/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('¿Qué botas necesitas?');
});
