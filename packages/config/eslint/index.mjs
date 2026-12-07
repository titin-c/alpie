// Reglas comunes de ESLint para apps y paquetes (ARCHITECTURE.md §2, packages/config/eslint).
// La regla de "solo tokens" tiene dos piezas (ARCHITECTURE.md §5.2 y §6.5):
// 1) eslint-plugin-better-tailwindcss: avisa de clases que no existen en nuestro tema (con los
//    valores de serie vaciados, `h-px` o `p-7` no generan nada y Tailwind no da error) y prohíbe
//    valores arbitrarios (`p-[13px]`, `bg-[#123456]`).
// 2) scripts/check-tokens.mjs: colores hex, `style={{…}}` y px sueltos en componentes.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import nextPlugin from '@next/eslint-plugin-next';
import betterTailwind from 'eslint-plugin-better-tailwindcss';
import globals from 'globals';

/** @param {{ tailwindEntry: string }} options */
export function createConfig({ tailwindEntry }) {
  return tseslint.config(
    {
      ignores: [
        '**/node_modules/**',
        '**/.next/**',
        '**/next-env.d.ts',
        'docs/**',
        '.claude/**',
        'packages/db/src/database.types.ts',
        // Informes generados por las pruebas (cobertura y Playwright).
        '**/coverage/**',
        '**/playwright-report/**',
        '**/test-results/**',
      ],
    },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    {
      languageOptions: { globals: { ...globals.browser, ...globals.node } },
      plugins: { 'react-hooks': reactHooks, '@next/next': nextPlugin },
      rules: {
        ...reactHooks.configs.recommended.rules,
        ...nextPlugin.configs.recommended.rules,
        ...nextPlugin.configs['core-web-vitals'].rules,
        '@next/next/no-html-link-for-pages': 'off',
        '@typescript-eslint/consistent-type-imports': 'error',
        'no-console': ['error', { allow: ['warn', 'error'] }],
      },
    },
    {
      files: ['apps/**/*.{ts,tsx}', 'packages/ui/**/*.{ts,tsx}'],
      plugins: { 'better-tailwindcss': betterTailwind },
      settings: {
        'better-tailwindcss': { entryPoint: tailwindEntry },
      },
      rules: {
        'better-tailwindcss/no-unknown-classes': 'error',
        'better-tailwindcss/no-restricted-classes': [
          'error',
          {
            restrict: [{ pattern: '\\[.*\\]', message: 'Sin valores arbitrarios: usa un token.' }],
          },
        ],
      },
    },
    {
      files: ['scripts/**/*.mjs'],
      rules: { 'no-console': 'off' },
    },
  );
}
