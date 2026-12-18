// Pruebas unitarias y de componentes (paso 12). Un proyecto por zona del monorepo; las pruebas van
// junto al archivo que prueban (ARCHITECTURE.md §3 y §5.4). Las de extremo a extremo (Playwright)
// están en apps/web/e2e y las de base de datos en supabase/tests (pnpm db:check).
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'packages',
          environment: 'node',
          include: ['packages/{brand,core,db,importer}/src/**/*.test.ts'],
        },
      },
      {
        test: {
          name: 'ui',
          environment: 'jsdom',
          include: ['packages/ui/src/**/*.test.{ts,tsx}'],
          setupFiles: [here('./packages/ui/src/test/setup.ts')],
        },
      },
      {
        resolve: { alias: { '@': here('./apps/web/src') } },
        test: {
          name: 'web',
          environment: 'jsdom',
          include: ['apps/web/src/**/*.test.{ts,tsx}'],
          setupFiles: [here('./apps/web/src/test/setup.ts')],
          // next-intl importa 'next/navigation' sin extensión: que lo resuelva Vite, no Node.
          server: { deps: { inline: ['next-intl'] } },
        },
      },
      {
        resolve: {
          alias: {
            '@': here('./apps/panel/src'),
            'server-only': here('./apps/panel/src/test/server-only.ts'),
          },
        },
        test: {
          name: 'panel',
          environment: 'node',
          include: ['apps/panel/src/**/*.test.{ts,tsx}'],
        },
      },
    ],
    coverage: {
      provider: 'v8',
      include: [
        'packages/{brand,core,db,importer,ui}/src/**/*.{ts,tsx}',
        'apps/{web,panel}/src/**/*.{ts,tsx}',
      ],
      exclude: [
        '**/*.test.{ts,tsx}',
        '**/test/**',
        '**/*.d.ts',
        'packages/db/src/database.types.ts',
      ],
      reporter: ['text-summary', 'json-summary', 'html'],
    },
  },
});
