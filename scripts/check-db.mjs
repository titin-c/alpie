// Valida supabase/migrations + seed + tests en un Postgres de usar y tirar.
// - Con Supabase CLI y Docker: usar `supabase db reset` (más fiel); este script es la alternativa.
// - Sin ellos: DATABASE_URL de un Postgres local (superusuario). Crea la base `migrations_check`,
//   añade la imitación mínima de Supabase (scripts/db/supabase-stubs.sql), aplica todo y la borra.
// Uso: DATABASE_URL=postgres://usuario@localhost:5432/postgres node scripts/check-db.mjs
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const adminUrl = process.env.DATABASE_URL;
if (!adminUrl) {
  console.error('check-db: falta DATABASE_URL (Postgres local con permiso para crear bases).');
  process.exit(1);
}
const dbName = 'migrations_check';
const checkUrl = new URL(adminUrl);
checkUrl.pathname = `/${dbName}`;

const psql = (url, args) =>
  execFileSync('psql', [url, '-v', 'ON_ERROR_STOP=1', '-q', ...args], {
    stdio: ['ignore', 'pipe', 'pipe'],
  }).toString();

const files = [
  'scripts/db/supabase-stubs.sql',
  ...readdirSync('supabase/migrations')
    .filter((f) => f.endsWith('.sql'))
    .sort()
    .map((f) => join('supabase/migrations', f)),
  'supabase/seed.sql',
  ...readdirSync('supabase/tests')
    .filter((f) => f.endsWith('.sql'))
    .sort()
    .map((f) => join('supabase/tests', f)),
];

/**
 * Prueba del aviso de la frase de Amazon (scripts/check-amazon-disclosure.mjs) con esta base: con los
 * datos de ejemplo pasa; con una oferta real de Amazon publicada y la bandera apagada, falla.
 */
function checkAmazonGuard() {
  const run = () => {
    try {
      execFileSync('node', ['scripts/check-amazon-disclosure.mjs'], {
        env: { ...process.env, CATALOG_DATABASE_URL: checkUrl.href },
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      return 0;
    } catch (error) {
      return error.status ?? 1;
    }
  };
  const enrolled = /amazonAssociatesEnrolled:\s*true/.test(
    readFileSync('packages/brand/src/brand.ts', 'utf8'),
  );
  if (run() !== 0) {
    console.error('ERR aviso de Amazon: falla con los datos de ejemplo.');
    return false;
  }
  psql(checkUrl.href, [
    '-c',
    // La base ya no deja publicar ofertas reales de Amazon sin el alta (13-security A-2): se simula el
    // olvido de cambiar solo uno de los dos interruptores (el de la base sí, el de brand.ts no).
    `update public.settings set value = 'true' where key = 'amazon.associates_enrolled';
     insert into public.stores (id, name, network, is_example)
       values ('00000000-0000-4000-c000-0000000000ff', 'Amazon', 'amazon', false);
     insert into public.offers (product_id, store_id, store_ref, affiliate_url, is_example)
       values ('00000000-0000-4000-b000-00000000000a', '00000000-0000-4000-c000-0000000000ff',
               'prueba', 'https://amazon.example/prueba', false);`,
  ]);
  const withReal = run();
  if (enrolled ? withReal !== 0 : withReal === 0) {
    console.error(
      'ERR aviso de Amazon: no salta con una oferta real de Amazon y la bandera apagada.',
    );
    return false;
  }
  console.log('OK  aviso de la frase de Amazon (pasa con ejemplo; salta con una oferta real)');
  return true;
}

/**
 * Base nueva con las migraciones y el seed (y, si se pide, los tests SQL). `withSeed: false`: solo las
 * migraciones, como la base de Supabase el primer día (carga inicial del contenido).
 */
function applyAll(withTests, { withSeed = true } = {}) {
  psql(adminUrl, ['-c', `drop database if exists ${dbName}`, '-c', `create database ${dbName}`]);
  for (const file of files.filter(
    (f) =>
      (withTests || !f.startsWith('supabase/tests/')) && (withSeed || f !== 'supabase/seed.sql'),
  )) {
    try {
      const out = execFileSync('psql', [checkUrl.href, '-v', 'ON_ERROR_STOP=1', '-q', '-f', file], {
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      if (withTests)
        console.log(`OK  ${file}${out.toString().trim() ? `\n${out.toString().trim()}` : ''}`);
    } catch (error) {
      console.error(`ERR ${file}\n${error.stderr?.toString() ?? error}`);
      return false;
    }
  }
  return true;
}

/**
 * Carga de productos por hoja (packages/importer) contra una base recién creada: la prueba cambia
 * ajustes y tiendas, así que no comparte base con las demás.
 */
function checkProductSheet() {
  if (!applyAll(false)) return false;
  try {
    const out = execFileSync(
      'packages/importer/node_modules/.bin/tsx',
      ['packages/importer/src/sheet/load-sheet.db-check.ts'],
      {
        env: { ...process.env, CATALOG_DATABASE_URL: checkUrl.href },
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );
    console.log(out.toString().trim());
    return true;
  } catch (error) {
    console.error(`ERR carga de productos por hoja\n${error.stdout ?? ''}${error.stderr ?? error}`);
    return false;
  }
}

/**
 * Comprobaciones en TypeScript contra una base recién creada (cada una cambia datos a su manera):
 * la fuente Supabase de la web (con PostgREST, si está: POSTGREST_BIN) y la del panel.
 */
function checkScript(label, script, extraEnv = {}, applyOptions = {}) {
  if (!applyAll(false, applyOptions)) return false;
  try {
    const out = execFileSync('packages/importer/node_modules/.bin/tsx', [script], {
      env: { ...process.env, CATALOG_DATABASE_URL: checkUrl.href, ...extraEnv },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    console.log(out.toString().trim());
    return true;
  } catch (error) {
    console.error(`ERR ${label}\n${error.stdout ?? ''}${error.stderr ?? error}`);
    return false;
  }
}

function checkWebSource() {
  if (!process.env.POSTGREST_BIN) {
    console.log(
      '--  fuente Supabase de la web: sin PostgREST (POSTGREST_BIN), no se comprueba aquí',
    );
    return true;
  }
  return checkScript(
    'fuente Supabase de la web',
    'packages/db/src/queries/supabase/catalog.db-check.ts',
  );
}

/** Carga inicial del contenido (`pnpm db:seed-content`) en una base sin seed, leída con PostgREST. */
function checkContentSeed() {
  if (!process.env.POSTGREST_BIN) {
    console.log(
      '--  carga inicial del contenido: sin PostgREST (POSTGREST_BIN), no se comprueba aquí',
    );
    return true;
  }
  return checkScript(
    'carga inicial del contenido',
    'packages/db/src/seed/content-seed.db-check.ts',
    {},
    { withSeed: false },
  );
}

/** Fuente del panel (conexión directa); `server-only` necesita la condición react-server. */
function checkPanelSource() {
  return checkScript(
    'fuente del panel',
    'apps/panel/src/lib/data/supabase-panel-source.db-check.ts',
    {
      NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ''} --conditions=react-server`.trim(),
    },
  );
}

let ok;
try {
  ok =
    applyAll(true) &&
    checkAmazonGuard() &&
    checkProductSheet() &&
    checkWebSource() &&
    checkContentSeed() &&
    checkPanelSource();
} finally {
  psql(adminUrl, ['-c', `drop database if exists ${dbName}`]);
}
process.exit(ok ? 0 : 1);
