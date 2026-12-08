// Comprueba, tras `pnpm build`, que las páginas públicas que deben salir de la caché se generaron
// como estáticas (ARCHITECTURE.md §4.9): si una lectura de cookies o cabeceras las vuelve dinámicas,
// desaparecen del prerender-manifest y este script falla.
import { readFileSync } from 'node:fs';

const manifest = JSON.parse(readFileSync('apps/web/.next/prerender-manifest.json', 'utf8'));
const routes = new Set(Object.keys(manifest.routes));
const dynamic = new Set(Object.keys(manifest.dynamicRoutes ?? {}));
const expected = [
  '/es',
  '/es/botas-de-futbol',
  '/es/botas-de-futbol/ninos',
  // Paginación rastreable (03 §7.2): la página 2 del hub también es estática.
  '/es/botas-de-futbol/pagina/2',
];
const expectedDynamic = ['/[locale]/product/[slug]'];

const missing = expected.filter((r) => !routes.has(r));
const missingDynamic = expectedDynamic.filter((r) => !dynamic.has(r));
if (missing.length || missingDynamic.length) {
  console.error(
    'check-static: no se generaron como estáticas:',
    [...missing, ...missingDynamic].join(', '),
  );
  console.error('Estáticas encontradas:', [...routes].join(', '));
  process.exit(1);
}
console.log(
  `check-static: ${expected.length} rutas estáticas y ${expectedDynamic.length} con ISR bajo demanda, OK.`,
);
