// Textos legales sin terminar (usuario, 12-12-2026: "para no olvidarlo, como el aviso de Amazon").
// Tras `next build`, busca en el HTML ya generado de la web:
// - huecos de dato pendiente ("[Titular]", "[NIF]", "[Fecha]"…; atributo data-legal-pending): se
//   rellenan en packages/brand/src/brand.ts (holder, legalUpdatedAt) y en
//   apps/web/src/lib/legal/cookie-list.ts (duraciones);
// - párrafos "Relleno" (atributo data-legal-placeholder): el texto legal sin redactar de
//   apps/web/src/lib/legal/documents.ts y messages (Legal.*), que sustituye la revisión legal.
// En la compilación de PRODUCCIÓN (VERCEL_ENV=production) falla; en la CI y en las vistas previas
// solo avisa. Corre después de `next build` de la web (script "build" de apps/web/package.json).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

// Relativo a este script: funciona desde la raíz (CI) y desde apps/web (compilación de Vercel).
const appDir = fileURLToPath(new URL('../apps/web/.next/server/app/', import.meta.url));
const isProduction = process.env.VERCEL_ENV === 'production';
// Páginas legales que tienen que existir ya compiladas (si no, no se puede comprobar nada).
const REQUIRED = ['es/legal-notice.html', 'es/privacy.html', 'es/cookies.html'];

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

let files;
try {
  files = htmlFiles(appDir);
} catch {
  console.error(
    'check-legal: no encuentro apps/web/.next/server/app; ejecútalo después de next build.',
  );
  process.exit(1);
}
const found = new Set(files.map((f) => relative(appDir, f)));
const missing = REQUIRED.filter((r) => !found.has(r));
const problems = [];
for (const file of files) {
  const html = readFileSync(file, 'utf8');
  // Se cuenta el atributo (13-security A-3): si el marcado cambia y la etiqueta ya no va justo detrás,
  // el hueco se sigue detectando; la etiqueta solo sirve para el mensaje.
  const pendingCount = (html.match(/data-legal-pending=/g) ?? []).length;
  const pending = [...html.matchAll(/data-legal-pending="[^"]*"[^>]*>\[([^\]]+)\]/g)].map(
    (m) => m[1],
  );
  const placeholders = (html.match(/data-legal-placeholder=/g) ?? []).length;
  if (pendingCount || placeholders) {
    const parts = [];
    if (pendingCount)
      parts.push(
        pending.length
          ? `huecos ${[...new Set(pending)].map((p) => `[${p}]`).join(', ')}`
          : `${pendingCount} hueco(s) de dato pendiente`,
      );
    if (placeholders) parts.push(`${placeholders} texto(s) "Relleno"`);
    problems.push(`  /${relative(appDir, file).replace(/\.html$/, '')}: ${parts.join(' y ')}`);
  }
}

// El panel de cookies va en todas las páginas: se listan las legales y unas pocas más.
const MAX_LISTED = 8;
if (problems.length > MAX_LISTED) {
  const rest = problems.length - MAX_LISTED;
  problems.sort(
    (a, b) => Number(/legal|privacy|cookies/.test(b)) - Number(/legal|privacy|cookies/.test(a)),
  );
  problems.splice(MAX_LISTED, rest, `  … y ${rest} páginas más (el panel de cookies va en todas)`);
}
if (missing.length) problems.push(`  No se generaron: ${missing.join(', ')}`);
if (problems.length === 0) {
  console.log(`check-legal: ${files.length} páginas sin huecos legales ni texto "Relleno". OK.`);
  process.exit(0);
}
const message =
  'check-legal: Quedan textos legales sin terminar:\n' +
  problems.join('\n') +
  '\nRellena los datos del titular y la fecha en packages/brand/src/brand.ts, las duraciones en ' +
  'apps/web/src/lib/legal/cookie-list.ts y el texto aprobado en messages (Legal.*) y ' +
  'apps/web/src/lib/legal/documents.ts.';
if (isProduction) {
  console.error(`${message}\nLa compilación de producción no puede publicarse así.`);
  process.exit(1);
}
console.warn(`${message}\n(Aviso: fuera de producción no bloquea la compilación.)`);
