// Fuente de datos de producción (ronda 11A, usuario 18-12-2026). Con VERCEL_ENV=production la
// compilación de la web falla si faltan las variables de Supabase: sin ellas la web pintaría los datos
// de ejemplo (packages/db/src/queries/catalog-source.ts). Fuera de producción no comprueba nada: en
// local, CI y vistas previas, sin variables, datos de ejemplo. Corre antes de `next build` de la web.
// Solo mira que existan: nunca escribe sus valores.
const isProduction = process.env.VERCEL_ENV === 'production';
const missing = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY'].filter(
  (name) => !process.env[name],
);

if (!isProduction) {
  console.log('check-data-source: fuera de producción, no se comprueba. OK.');
} else if (missing.length) {
  console.error(
    `check-data-source: producción sin base de datos. Faltan en Vercel: ${missing.join(', ')}.`,
  );
  process.exit(1);
} else if (!/^https:\/\//.test(process.env.NEXT_PUBLIC_SUPABASE_URL)) {
  console.error('check-data-source: NEXT_PUBLIC_SUPABASE_URL no es una dirección https.');
  process.exit(1);
} else {
  console.log('check-data-source: producción con base de datos. OK.');
}
