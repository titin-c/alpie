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

psql(adminUrl, ['-c', `drop database if exists ${dbName}`, '-c', `create database ${dbName}`]);
let failed = false;
try {
  for (const file of files) {
    try {
      const out = execFileSync('psql', [checkUrl.href, '-v', 'ON_ERROR_STOP=1', '-q', '-f', file], {
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      console.log(`OK  ${file}${out.toString().trim() ? `\n${out.toString().trim()}` : ''}`);
    } catch (error) {
      console.error(`ERR ${file}\n${error.stderr?.toString() ?? error}`);
      failed = true;
      break;
    }
  }
  if (!failed) failed = !checkAmazonGuard();
} finally {
  psql(adminUrl, ['-c', `drop database if exists ${dbName}`]);
}
process.exit(failed ? 1 : 0);
