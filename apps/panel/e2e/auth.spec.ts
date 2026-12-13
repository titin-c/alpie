import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

test('sin sesión, cualquier pantalla lleva a /login', async ({ page }) => {
  for (const path of ['/', '/review', '/settings', '/review/cola-precio-anomalo']) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login$/);
  }
});

test('en desarrollo se entra con un perfil de ejemplo, sin contraseña, y se sale', async ({
  page,
}) => {
  await page.goto('/login');
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
  await signIn(page, 'Persona de ejemplo 1');
  await expect(page.getByRole('heading', { level: 1, name: 'Hoy' })).toBeVisible();
  await expect(page.getByText('Persona de ejemplo 1 · Administración')).toBeVisible();
  await page.getByRole('button', { name: 'Salir' }).click();
  await expect(page).toHaveURL(/\/login\?salida=1$/);
  await expect(page.getByRole('status')).toHaveText('Has salido del panel.');
  await page.goto('/');
  await expect(page).toHaveURL(/\/login$/);
});

test('una cookie con un perfil que no existe no da sesión', async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: 'panel-example-profile', value: 'intruso', url: baseURL! }]);
  await page.goto('/');
  await expect(page).toHaveURL(/\/login$/);
});

test('Edición no ve el equipo ni cambia límites; sí puede pausar', async ({ page }) => {
  await signIn(page, 'Persona de ejemplo 2');
  await page.goto('/settings');
  await expect(page.getByRole('heading', { name: 'Equipo' })).toHaveCount(0);
  await expect(page.getByLabel('Límite diario de fichas publicadas solas')).toHaveCount(0);
  await expect(page.getByText('Con Edición solo puedes pausar y reanudar')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Pausar la publicación automática' }),
  ).toBeVisible();
});
