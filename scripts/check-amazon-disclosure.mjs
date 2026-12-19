// Aviso de la frase de Amazon (usuario, 12-12-2026, PENDIENTES §18.5: "yo no me acordaré"). Falla si
// el catálogo tiene ofertas REALES de Amazon publicadas (no de ejemplo) y la bandera
// `amazonAssociatesEnrolled` de packages/brand/src/brand.ts sigue en `false`: estaríamos en Amazon
// Afiliados sin la frase que exige su acuerdo operativo. Los datos de ejemplo no cuentan.
// Dónde mira (la primera que esté configurada):
// - CATALOG_DATABASE_URL: Postgres del catálogo (psql). Lo usa check-db.mjs para probar el aviso.
// - NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY: la API pública de Supabase (solo ve
//   productos publicados, por los permisos por fila).
// - Ninguna: solo hay datos de ejemplo (paso 11) y no hay nada que comprobar.
// Corre antes de `next build` de la web (también en Vercel) y en la CI con `pnpm check:amazon`.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const BRAND_FILE = 'packages/brand/src/brand.ts';
// Relativo a este script: funciona desde la raíz (CI) y desde apps/web (compilación de Vercel).
const brandPath = new URL(`../${BRAND_FILE}`, import.meta.url);
// La propiedad, al principio de su línea (13-security B-8): un comentario que la mencione no cuenta, y
// si aparece más de una vez el aviso falla en vez de adivinar cuál vale.
const matches = [
  ...readFileSync(brandPath, 'utf8').matchAll(/^\s*amazonAssociatesEnrolled:\s*(true|false)\b/gm),
];
if (matches.length !== 1) {
  console.error(
    `check-amazon: espero exactamente una línea "amazonAssociatesEnrolled: true|false" en ${BRAND_FILE} ` +
      `(encontradas: ${matches.length}).`,
  );
  process.exit(1);
}
const flag = matches[0][1];
if (flag === 'true') {
  console.log('check-amazon: alta en Amazon Afiliados activada; la frase se muestra. OK.');
  process.exit(0);
}

const SQL = `select count(*) from public.offers o
  join public.stores s on s.id = o.store_id
  join public.products p on p.id = o.product_id
  where s.network = 'amazon' and not o.is_example and not s.is_example
    and p.status in ('published', 'basic')`;

async function countRealAmazonOffers() {
  const dbUrl = process.env.CATALOG_DATABASE_URL;
  if (dbUrl) {
    return Number(
      execFileSync('psql', [dbUrl, '-At', '-v', 'ON_ERROR_STOP=1', '-c', SQL], {
        stdio: ['ignore', 'pipe', 'pipe'],
      }).toString(),
    );
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (url && key) {
    const query =
      'select=id,stores!inner(network,is_example)&stores.network=eq.amazon' +
      '&stores.is_example=eq.false&is_example=eq.false&limit=1';
    const res = await fetch(`${url}/rest/v1/offers?${query}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`Supabase respondió ${res.status} ${body}`.trim());
    }
    return (await res.json()).length;
  }
  return null;
}

// 18-qa B4: sin tablas o sin conexión, un mensaje claro (sin la traza de Node) y falla: sin poder
// comprobarlo no se da por bueno.
let count;
try {
  count = await countRealAmazonOffers();
} catch (error) {
  const detail = `${error.stderr ?? ''}${error.message ?? ''}`;
  const noTables = /does not exist|no existe|PGRST205|42P01|schema cache/i.test(detail);
  console.error(
    noTables
      ? 'check-amazon: la base de datos no tiene las tablas del catálogo (ofertas, tiendas, productos).\n' +
          'Aplica antes las migraciones (supabase/migrations) y, en una base nueva, la carga inicial ' +
          '(pnpm db:seed-content; docs/guia-carga-inicial.md).'
      : 'check-amazon: no he podido consultar la base de datos para comprobar las ofertas de Amazon.\n' +
          `Revisa la dirección y la clave de la base. Detalle: ${detail.split('\n')[0].slice(0, 300)}`,
  );
  process.exit(1);
}
if (count === null) {
  console.log('check-amazon: sin base de datos configurada (solo datos de ejemplo). OK.');
} else if (count > 0) {
  console.error(
    'check-amazon: Hay ofertas de Amazon publicadas y la frase de afiliado de Amazon está desactivada.\n' +
      `Si ya estamos dados de alta, enciende los dos interruptores a la vez: \`amazonAssociatesEnrolled: true\` ` +
      `en ${BRAND_FILE} y el ajuste amazon.associates_enrolled (panel: Ajustes > Amazon Afiliados). ` +
      'Comprueba la frase con el acuerdo operativo vigente de Amazon Afiliados.',
  );
  process.exit(1);
} else {
  console.log('check-amazon: ninguna oferta real de Amazon publicada. OK.');
}
