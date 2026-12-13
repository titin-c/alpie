// El panel COMPILADO (NODE_ENV=production) sin Supabase: nadie entra, ni con la cookie del perfil de
// ejemplo (decisión del usuario, 13-12-2026: la entrada de ejemplo es solo para desarrollo).
import { expect, test } from '@playwright/test';

test('sin configuración real, /login dice que nadie puede entrar y no ofrece perfiles', async ({
  page,
}) => {
  await page.goto('/login');
  await expect(page.getByText('El acceso no está configurado: nadie puede entrar.')).toBeVisible();
  await expect(page.getByRole('button', { name: /Entrar como/ })).toHaveCount(0);
});

test('con la cookie del perfil de ejemplo puesta a mano, tampoco entra', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([
    { name: 'panel-example-profile', value: 'ejemplo-admin', url: baseURL! },
  ]);
  for (const path of ['/', '/review', '/settings', '/changes']) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login$/);
  }
});

test('todas las respuestas llevan noindex', async ({ request }) => {
  const response = await request.get('/login');
  expect(response.headers()['x-robots-tag']).toBe('noindex, nofollow');
});

test('cabeceras de seguridad y rutas con punto protegidas (13-security A-1 y M-4)', async ({
  request,
  page,
}) => {
  const h = (await request.get('/login')).headers();
  expect(h['x-frame-options']).toBe('DENY');
  expect(h['x-content-type-options']).toBe('nosniff');
  expect(h['content-security-policy-report-only']).not.toContain('google');
  for (const path of ['/productos/adidas-x-18.3', '/api/export.csv']) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login$/);
  }
});
