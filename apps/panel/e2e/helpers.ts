import type { Page } from '@playwright/test';

/** Entra con un perfil de ejemplo desde /login (solo funciona con `next dev`). */
export async function signIn(page: Page, who: 'Persona de ejemplo 1' | 'Persona de ejemplo 2') {
  await page.goto('/login');
  await page.getByRole('button', { name: new RegExp(`^Entrar como ${who} `) }).click();
  await page.waitForURL('/');
}

/** Vuelve a los datos de ejemplo iniciales (botón de Ajustes, solo en desarrollo). */
export async function resetExampleData(page: Page) {
  await page.goto('/settings');
  await page.getByRole('button', { name: 'Volver a los datos de ejemplo iniciales' }).click();
  await page.getByRole('status').filter({ hasText: 'Datos de ejemplo reiniciados.' }).waitFor();
}
