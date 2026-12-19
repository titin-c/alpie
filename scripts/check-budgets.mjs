// Presupuestos de peso (10-wpo y ARCHITECTURE.md §4.9): CSS ≤ 12 KB gzip en total por página; JS
// ≤ 175 KB gzip por página pública y ≤ 200 KB en listados, comparador, asistente y "Mi lista"
// (encargo de la ronda 2 de dev-agent, 07-12-2026: "200 KB en listado/comparador"). La ficha pasa a
// 200 KB (07-12-2026; el usuario lo delegó: "esto te lo dejo a ti"): tiene Elegir talla, ofertas por
// talla, Guardar y Compartir, y con 175 KB no cabía nada más.
// Se mide sobre un servidor en marcha (pnpm --filter @repo/web start), leyendo el HTML y
// descargando cada hoja de estilos y script que carga.
// Uso: node scripts/check-budgets.mjs [baseUrl] [ruta[=límiteKB]…]
import { gzipSync } from 'node:zlib';

const CSS_LIMIT = 12 * 1024;
const PUBLIC_JS = 175;
const TOOL_JS = 200; // listados (filtros, "Ver más", comparar), ficha, comparador, asistente, Mi lista
const [baseUrl = 'http://localhost:3000', ...argPaths] = process.argv.slice(2);
const defaults = [
  ['/', PUBLIC_JS],
  ['/botas-de-futbol/', TOOL_JS],
  ['/botas-de-futbol/ninos/', TOOL_JS],
  ['/botas-de-futbol/pagina/2/', TOOL_JS],
  ['/producto/ejemplo-bota-multitacos-nino-modelo-a/', TOOL_JS],
  ['/comparar/?ids=example-a,example-b,example-c', TOOL_JS],
  ['/mi-lista/?ids=example-a,example-b', TOOL_JS],
  // Ronda 6: regalos (con tramos y ruleta) y guías son páginas públicas; hubs, listas y asistente,
  // herramientas.
  ['/guias/regalos-de-futbol-ninos-11-y-12-anos/', PUBLIC_JS],
  ['/guias/tallas-de-balon-de-futbol/', PUBLIC_JS],
  ['/guias/', PUBLIC_JS],
  ['/como-elegimos/', PUBLIC_JS],
  ['/balones-de-futbol/', TOOL_JS],
  ['/guias/botas-de-futbol-baratas/', TOOL_JS],
  ['/encuentra-tu-bota/', TOOL_JS],
  ['/encuentra-tu-bota/resultado/?quien=nino&campo=ag&gasto=30&cordones=no', TOOL_JS],
  // Ronda 7: textos legales, servicio, 404 y resultados de búsqueda (página pública, 175 KB).
  ['/aviso-legal/', PUBLIC_JS],
  ['/cookies/', PUBLIC_JS],
  ['/afiliacion/', PUBLIC_JS],
  ['/buscar/?q=regalo%2012%20a%C3%B1os', PUBLIC_JS],
];
const paths = argPaths.length
  ? argPaths.map((arg) => {
      const [path, limit] = arg.split('=');
      return [path, Number(limit) || PUBLIC_JS];
    })
  : defaults;

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
let failed = false;
for (const [path, jsLimitKb] of paths) {
  const LIMITS = { css: CSS_LIMIT, js: jsLimitKb * 1024 };
  const res = await fetch(new URL(path, baseUrl));
  if (!res.ok) {
    console.error(`${path}: HTTP ${res.status}`);
    failed = true;
    continue;
  }
  const html = await res.text();
  const css = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)].map((m) => m[1]);
  // Los polyfills van con noModule: los navegadores actuales no los descargan, no cuentan.
  const scripts = [...html.matchAll(/<script([^>]*)>/g)];
  const noModule = new Set(
    scripts.filter((m) => /nomodule/i.test(m[1])).map((m) => m[1].match(/src="([^"]+)"/)?.[1]),
  );
  // Ronda 6: además de los <script src>, los trozos que el navegador carga al hidratar (islas con
  // next/dynamic, como el listado y los regalos): vienen nombrados en los datos de la página y en
  // los <link rel="preload" as="script">. Sin ellos la cifra se quedaba corta.
  const js = [
    ...scripts.map((m) => m[1].match(/src="([^"]+)"/)?.[1]),
    ...[...html.matchAll(/\/_next\/static\/chunks\/[\w.~-]+\.js/g)].map((m) => m[0]),
  ].filter((u) => u && !noModule.has(u));
  const size = async (urls) => {
    let total = 0;
    for (const u of new Set(urls)) {
      const body = Buffer.from(await (await fetch(new URL(u, baseUrl))).arrayBuffer());
      total += gzipSync(body, { level: 9 }).length;
    }
    return total;
  };
  const cssSize = await size(css);
  const jsSize = await size(js);
  const htmlSize = gzipSync(Buffer.from(html), { level: 9 }).length;
  const cssOk = cssSize <= LIMITS.css;
  const jsOk = jsSize <= LIMITS.js;
  failed ||= !cssOk || !jsOk;
  console.log(
    `${path}: CSS ${kb(cssSize)} (${css.length} archivo/s) ${cssOk ? 'OK' : 'SUPERA 12 KB'} · ` +
      `JS ${kb(jsSize)} de ${jsLimitKb} KB (${new Set(js).size} archivo/s) ${jsOk ? 'OK' : 'SUPERA EL LÍMITE'} · HTML ${kb(htmlSize)}`,
  );
}
process.exit(failed ? 1 : 0);
