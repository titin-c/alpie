# Paso 16 · Rendimiento (wpo-agent), modo [audit]

Fecha: 13-12-2026. Auditoría de **solo lectura** del código ya programado: web pública (`apps/web`) y
panel interno (`apps/panel`). No se ha cambiado código ni otros documentos. Revisión previa:
`10-wpo-architecture.md`.

## Cómo se ha medido

- **Qué versión**: la web se compiló y midió en el commit `66e0e4a` (copia propia, fuera del
  repositorio, para que la compilación de otros agentes no se mezclase). Entre ese commit y `cf98552`
  `apps/web` no cambia. El panel se midió dos veces: el esqueleto (`66e0e4a`) y el panel con datos de
  ejemplo que otro agente subió durante esta auditoría (`cf98552`).
- **Servidor**: `next build` + `next start` de producción, en local, con la **fuente de datos de
  ejemplo** (no hay Supabase). Todas las páginas salen de la caché (ISR): el TTFB real en Vercel y
  Supabase **no se puede medir aquí**.
- **Lighthouse 13.8** (Chrome 158, sin extensiones, modo Navigation), móvil (simulación de 4G lenta y
  CPU 4 veces más lenta) y escritorio, una pasada por página.
- **Playwright + Chrome** con PerformanceObserver, mediana de 3 cargas por página: móvil (412×823,
  CPU ×4, 150 ms de latencia, 1,6 Mbit/s) y escritorio (sin límites). INP aproximado = la interacción
  más lenta de un clic real: abrir "Filtrar" (listado), "Ruleta de regalos" (regalos) y la primera
  respuesta (asistente). TBT sumando las tareas largas.
- **Pesos**: `scripts/check-budgets.mjs` y análisis de los trozos de JS (qué módulo pesa cuánto).
- **Base de datos**: Postgres 16 local, base de usar y tirar con las migraciones de
  `supabase/migrations` y datos sintéticos (1.000, 4.000 y 8.000 productos; 3 ofertas por producto;
  3 precios por oferta). `\timing` y `EXPLAIN ANALYZE`. Las bases se borraron al acabar.

**Todas las cifras son de laboratorio**, en una máquina compartida con otros agentes (TBT e INP
varían ±100 ms entre pasadas). **No hay datos de usuarios reales** (la web no está publicada: sin CrUX
ni Search Console).

Lo que **no** se ha podido medir: gtag.js de Google (la sesión no tiene acceso a
googletagmanager.com), TTFB y regiones reales de Vercel/Supabase, imágenes reales de producto (los
feeds aún no existen: las filas muestran el hueco gris), la fuente Supabase de la web (sin programar:
`packages/db/src/queries/supabase-catalog-source.ts` solo lanza un error) y las pantallas del panel en
producción (con `next start` el panel está "cerrado": solo se puede abrir `/login`).

---

### MODO [audit]

---

### 1. Estado general

**Aprobado con cambios.**
La carga es rápida en general (CSS 9 KB, JS dentro de presupuesto, LCP real < 1 s en casi todo), pero
hay dos fallos que Google mediría mal o como "pobre": un detalle del carrusel hace que Chrome no
registre el LCP en 5 páginas, y el asistente desplaza la página al cargar (CLS 0,44). En base de datos,
la función que rellena los precios "desde" es cuadrática y no aguantaría el catálogo previsto.

---

### 2. Cifras por página

Móvil = Lighthouse (simulado) y Playwright (medido, mediana de 3). Primera visita, con el banner de
cookies a la vista.

| Página | Lighthouse móvil / escritorio | LCP LH móvil | LCP medido móvil | CLS | TBT LH móvil | INP aprox. móvil | JS gzip (límite) | HTML gzip | Estado |
|---|---|---|---|---|---|---|---|---|---|
| Portada `/` | 88 / 100 | 3,52 s | 1,34 s (foto) * | 0 | 178 ms | — | 163,5 (175) | 38,7 | ⚠️ LCP no registrado |
| Listado `/botas-de-futbol/ninos/` | 92 / 100 | 3,08 s | 0,82 s * | 0,024 | 180 ms | 56-72 ms (Filtrar) | 182,6 (200) | 36,5 | ⚠️ LCP no registrado |
| Listado página 2 | 99 / 100 | 0,92 s | 0,78 s | 0,032 | 102 ms | — | 182,6 (200) | 32,4 | ✅ |
| Ficha | 92 / 100 | 3,07 s | 0,90 s * | 0 | 178 ms | — | 175,5 (200) | 36,9 | ⚠️ LCP no registrado (a veces) |
| Comparador (3) | 99 / 100 | 0,91 s | 0,75 s | 0 | 101 ms | — | 175,9 (200) | 29,8 | ✅ |
| Regalos 11-12 años (ruleta) | 91-100 / 100 | 0,92-3,09 s | 0,86 s * | 0 | 76-185 ms | 56-96 ms (Ruleta) | **174,4 (175)** | 38,6 | ⚠️ al límite |
| Asistente | **80** / 100 | 0,91 s | 1,71 s | **0,444** | 68 ms | 40 ms (respuesta) | 161,1 (200) | 28,9 | ❌ CLS pobre |
| Asistente, resultado | 96 / 100 | 0,91 s | 0,75 s | 0 | 222 ms | — | 167,7 (200) | 31,9 | ✅ |
| Guía tallas de balón | 99 / 100 | 0,92 s | 0,94 s * | 0 | 128 ms | — | 168,4 (175) | 32,6 | ⚠️ LCP no registrado |
| `/buscar/?q=…` | **75** / 100 | 3,70 s | 0,79 s | **0,253** (LH) / 0 (PW) | 144 ms | — | 163,6 (175) | 31,2 | ❌ CLS intermitente |
| Aviso legal | 99 / 100 | 0,91 s | 0,76 s | 0 | 112 ms | — | 156,3 (175) | 32,0 | ✅ |
| 404 | no medible con LH (da error en 404) | — | **1,94 s** | 0 | 284 ms (PW) | — | 156 aprox. | 17,4 | ❌ se pinta solo con JS |
| Panel `/login` (esqueleto / actual) | 98 / 100 · 94 actual | 0,77 s | — | 0 | 178-283 ms | — | 133,3 / 145,9 (350) | 2,2-2,6 | ✅ |

\* Con el carrusel tal cual, Chrome **no registra ningún LCP** en esas páginas (hallazgo A1). La cifra
"medida" sale de la misma carga con el arreglo propuesto aplicado solo en el navegador de prueba.

- Accesibilidad 100 en todas. Prácticas recomendadas 100 (panel 96: falta `favicon.ico`). SEO 54-66
  porque fuera de producción todo va con `noindex` (correcto, no es un fallo).
- TTFB local: 7-35 ms en escritorio (150 ms en móvil = la latencia simulada). Páginas estáticas con
  `s-maxage=3600, stale-while-revalidate`; `/buscar/`, `/comparar/` y el resultado del asistente son
  dinámicas (`private, no-store`) y responden en 20-70 ms con datos de ejemplo en caché.
- CSS: un solo archivo, 9,0 KB gzip en todas las páginas (límite 12). Fuente: un archivo latin de
  27,3 KB, `font-display: swap`, con `preload` en las páginas estáticas.
- Peso total transferido (móvil, primera visita): 270-450 KB; portada escritorio 525-570 KB (fotos).

---

### 3. Hallazgos

Gravedad: **alto** (métrica "pobre" o coste que crece sin límite), **medio**, **bajo**.

#### Alto

**A1. El carrusel se desplaza solo al cargar y Chrome deja de medir el LCP** (pública: portada,
listado, ficha, regalos, guías)
- Dónde: `apps/web/src/components/organisms/carousel/CarouselTrack.tsx:161`: la lista lleva `p-1` y
  `snap-x snap-mandatory`, con los elementos en `snap-start`. El primer punto de encaje queda 4 px a
  la derecha del inicio y el navegador desplaza la lista él solo nada más pintarla.
- Medido: entre 2 y 10 eventos `scroll` en los primeros 120-180 ms y **cero entradas de LCP** en la
  portada (móvil y escritorio), el listado y la guía en móvil; en ficha y regalos, a veces. Chrome trata
  ese desplazamiento como si el usuario hubiera movido la página y deja de medir. Lighthouse acaba
  tomando un candidato tardío: LCP móvil 3,0-3,5 s y nota 88-92.
- Prueba del arreglo en una copia local, sin tocar el proyecto (`scroll-px-1` en esa lista): 0 eventos
  `scroll`, LCP registrado y Lighthouse móvil **portada 88 → 99 (LCP 3,52 → 1,86 s), listado 92 → 96
  (3,08 → 0,92 s), ficha 92 → 96 (3,07 → 0,91 s)**.
- Por qué importa: con visitas reales, Chrome mide igual. Las páginas con carrusel podrían salir en
  Search Console sin LCP o con un valor falso. **Por confirmar con datos reales** cuando haya tráfico.
- Arreglo (dev-agent): añadir `scroll-px-1` (`scroll-padding-inline` igual al relleno) a la lista
  del carrusel, o quitar el `p-1` y dar el margen del foco de otra forma. Después, una prueba e2e
  que compruebe que hay una entrada `largest-contentful-paint` en la portada.

**A2. El asistente se pinta solo en el navegador y empuja la página (CLS 0,444)** (pública)
- Dónde: `apps/web/src/components/templates/BootFinderTemplate.tsx:30` (`<Suspense>` sin `fallback`)
  y `apps/web/src/components/organisms/boot-finder/BootFinder.tsx:55` (`useSearchParams()` en una
  página estática). Con eso, Next no pone la pregunta en el HTML: el `<main>` llega vacío, el pie
  aparece arriba y baja cuando React pinta la pregunta.
- Medido: CLS 0,444 en móvil (Lighthouse y Playwright; "pobre" es > 0,25). El culpable es el
  `<footer>`. LCP medido 1,7-1,9 s (el elemento que Chrome toma como LCP desaparece al hidratar).
  Lighthouse móvil 80. Sin JavaScript no se ve ninguna pregunta.
- Arreglo: pintar en el servidor la primera pregunta (la de sin parámetros) como `fallback` del
  `Suspense`, con el mismo HTML que el componente. O leer `?pregunta=` en el cliente después de
  hidratar, sin `useSearchParams` en el primer render. Objetivo: CLS < 0,1 y pregunta 1 en el HTML.

**A3. `refresh_product_price_summary` es cuadrática** (servidor, importador y tarea horaria)
- Dónde: `supabase/migrations/20261206000200_offers.sql:169`. Por cada producto hace 7 subconsultas
  correlacionadas sobre `ranked` y sobre las vistas `offer_price_status` y `offer_deal_status`.
  `offer_deal_status` llama además a `offer_previous_low()` oferta por oferta
  (`20261206000500_deal_rule.sql:67`).
- Medido (Postgres 16 local, 3 ofertas por producto):

  | Productos | Recalcular 500 productos | Recalcular todos (`null`) |
  |---|---|---|
  | 1.000 | 1,4 s | 3,1 s |
  | 4.000 | 4,4-4,8 s | 30,7 s |
  | 8.000 | 6,8-9,2 s | **114,5 s** |

  Cuando se dobla el catálogo, el recálculo completo tarda casi 4 veces más. Con 20.000 productos
  serían unos 10 minutos (extrapolado, no medido). Además, cada tanda de 500 tarda más cuanto más
  grande es el catálogo. Ese recálculo completo lo hacen la tarea horaria de umbrales y cualquier
  cambio de umbrales.
- Arreglo **probado** (copia de la función en la base de prueba, mismo resultado comprobado con un
  hash de toda la tabla): una sola pasada agrupada. Se filtran las ofertas de los productos objetivo
  una vez y se calculan "desde" (`DISTINCT ON`), recuento, peor estado, "sin cifra" y próximo cambio
  con un `GROUP BY product_id`, más un único `GROUP BY` sobre `offer_deal_status`. Resultado: **500
  productos 4,8 s → 0,07 s; todos (4.000) 30,7 s → 0,36 s; todos (8.000) 114,5 s → 0,79 s.** Se puede
  escribir como nueva migración que sustituya la función; la regla de precio no cambia (sigue en las
  vistas).

**A4. El panel carga listas enteras para pintar una pantalla** (admin; persiste lo del paso 10)
- Dónde: `apps/panel/src/lib/data/panel-source.ts:46-61` (`listQueue()`, `listProducts()`,
  `listPages()` y `listChanges()` sin página ni filtro). `app/(app)/page.tsx:21` ("Hoy") carga la cola
  entera y **todos los productos** para contar. `app/(app)/review/[itemId]/page.tsx:47` carga todos los
  productos y todas las páginas para revisar **un** elemento. `review/page.tsx:29` filtra en el
  servidor después de cargarlo todo.
- Impacto: hoy no se nota (datos de ejemplo, pantallas cerradas en producción; `/login` medido: JS
  145,9 KB de 350, Lighthouse 94). Con Supabase, cada pantalla leería toda la tabla. El paso 10 lo
  pedía expresamente (paginación en el servidor de 50 filas por clave; contadores de "Hoy" en **una**
  consulta agrupada). Según la regla del agente, lo señalado en [architecture] que persiste es
  **bloqueante**, aquí **antes de programar la fuente Supabase del panel**, no para la web de ejemplo.
- Arreglo: cambiar la interfaz de `PanelSource` antes de escribir `supabase-panel-source.ts`:
  `listQueue({ status, kind, assignedTo, after, limit })`, `listProducts({ ids })` o
  `getProductsByIds(ids)`, `countQueueByKind()` para "Hoy", y `listChanges({ after, limit })`. La
  fuente de ejemplo puede seguir filtrando en memoria detrás de esa misma interfaz.

#### Medio

**M1. La 404 se sirve vacía y se pinta solo con JavaScript** (pública)
- Dónde: todas las rutas que acaban en `notFound()` (p. ej. `apps/web/src/app/[locale]/[...path]/page.tsx`,
  guías, fichas y páginas fuera de rango). El HTML que llega es `<html id="__next_error__">` sin
  contenido ni hoja de estilos: la página entera viaja en los datos de React (136 KB sin comprimir) y
  se pinta al hidratar. Probablemente se debe a que el `<html>` vive en `[locale]/layout.tsx` y el
  layout raíz (`app/layout.tsx`) solo devuelve `children`: hipótesis, por confirmar.
- Medido: FCP/LCP móvil **1,94 s** frente a 0,75-0,9 s del resto; sin JS, página en blanco. Efecto
  secundario: el script del consentimiento no se ejecuta en la 404 (comprobado: no aparece el banner
  en una primera visita que entra por una 404).
- Arreglo: hacer que la 404 salga renderizada en el servidor, por ejemplo con un `app/not-found.tsx`
  global con su propio `<html>` o reorganizando el layout raíz. Es la página de entrada de los
  enlaces rotos de fuera.

**M2. `/buscar/` desplaza el pie mientras llegan los resultados (CLS 0,253 en Lighthouse móvil)**
- Dónde: `apps/web/src/app/[locale]/search/loading.tsx:7`: esqueleto de 3 filas, mucho más bajo que
  la página de resultados.
- Medido: Lighthouse móvil CLS 0,253 (culpable: `<footer>`), nota 75. Con Playwright, 0: depende de
  si el navegador llega a pintar el esqueleto antes de que lleguen los resultados. Con Supabase y sin
  caché tardará más, y el desplazamiento será lo normal.
- Arreglo: un esqueleto con la altura de la primera pantalla de resultados (`min-h` del bloque de
  resultados), o quitar `loading.tsx` en búsqueda (los datos ya están en caché por búsqueda). Revisar
  lo mismo en `compare/loading.tsx` (hoy CLS 0).

**M3. Regalos al límite (174,4 de 175 KB): lo que sobra son los iconos y next/image**
- Phosphor: cada icono de `@phosphor-icons/react` trae sus **6 grosores** (thin, light, regular,
  bold, fill, duotone) aunque la web solo usa Light (y Fill en el corazón). En regalos viajan 15
  iconos: 7,5 KB gzip de trazados, de los que solo hacen falta unos 2,9. **Ahorro ≈ 4,6 KB** en
  regalos, ≈ 5,7 KB en el listado y ≈ 5 KB en ficha y comparador (medido sobre los trozos reales).
  Arreglo: un componente propio por icono con solo el trazado Light (y Fill del corazón), generado de
  los SVG de Phosphor por un script, o un único sprite SVG. Los iconos que pinta el servidor no cuestan
  JS; esto afecta solo a los que están dentro de islas de cliente.
- next/image en el cliente: el componente `Image` es siempre de cliente, así que su código (≈ 5,7 KB
  gzip: `getImgProps`, configuración, desenfoque, `useMergedRef`) viaja en **todas** las páginas,
  aunque las fotos las pinte el servidor (`apps/web/src/components/atoms/Photo.tsx`). Arreglo: en
  `Photo` y `ProductImage` de servidor, `getImageProps()` + `<img>` normal (mismo `srcset`, `sizes` y
  `preload`), y `Image` solo dentro de las islas que lo necesiten de verdad.
- Juntos, regalos bajaría a unos 164 KB (≈ 10 KB de margen). Estimación por suma de módulos, por
  medir tras el cambio.

**M4. La búsqueda preparada en la base no es la del paso 10** (servidor; antes de programar Supabase)
- Dónde: `supabase/migrations/20261206000100_catalog.sql:113`: `search_vector` solo con nombre y
  versión, con `to_tsvector('spanish', …)` y sin `unaccent`. El paso 10 pedía nombre, marca, modelo y
  tipo, sin tildes.
- Impacto: no medible hoy (la búsqueda usa los datos de ejemplo en memoria). Con esa columna, buscar
  "adidas" o "balon" no encontraría por marca ni sin tilde. La alternativa sería `ILIKE` sin índice,
  que recorre la tabla entera en cada búsqueda.
- Arreglo: antes de la fuente Supabase, una columna (o tabla de búsqueda) mantenida por disparador
  con `unaccent` (envuelto en una función `immutable`) sobre nombre + marca + modelo + tipo, con
  índice GIN. Persiste lo señalado en el paso 10: bloqueante para la búsqueda con Supabase.

**M5. Todo se revalida con la etiqueta `listing`**
- Dónde: `apps/web/src/lib/data/get-product-page.ts:20` y el resto de `lib/data/*` (ficha, contenido,
  comparador, asistente y búsqueda llevan `tags: ['listing']`). El paso 10 pedía `product:{id}` y
  `query:{id}` para revalidar solo lo afectado.
- Impacto: con una importación cada 15 min, cada feed invalidaría **todas** las fichas, guías y
  listados, aunque solo cambien 3 precios. Coste de regeneraciones en Vercel e ISR sin efecto real. No
  medible hasta tener importador.
- Arreglo: al conectar Supabase, etiquetar por producto, página y consulta, como ya está anotado en
  el propio archivo; `listing` solo para listados.

#### Bajo

- **B1. HTML de 28-40 KB gzip por página**, de los que unos 2/3 son la carga útil de React (RSC). La
  cabecera con el megamenú ocupa 36 KB sin comprimir en el HTML y vuelve a ir en esa carga útil; el
  panel de cookies, 5 KB; el script de consentimiento, 3,1 KB, también dos veces. A 1,6 Mbit/s son
  unos 150-200 ms de descarga. Revisar si el megamenú puede generarse con menos marcado (p. ej. menos
  envoltorios por enlace) cuando crezca el menú; no urge.
- **B2. Preload de imágenes de producto**: `ListingProducts.tsx:49` (`PRIORITY_ROWS = 2`),
  `SearchTemplate.tsx:171` y `ProductImage.tsx:34` harán `preload` de 2 miniaturas cuando haya fotos
  reales. En móvil el LCP del listado es el H1 (las miniaturas son de 96 px): ese preload competiría
  con la fuente y el CSS. Propuesta: `loading="eager"` sin `preload` en las filas, y `preload` solo en
  la foto grande de la ficha. Por medir con imágenes reales.
- **B3. Imágenes de Amazon con `unoptimized`** (`ProductImage.tsx:36`): se sirven al tamaño original
  en un hueco de 96-140 px. Cuando lleguen, pedir el tamaño en la propia URL de Amazon (sufijo de
  tamaño) a ~2× el hueco. Sin medir: no hay imágenes de Amazon todavía.
- **B4. Páginas dinámicas sin `preload` de la fuente en el `<head>`** (`/buscar/`, `/comparar/`,
  resultado del asistente, 404): la pista solo va en los datos de React, así que la fuente se descubre
  por el CSS. Efecto pequeño (el CSS bloquea igual). Aceptable.
- **B5. `/icon` con `max-age=0, must-revalidate`**: el favicon se revalida en cada visita. Darle caché
  larga. Panel: falta `favicon.ico` (error 404 en consola, Prácticas recomendadas 96).
- **B6. JS del framework**: Lighthouse marca ~27 KB sin usar y ~14 KB de polyfills (`Array.prototype.at`,
  `flat`…) en el trozo principal de React/Next. No es código nuestro: revisar al actualizar Next.
- **B7. RLS con función por fila**: las políticas `is_visible_product(product_id)`
  (`20261206000400_rls.sql:36-56`) son `security definer` y no se pueden integrar en la consulta.
  Medido con 8.000 productos: listado de 24 por precio 0,2 → 0,5 ms y por categoría 2,0 → 4,5 ms con el
  rol público. Coste aceptable; solo vigilar si una consulta recorre miles de filas sin `LIMIT`.
- **B8. `offer_deal_status` completa**: 0,21 s con 12.000 ofertas y 0,60 s con 24.000 (una llamada a
  `offer_previous_low` por oferta). `/ofertas/` debe leer `product_price_summary` (ya previsto), nunca
  la vista entera.
- **B9. Panel sin precompilar los mensajes** (`apps/panel/next.config.ts`: `createNextIntlPlugin` sin
  `precompile`). Cuando el panel tenga textos en islas de cliente, el intérprete de ICU (~12 KB, cifra
  del paso 10) irá al navegador. Mismo ajuste que la web.

#### Lo que está bien (medido)

- Consultas de la web: listado de 24 por categoría y precio con 8.000 productos en 2-5 ms;
  `page_indexability` completa (sitemap) en 14-38 ms entre 1.000 y 8.000 páginas; ofertas de una
  ficha en vivo en 5-10 ms. Índices de §2.3 del paso 10 presentes para las tablas que ya existen.
- `/ir/` responde con la redirección y guarda el clic con `after()`.
- Banner de cookies sin React: el script ocupa 1,5 KB gzip y GA4 solo carga tras aceptar, después del
  `load` y de la primera interacción. **El peso de gtag.js no se ha podido medir** (sin acceso a
  Google desde esta sesión).
- Sugerencias del buscador: esperan 300 ms y cancelan la petición anterior; respuesta en caché de CDN.
- Fuente: un archivo latin de 27,3 KB, `swap` y ajuste de métricas de la fuente de reserva; nunca se
  descargan los otros subconjuntos en las páginas medidas.
- Foto de la portada: un solo `preload`, WebP de 33 KB a 1080 px en móvil (límite 60 KB) y
  `fetchPriority="high"`. El resto de fotos, `lazy`.
- Recursos estáticos con caché de un año (`immutable`); páginas con `s-maxage=3600` y
  `stale-while-revalidate`.

---

### 4. Herramientas usadas en esta auditoría

- Lighthouse 13.8 (Chrome 158, sin extensiones): 11 páginas + panel, móvil y escritorio (la 404 no se
  puede medir con Lighthouse: da error con estado 404).
- Playwright 1.63 + PerformanceObserver: TTFB, FCP, LCP, CLS, tareas largas y Event Timing, 3 cargas
  por página y perfil; detección de los eventos `scroll` del carrusel.
- `scripts/check-budgets.mjs` y desglose propio de los trozos de JS (módulos e iconos).
- `curl`: cabeceras de caché y tiempos de respuesta.
- Postgres 16 + `\timing` + `EXPLAIN ANALYZE` con datos sintéticos (1.000 / 4.000 / 8.000 productos),
  también con el rol `anon` para medir RLS.

---

### 5. Correcciones prioritarias

1. A1: `scroll-px-1` en la lista del carrusel (1 línea; Lighthouse móvil portada 88 → 99).
2. A2: primera pregunta del asistente en el HTML (CLS 0,44 → 0).
3. A3: reescribir `refresh_product_price_summary` en una pasada (migración nueva; 66-145 veces más
   rápida, mismo resultado).
4. A4: paginación y recuentos en la interfaz de datos del panel antes de programar Supabase.
5. M1: 404 renderizada en el servidor.
6. M2: esqueleto de `/buscar/` con la altura real, o sin `loading.tsx`.
7. M3: iconos solo Light y `getImageProps()` fuera de las islas (≈ 10 KB de margen en regalos).
8. M4 y M5: búsqueda con `unaccent` (nombre, marca, modelo y tipo) y etiquetas por producto, al
   conectar Supabase.

---

## Para PENDIENTES

(Para que el agente que mantenga `docs/PENDIENTES.md` lo apunte, con origen "16-wpo-audit".)

- Comprobar con datos reales (Search Console, Core Web Vitals, en cuanto haya tráfico) que las
  páginas con carrusel registran LCP después del arreglo A1.
- Medir el peso real de gtag.js y el INP con GA4 activo cuando haya ID de medición (no se pudo desde
  esta sesión).
- Medir TTFB real en Vercel (región `fra1`) con Supabase en Fráncfort, en páginas dinámicas
  (`/buscar/`, `/comparar/`) y en el panel.
- Repetir `EXPLAIN ANALYZE` con los filtros de atributos (EAV) cuando haya atributos reales: el paso 10
  fija el umbral de 100 ms con 3 filtros (no se pudo medir: los datos sintéticos no tienen atributos).
- Volver a medir `check-budgets` y Lighthouse con imágenes reales de feeds y de Amazon (B2, B3).
- Paso 16 de nuevo para el panel cuando tenga la fuente Supabase (hoy sus pantallas no se pueden
  abrir con `next start`).

---

## Preguntas para el usuario

**1. ¿Cuándo arreglamos el fallo del carrusel que impide a Google medir la velocidad?**
Contexto: en la portada, el listado, la ficha, regalos y guías, el carrusel se mueve 4 píxeles él
solo al cargar. Chrome lo toma como si la persona hubiera movido la página y deja de medir lo que
tarda en verse el contenido principal (el dato que Google usa para posicionar). Lighthouse da 88-92 en
móvil por eso; con el arreglo, probado en una copia, sube a 96-99. Es una línea de estilo y no cambia
nada visible.
- **A) [recomendada]** Arreglarlo ya, antes de publicar la vista previa.
- B) Arreglarlo junto con el resto de cambios de rendimiento, en la siguiente ronda.
- C) Dejarlo hasta ver datos reales de Google.

**2. El asistente "Encuentra tu bota" salta al cargar. ¿Cómo lo arreglamos?**
Contexto: la primera pregunta no viene en la página; aparece medio segundo después y empuja el pie
hacia abajo. Google lo mide como "salto de contenido" y aquí sale 0,44, cuando lo aceptable es menos
de 0,1. Sin JavaScript no se ve ninguna pregunta.
- **A) [recomendada]** Que la página traiga ya la primera pregunta pintada. Igual para quien llega
  de nuevas; quien vuelve con respuestas a medias ve "¿Seguir donde lo dejaste?" un instante después.
- B) Reservar el hueco con un bloque gris del mismo tamaño mientras carga (quita el salto, pero sin
  JavaScript sigue sin verse la pregunta).
- C) Dejarlo como está.

**3. Margen de peso de la página de regalos (174,4 de 175 KB).**
Contexto: cualquier botón nuevo en regalos superaría el límite. Lo que sobra: cada icono trae 6
grosores de dibujo aunque usamos uno (unos 4,6 KB) y el código de imágenes de Next, que viaja aunque
las fotos ya vengan hechas del servidor (unos 5,7 KB). Quitar las dos cosas deja unos 10 KB de margen
sin cambiar nada visible.
- **A) [recomendada]** Hacer las dos cosas (iconos con un solo grosor e imágenes sin código en el
  navegador).
- B) Solo los iconos (más sencillo; deja unos 4-5 KB de margen).
- C) Subir el límite de regalos a 200 KB, como el listado.

**4. Recalcular los precios "desde" es lento con muchos productos. ¿Cambiamos la función ya?**
Contexto: la función de la base de datos que calcula el precio "desde" de cada producto se vuelve
mucho más lenta según crece el catálogo. Con 8.000 productos tarda casi 2 minutos en recalcularlo
todo (lo hace cada hora), y con 20.000 serían unos 10. Probada una versión que da exactamente el mismo
resultado: 0,8 segundos con 8.000.
- **A) [recomendada]** Cambiarla ahora con una migración nueva, antes de conectar Supabase y el
  importador.
- B) Cambiarla cuando se programe el importador.
- C) Dejarla y vigilar el tiempo cuando haya catálogo real.


### Respuestas del usuario (13-12-2026)

Opción recomendada en las cuatro: **1 A, 2 A, 3 A, 4 A**. En la ronda 8 (docs/pipeline/11-dev.md): A1
carrusel (1), primera pregunta del asistente en el HTML (2) y función del resumen de precios en una pasada
(4) hechos; el margen de regalos (3: iconos de un solo grosor e imágenes sin código en el navegador) queda
abierto en docs/PENDIENTES.md.
