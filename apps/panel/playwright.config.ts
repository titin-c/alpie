// Recorridos de extremo a extremo del panel (Playwright + axe).
// - "dev-*": contra `next dev` (puerto 3001), el único modo con la entrada de ejemplo sin contraseña.
//   Los datos de ejemplo viven en memoria: las pruebas que cambian algo lo deshacen al acabar.
// - "production": contra el panel compilado (`next start`, puerto 3202) SIN Supabase: comprueba que
//   nadie entra. Antes: `pnpm --filter @repo/panel build`.
// Local: `pnpm --filter @repo/panel test:e2e`. Si ya tienes `pnpm dev:panel` abierto, lo reutiliza.
import { defineConfig, devices } from '@playwright/test';

// Puertos cambiables (E2E_PORT, E2E_PROD_PORT) para que varios agentes prueben a la vez sin pisarse.
const DEV = Number(process.env.E2E_PORT ?? 3001);
const PROD = Number(process.env.E2E_PROD_PORT ?? 3202);

export default defineConfig({
  testDir: './e2e',
  // Un solo proceso: las pruebas de dev comparten el estado en memoria del servidor.
  workers: 1,
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { locale: 'es-ES', timezoneId: 'Europe/Madrid', trace: 'retain-on-failure' },
  projects: [
    {
      name: 'dev-desktop',
      testIgnore: /production\.spec/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 900 },
        baseURL: `http://localhost:${DEV}`,
      },
    },
    {
      name: 'dev-mobile',
      testMatch: /a11y\.spec/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 375, height: 812 },
        baseURL: `http://localhost:${DEV}`,
      },
    },
    {
      name: 'production',
      testMatch: /production\.spec/,
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${PROD}` },
    },
  ],
  webServer: [
    {
      command: `pnpm exec next dev --port ${DEV}`,
      url: `http://localhost:${DEV}/login`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      // Sin Supabase: la entrada de ejemplo solo existe así.
      env: {
        NEXT_PUBLIC_SUPABASE_URL: '',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: '',
        CATALOG_DATABASE_URL: '',
      },
    },
    {
      command: `pnpm exec next start --port ${PROD}`,
      url: `http://localhost:${PROD}/login`,
      reuseExistingServer: false,
      timeout: 60_000,
      env: {
        NEXT_PUBLIC_SUPABASE_URL: '',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: '',
        CATALOG_DATABASE_URL: '',
      },
    },
  ],
});
