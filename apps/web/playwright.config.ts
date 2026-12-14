// Recorridos de extremo a extremo (paso 12) contra la web compilada con los datos de ejemplo.
// Antes: `pnpm build`. Local: `pnpm test:e2e` (arranca `next start` en el puerto 3100, y en el 3101
// la misma compilación sin precios).
// En CI se instala Chromium con `playwright install --with-deps chromium`.
import { defineConfig, devices } from '@playwright/test';
import { NO_PRICES_PORT, PORT } from './e2e/helpers/servers';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'es-ES',
    timezoneId: 'Europe/Madrid',
    trace: 'retain-on-failure',
    // Ronda 7: con la elección de cookies ya hecha, el banner (fijo abajo) no tapa lo que se prueba.
    // Las pruebas del banner (ronda7.spec.ts) abren un contexto sin esta cookie.
    storageState: {
      cookies: [
        {
          name: 'consent',
          value: 'denied',
          domain: 'localhost',
          path: '/',
          expires: -1,
          httpOnly: false,
          secure: false,
          sameSite: 'Lax',
        },
      ],
      origins: [],
    },
  },
  projects: [
    {
      name: 'mobile',
      use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 } },
    },
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } },
    },
  ],
  webServer: [
    {
      command: `pnpm exec next start --port ${PORT}`,
      url: `http://localhost:${PORT}/`,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
    {
      command: `pnpm exec next start --port ${NO_PRICES_PORT}`,
      url: `http://localhost:${NO_PRICES_PORT}/`,
      env: { EXAMPLE_DATA_PRICES: 'none' },
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
});
