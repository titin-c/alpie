// Valida supabase/migrations + seed + tests en un Postgres de usar y tirar.
// - Con Supabase CLI y Docker: usar `supabase db reset` (más fiel); este script es la alternativa.
// - Sin ellos: DATABASE_URL de un Postgres local (superusuario). Crea la base `migrations_check`,
//   añade la imitación mínima de Supabase (scripts/db/supabase-stubs.sql), aplica todo y la borra.
// Uso: DATABASE_URL=postgres://usuario:clave@localhost:5432/postgres node scripts/check-db.mjs
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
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
} finally {
  psql(adminUrl, ['-c', `drop database if exists ${dbName}`]);
}
process.exit(failed ? 1 : 0);
