// Presupuestos de peso (10-wpo): CSS ≤ 12 KB gzip en total por página; JS ≤ 175 KB gzip por página
// pública. Se mide sobre un servidor en marcha (pnpm --filter @repo/web start), leyendo el HTML y
// descargando cada hoja de estilos y script que carga.
// Uso: node scripts/check-budgets.mjs [baseUrl] [ruta…]
import { gzipSync } from 'node:zlib';

const LIMITS = { css: 12 * 1024, js: 175 * 1024 };
const [baseUrl = 'http://localhost:3000', ...argPaths] = process.argv.slice(2);
const paths = argPaths.length
  ? argPaths
  : ['/', '/botas-de-futbol/ninos/', '/producto/ejemplo-bota-multitacos-nino-modelo-a/'];

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
let failed = false;
for (const path of paths) {
  const res = await fetch(new URL(path, baseUrl));
  if (!res.ok) {
    console.error(`${path}: HTTP ${res.status}`);
    failed = true;
    continue;
  }
  const html = await res.text();
  const css = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)].map((m) => m[1]);
  // Los polyfills van con noModule: los navegadores actuales no los descargan, no cuentan.
  const js = [...html.matchAll(/<script([^>]*)>/g)]
    .filter((m) => !/nomodule/i.test(m[1]))
    .map((m) => m[1].match(/src="([^"]+)"/)?.[1])
    .filter(Boolean);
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
      `JS ${kb(jsSize)} (${js.length} archivo/s) ${jsOk ? 'OK' : 'SUPERA 175 KB'} · HTML ${kb(htmlSize)}`,
  );
}
process.exit(failed ? 1 : 0);
