// Ronda 8 (13-12-2026): cabeceras de seguridad, /ir/ y GA4 (docs/pipeline/13-security.md).
import { expect, test } from '@playwright/test';
import { BASE_URL } from './helpers/servers';

const BASE = BASE_URL;
const OFFER = '/ir/0b6f9c0e-4c7a-4a59-9d3e-2f7f5f0b2a11/';

test.describe('cabeceras de seguridad (A-1)', () => {
  for (const path of ['/', '/producto/ejemplo-bota-multitacos-nino-modelo-a/', OFFER]) {
    test(`${path}: nosniff, sin marcos, referer de origen, permisos y CSP en modo informe`, async ({
      request,
    }) => {
      const response = await request.get(path, { maxRedirects: 0 });
      const h = response.headers();
      expect(h['x-content-type-options']).toBe('nosniff');
      expect(h['x-frame-options']).toBe('DENY');
      expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin');
      expect(h['permissions-policy']).toContain('camera=()');
      expect(h['content-security-policy-report-only']).toContain("object-src 'none'");
      // Ronda 11B: las dos directivas que el modo informe ignora, ya activas y solas.
      expect(h['content-security-policy']).toBe(
        "frame-ancestors 'none'; upgrade-insecure-requests",
      );
    });
  }
});

test.describe('/ir/ (M-2)', () => {
  test('una imagen incrustada en otra web no redirige', async ({ request }) => {
    const response = await request.get(OFFER, {
      maxRedirects: 0,
      headers: {
        'Sec-Fetch-Dest': 'image',
        'Sec-Fetch-Mode': 'no-cors',
        'Sec-Fetch-Site': 'cross-site',
      },
    });
    expect(response.status()).toBe(204);
    expect(response.headers()['location']).toBeUndefined();
  });
});

// B-1 (17-qa B1, ronda 9): las rutas con codificación rota daban 500 en texto plano de Next. El proxy
// las corta antes con un 404, también en la dirección de resultados del listado.
test.describe('codificación rota (B-1)', () => {
  for (const path of [
    '/producto/%E0%A4%A/',
    '/botas-de-futbol/%E0%A4%A/',
    '/guias/%E0%A4%A/',
    '/api/listing/es/%E0%A4%A/',
  ]) {
    test(`${path}: 404, no 500`, async ({ request }) => {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status()).toBe(404);
    });
  }
});

test('GA4: ninguna petición a Google sin consentimiento ni sin ID, ni al aceptar', async ({
  browser,
}) => {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const page = await context.newPage();
  const google: string[] = [];
  page.on('request', (r) => {
    if (/google(tagmanager|-analytics)|analytics\.google/.test(new URL(r.url()).hostname)) {
      google.push(r.url());
    }
  });
  await page.goto(`${BASE}/`);
  await page.mouse.move(10, 10);
  await page.keyboard.press('Tab');
  await page.goto(`${BASE}/botas-de-futbol/ninos/`);
  await page
    .getByRole('region', { name: 'Cookies' })
    .getByRole('button', { name: 'Aceptar', exact: true })
    .click();
  await page.goto(`${BASE}/producto/ejemplo-bota-multitacos-nino-modelo-a/`);
  await page.mouse.move(20, 20);
  await page.keyboard.press('Tab');
  await page.waitForLoadState('networkidle');
  expect(google, 'sin ID de GA4 en la compilación: nada de Google').toEqual([]);
  await context.close();
});
