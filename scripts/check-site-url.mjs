// Dirección pública de producción (15-seo A1). Con VERCEL_ENV=production, la compilación falla si
// NEXT_PUBLIC_SITE_URL falta, no es https o apunta a localhost o a *.vercel.app: si no, los canonical,
// og:url, sitemaps y la línea Sitemap: de robots.txt saldrían hacia esa dirección. Fuera de producción
// no comprueba nada (cada vista previa tiene su dirección). Corre antes de `next build` de la web.
const isProduction = process.env.VERCEL_ENV === 'production';
const raw = process.env.NEXT_PUBLIC_SITE_URL ?? '';

export function siteUrlProblem(value) {
  if (!value) return 'falta NEXT_PUBLIC_SITE_URL';
  let url;
  try {
    url = new URL(value);
  } catch {
    return `NEXT_PUBLIC_SITE_URL no es una dirección válida ("${value}")`;
  }
  if (url.protocol !== 'https:') return `NEXT_PUBLIC_SITE_URL no es https ("${value}")`;
  if (/(^|\.)localhost$/.test(url.hostname) || url.hostname.endsWith('.vercel.app'))
    return `NEXT_PUBLIC_SITE_URL apunta a ${url.hostname}, no al dominio de producción`;
  if (url.pathname !== '/' || url.search || url.hash)
    return `NEXT_PUBLIC_SITE_URL lleva ruta o parámetros ("${value}")`;
  return null;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (!isProduction) {
    console.log('check-site-url: fuera de producción, no se comprueba. OK.');
  } else {
    const problem = siteUrlProblem(raw);
    if (problem) {
      console.error(
        `check-site-url: ${problem}. La compilación de producción no puede publicarse así.`,
      );
      process.exit(1);
    }
    console.log(`check-site-url: ${new URL(raw).origin}. OK.`);
  }
}
