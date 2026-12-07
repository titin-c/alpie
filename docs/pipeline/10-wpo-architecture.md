# Paso 10 · Rendimiento (wpo-agent), modo [architecture]

Fecha: 06-12-2026. Revisa la **estrategia** de rendimiento antes de que dev-agent escriba código:
acceso a datos, caché, importador, imágenes, fuentes, CSS, JavaScript y analítica, en la web pública
y en el panel. No crea código del proyecto.

Entradas leídas: `CLAUDE.md`, `ARCHITECTURE.md`, `09-architecture.md` (v1.3, esquema §6),
`09b-panel-ux.md`, `03-seo-strategy.md` (v2.1: URL, §7.6 datos estructurados, §7.8 sitemaps, §7.9
rendimiento), `06-design-system.md` (v3.0, ya con grosor máximo 600), `08-ui.md`, el boceto
`08-ui-pantallas.html` y `docs/PENDIENTES.md` (encargos del paso 10 en §13 y §14).

Cómo se ha medido (sin instalar el proyecto; todo en una carpeta temporal, fuera del repositorio):
- **Tailwind CSS 4.3.5** compilado con el tema real (extracto de `06-design-system.md` §9.3) y con
  clases de prueba de los componentes que pedía ARCHITECTURE.md §5.2.
- **Next.js 16.5.0 + React 19.3.1**: una app mínima de 3 páginas compilada para producción, para
  saber cuánto JavaScript pone el framework antes de escribir una línea nuestra, y cuánto añaden un
  drawer con Radix Dialog y un carrusel propio.
- **Plus Jakarta Sans**: archivos reales servidos por Google Fonts, medidos byte a byte.
- **AVIF frente a WebP**: las 5 fotos de banco elegidas (`docs/pipeline/fotos/`) convertidas con
  la misma librería y los mismos ajustes que usa Next.js en su optimizador propio.
- La documentación de Next.js 16.5 que viene dentro del propio paquete (sin acceso a nextjs.org ni
  a vercel.com desde esta sesión: lo que depende de esas webs va marcado **por comprobar**).

Lo que **no** se ha podido medir y queda para el paso 16 o para dev-agent: peso real de gtag.js de
Google (sin acceso a googletagmanager.com desde esta sesión), tamaño de los feeds, precios de Vercel
(optimización de imágenes, ISR), tiempos reales de Supabase y Core Web Vitals de páginas reales.

---

### MODO [architecture]

---

### 1. Estado general

**Aprobado con cambios.**
La estrategia es buena (todo en servidor, ISR, una sola regla de precio, componentes de servidor por
defecto, Tailwind limitado a tokens), pero hay 3 riesgos que hay que cerrar antes de programar: que
algo lea cookies en el servidor y deje todas las páginas sin caché, que los recuentos de las
consultas guardadas se calculen ejecutando cada consulta, y un importador fila a fila.

---

### 2. Problemas de eficiencia de código/servidor

#### 🔴 Críticos

- **problema: leer cookies o cabeceras en el servidor dejaría todas las páginas públicas sin caché**
  - dónde ocurre: banner de cookies (`CookieBanner`, `lib/analytics/consent.ts`), `layout.tsx` de
    `[locale]`, cualquier componente de servidor que quiera saber si el visitante ya aceptó.
  - por qué es un problema: en Next.js, leer `cookies()` o `headers()` en una página la convierte en
    dinámica: deja de servirse desde la caché de Vercel y cada visita consulta Supabase. Si se hace en
    el layout, afecta a **todas** las páginas. El tiempo hasta el primer byte (TTFB) pasaría de
    servirse desde la caché a depender de la base de datos en cada visita, y el coste de funciones
    crecería con el tráfico.
  - corrección (dev-agent): el consentimiento se decide **solo en el navegador**. El banner va en el
    HTML de todas las páginas, oculto por CSS; un script en línea muy pequeño en el `<head>` lee la
    cookie `consent` y, si no existe, añade una clase a `<html>` que lo muestra desde el primer
    pintado (sin esperar a React). Los botones son una isla de cliente pequeña. El idioma sale de la
    URL (ya decidido), nunca de `Accept-Language` en el servidor. Regla para el paso 12: ninguna ruta
    pública de contenido, catálogo o ficha usa `cookies()`, `headers()` ni `draftMode()` fuera de la
    vista previa; una prueba lo comprueba en el informe de compilación (todas deben salir como
    estáticas o con revalidación).

- **problema: recuentos de productos de las consultas guardadas calculados ejecutando cada consulta**
  - dónde ocurre: vista `page_indexability` (colecciones con 5+, hubs con 6+), sitemaps, pantallas
    del panel Páginas (indexable con motivo), Selecciones ("nº de productos ahora") y Hoy.
  - por qué es un problema: si la vista o la pantalla obtiene el número de productos lanzando la
    consulta guardada de cada página, es el patrón N+1: con 200 colecciones, el sitemap o la tabla
    de Páginas lanzan 200 consultas cada vez. Hoy con pocas páginas no se nota; con las 10 páginas
    nuevas por semana que puede proponer el agente, empeora cada semana.
  - corrección (architecture-agent → esquema; dev-agent → importador y mantenimiento): guardar el
    resultado en la propia consulta: `product_queries.last_count`, `last_counted_at`. Se recalcula
    (a) al guardar la consulta en el panel, (b) al final de cada importación, solo para las consultas
    afectadas, y (c) en la tarea horaria de umbrales (más abajo). `page_indexability`, sitemaps,
    Páginas, Selecciones y Hoy leen ese número; solo el editor de una consulta la ejecuta en vivo.

- **problema: importador fila a fila y con el archivo entero en memoria**
  - dónde ocurre: `packages/importer/` (pasos 1-4 de CLAUDE.md, "Importador de feeds").
  - por qué es un problema: el cruce en cascada (GTIN → ASIN → referencia del fabricante → referencia
    de la tienda) hecho con una consulta por fila son hasta 4 viajes a la base de datos por producto;
    a 20-50 ms por viaje (latencia típica entre una función y la base de datos, a medir), un feed de
    20.000 filas no cabe en los 800 s de una ejecución. Cargar el CSV o XML completo en memoria puede
    agotar la memoria de la función con los feeds grandes. El tamaño del feed más grande sigue
    **sin medir** (PENDIENTES §14).
  - corrección (dev-agent), ver detalle en la sección 2.1.

#### 🟠 Altos

- **problema: "puede haber cambiado" (24 h), "no cuenta" (7 días) y el JSON-LD dependen del paso del
  tiempo, no solo de las importaciones**
  - dónde ocurre: páginas en caché (ISR) de fichas, listados y contenido con productos.
  - por qué es un problema: una página cacheada solo se regenera cuando alguien la revalida. Si un
    feed deja de llegar, ninguna importación revalida nada y la página seguiría enseñando un precio
    "comprobado" con más de 24 h, y metiéndolo en el JSON-LD con más de 7 días (va contra CLAUDE.md
    y contra 03 §7.6).
  - corrección: tres capas, en este orden:
    1. **Revalidación al importar**: al acabar cada feed, una sola llamada a `web/api/revalidate`
       con la lista de etiquetas afectadas (ver sección 2.2).
    2. **Tarea horaria de umbrales** (nueva, en el panel, `api/cron/price-thresholds/`, cada hora):
       busca las ofertas que han cruzado las 24 h o los 7 días desde la última pasada (consulta por
       `checked_at` con índice), recalcula el resumen de precio de esos productos y revalida solo
       sus etiquetas. Así el aviso llega como mucho una hora tarde. La misma tarea recalcula
       `product_queries.last_count`.
    3. **Red de seguridad por tiempo**: las páginas con precios se cachean con el perfil `hours` de
       Next.js 16 (`stale` 5 min, `revalidate` 1 h, `expire` 1 día, tabla de la documentación de
       `cacheLife`); guías sin productos y legales, con `days` o `max`.
  - Cierra el pendiente de PENDIENTES §14 ("cada cuánto se regeneran las páginas en caché").

- **problema: precio "desde", orden por precio y "oferta" calculados agregando todas las ofertas en
  cada listado**
  - dónde ocurre: listados, filtros de precio, consultas guardadas, `/ofertas/`, asistente, JSON-LD
    (vistas `offer_price_status` y `offer_deal_status`).
  - por qué es un problema: "ordenar por precio y enseñar 24" obliga a calcular el mínimo válido de
    **todos** los productos que cumplen el filtro antes de cortar; ningún índice lo evita, porque el
    dato es una agregación. Con pocos miles de productos son milisegundos; crece con cada feed nuevo.
  - corrección: las vistas siguen siendo **la única regla** (no se duplica en TypeScript). Desde el
    principio, una tabla `product_price_summary` (por producto: precio "desde" válido, número de
    ofertas que cuentan, peor estado, `is_deal`, `discount_pct`, `next_status_change_at`) que se
    rellena **a partir de esas vistas** al final de cada importación (solo productos afectados) y en
    la tarea horaria (los que cruzan un umbral). Listados, filtros, orden y sitemaps leen la tabla,
    con índices en `(from_price_cents)` y `(is_deal, discount_pct)`. La tabla de ofertas de la ficha
    sigue leyendo la vista en vivo (pocas filas por producto).

- **problema: redirecciones consultadas en cada petición**
  - dónde ocurre: `proxy.ts` de la web, tabla `redirects`.
  - por qué es un problema: `proxy.ts` se ejecuta en **cada** petición, también en las que se sirven
    desde la caché; una consulta a Supabase ahí suma su latencia al TTFB de toda la web.
  - corrección: `proxy.ts` no consulta la base de datos (solo idioma y `noindex` fuera de
    producción). Las redirecciones se resuelven donde una ruta **no encuentra** su página
    (`[...path]`, `guides/[slug]`, `product/[slug]`): antes de devolver 404, buscan en `redirects`
    (consulta cacheada con etiqueta `redirects`, revalidada al editar la tabla en el panel).

- **problema: latencia entre las funciones de Vercel y Supabase**
  - dónde ocurre: todo lo que no sale de la caché (filtros, búsqueda, `/ir/`, panel, importador).
  - por qué es un problema: si Supabase está en una región y las funciones en otra (por defecto
    Vercel no tiene por qué elegir Europa), cada consulta suma un viaje transatlántico. El panel, que
    es todo dinámico, lo notaría en cada pantalla.
  - corrección: crear el proyecto de Supabase en una región de la UE (p. ej. Fráncfort) y fijar la
    región de las funciones de los dos proyectos de Vercel en la misma ciudad. Nombres exactos de
    región: **por comprobar** al crearlos (apuntado en PENDIENTES).

- **problema: bloques de página y filas de producto pidiendo datos por su cuenta**
  - dónde ocurre: `components/blocks/BlockList.tsx` y sus adaptadores, `ProductRow`, constructores de
    JSON-LD, migas.
  - por qué es un problema: si cada bloque espera al anterior, una landing con 4 bloques de
    productos tarda 4 veces lo que uno; si cada fila pide sus ofertas, son 24 consultas por listado
    (N+1); las migas de contenido recorriendo `parent_page_id` padre a padre son otra consulta por
    nivel.
  - corrección (ya apuntado en ARCHITECTURE.md §4.4, aquí se concreta): la página pide los datos de
    **todos** sus bloques a la vez (`Promise.all`); cada consulta guardada devuelve productos con
    su resumen de precio en **una** consulta; las filas no consultan nada; las migas salen de una
    consulta recursiva (`WITH RECURSIVE`) en una sola llamada; el JSON-LD recibe lo mismo que pinta
    la plantilla (ya decidido).

#### 🟡 Medios

- **Índices**: lista concreta en la sección 2.3 para que dev-agent los escriba en las migraciones.
- **Búsqueda (`/buscar/?q=`)**: búsqueda de texto de Postgres en castellano sin tildes (extensión
  `unaccent`) con una columna `tsvector` generada (nombre, marca, modelo, tipo) e índice GIN. Los
  sinónimos (`search_synonyms`) se expanden antes de consultar, desde una lista cacheada, no con una
  consulta por término. Resultados paginados de 24 en 24. Tolerancia a erratas (`pg_trgm`) solo si
  los datos de búsquedas vacías la piden.
- **Salida a tienda `/ir/{oferta}`**: es la métrica principal (clics que acaban en una tienda). La
  redirección no debe esperar a guardar el clic: se responde con la redirección y el registro en
  `outbound_clicks` se hace con `after()` de Next.js (documentado en Next 16.5: trabajo que se
  ejecuta después de enviar la respuesta). La búsqueda de la oferta, por clave primaria.
- **Filtros en listados (EAV)**: filtrar por varios atributos con `product_attribute_values`
  (`EXISTS` por atributo) es correcto con el índice `(attribute_id, value, product_id)`. Si en el
  paso 16 un listado con 3 filtros pasa de 100 ms en `EXPLAIN ANALYZE`, añadir una columna JSON
  `products.filter_values` mantenida por la base de datos con índice GIN. No hacerlo antes de medir.
- **Panel**:
  - Tablas de Páginas, Productos, Palabras clave, Registro y la cola: paginación en el servidor
    (50 filas) por clave (`WHERE id > último`), nunca "cargar todo y filtrar en el navegador".
  - Registro (`change_log`): la lista lee solo qué, quién y cuándo; el antes/después (JSON que puede
    ser una revisión entera) se carga al abrir un cambio.
  - Editor de Selecciones con recuento en vivo: esperar 300 ms tras el último cambio y cancelar la
    petición anterior; el recuento con `LIMIT` de la vista previa, no la lista entera.
  - Hoy: los contadores de la cola, en **una** consulta agrupada por tipo; las demás secciones en
    paralelo.

#### 🔵 Bajos

- `offer_price_history`: una fila por cambio de precio (ya decidido) basta; sin purga por ahora (la
  regla mira 30 días; conservar más permite revisar ofertas pasadas). Revisar tamaño al año.
- `outbound_clicks` y `page_feedback` crecen sin límite: índice BRIN por `created_at` (ocupa muy
  poco en tablas que solo crecen) y resúmenes por día si el panel los enseña.
- Sitemaps de fichas (10.000 URL por archivo): consulta por tramos de identificador (`WHERE id >
  …`), no con `OFFSET`; cacheados con etiqueta `sitemap`, revalidados al publicar o importar.

### 2.1 Importador: estrategia propuesta (tarea programada de Vercel, Pro, 800 s)

1. **Descarga condicional** (ya decidido): `ETag` / `Last-Modified`; si no ha cambiado, la
   ejecución acaba en segundos.
2. **En flujo, sin cargar el archivo entero**: descarga → descompresión → lectura de CSV o XML fila a
   fila. La memoria usada no depende del tamaño del feed.
3. **Filtrar pronto**: descartar las filas fuera del alcance (categoría del feed, palabras clave del
   tipo) **antes** de normalizar y cruzar. No se crea un elemento de cola por cada producto ajeno
   al fútbol: se cuentan en el resumen. Evita llenar la cola y la base de datos con miles de
   borradores.
4. **Por lotes de 500 filas** (cifra inicial, ajustable tras medir): para cada lote, **una**
   consulta que busca todos sus GTIN, otra para los ASIN, etc. (`WHERE gtin = ANY(...)`), y el cruce
   se hace en memoria con un mapa (no un bucle dentro de otro). Después, **una** llamada a una función
   SQL que inserta o actualiza las ofertas del lote (`INSERT … ON CONFLICT`) y añade a
   `offer_price_history` solo las que cambian de precio. Un viaje a la base de datos por paso y lote,
   no por fila.
5. **Marcar desaparecidas** con una sola sentencia al acabar el feed completo:
   ofertas del feed con `last_seen_at` anterior al inicio de la ejecución → no disponibles. Nunca a
   mitad de un feed partido.
6. **Reloj interno y continuación**: la ruta declara `maxDuration = 800` y el importador se para él
   solo hacia los 700 s, guarda en `import_runs` por qué fila iba (`status = paused`, cursor en
   `stats`) y la siguiente ejecución (15 min después) vuelve a descargar y salta hasta esa fila. Solo
   cuando el feed acaba se marcan las desaparecidas y se revalida.
7. **Una ejecución a la vez**: además de comprobar `status = running`, un índice único parcial
   (`import_runs (feed_id) WHERE status = 'running'`) o un bloqueo de Postgres lo garantiza aunque
   dos tareas arranquen a la vez.
8. **Conexión**: el importador usa la clave de servicio desde el panel; por lotes, el viaje por HTTP
   de Supabase basta. Si al medir el tiempo de red domina, conexión directa a Postgres por el
   agrupador de conexiones de Supabase (en modo transacción). Decisión tras medir.
9. **Medición que hace dev-agent en el paso 11** (PENDIENTES §14): filas por segundo con el feed real
   más grande. Regla: si `filas del feed ÷ filas por segundo` pasa de 700 s, ya está cubierto por el
   punto 6 (no hay que cambiar nada); si pasa de 4 ejecuciones (1 hora), revisar filtros y tamaño de
   lote antes de seguir.

### 2.2 Caché y revalidación (web pública)

| Página | Cómo se sirve | Etiquetas que la revalidan | Red de seguridad |
| --- | --- | --- | --- |
| Portada, hubs, filtros fijos, marcas, `/ofertas/`, colecciones, regalos | Estática con regeneración (ISR) | `listing`, `page:{id}`, `query:{id}` | `hours` |
| Ficha `/producto/{slug}/` | Estática con regeneración; se genera en la primera visita (no todas en la compilación) | `product:{id}`, `page:{id}` | `hours` |
| Guía sin productos, legales, "Cómo elegimos" | Estática | `page:{id}` | `days` |
| Listado con `?filtros`, `?orden`, `?pagina=2`, `/buscar/`, `/comparar/`, resultado del asistente | Dinámica (depende de la URL); los **datos** se cachean por combinación de parámetros con `hours` y las mismas etiquetas | `listing` | `hours` |
| Sitemaps | Estáticos con regeneración | `sitemap` | `days` |
| `/ir/` | Dinámica, redirección inmediata, registro con `after()` | — | — |
| Vista previa del panel | Dinámica (`draftMode`), nunca cacheada | — | — |

- Revalidar con el perfil `max` (documentación de `revalidateTag` en Next 16: se sigue sirviendo lo
  anterior mientras se regenera, sin espera para el visitante). En Next 16 la forma de un solo
  argumento `revalidateTag(tag)` está obsoleta: usar `revalidateTag(tag, 'max')`.
- Tras cada feed: **una** llamada a `api/revalidate` con `listing` + `product:{id}` de los productos
  cuyo resumen cambió + `query:{id}` de las consultas cuyo recuento cambió. Con un feed cada 15 min,
  `listing` se revalida como mucho cada 15 min; las páginas solo se regeneran cuando alguien las
  visita.
- Compilación: se generan por adelantado solo portada, hubs y páginas de servicio; el resto en la
  primera visita. La compilación no crece con el catálogo.
- Si dev-agent usa Cache Components de Next 16 (`'use cache'`, `cacheLife`, `cacheTag`) o la forma
  clásica (`revalidate` por ruta + etiquetas en las consultas): mismo esquema, lo decide al montar el
  esqueleto y lo anota en ARCHITECTURE.md §6.
- Coste de regeneraciones e imágenes en Vercel: **por comprobar** en la página de precios de Vercel
  (sin acceso desde esta sesión) y en el panel de uso tras el primer mes.

### 2.3 Índices que se piden en las migraciones

| Tabla | Índice | Para qué |
| --- | --- | --- |
| `page_translations` | único `(locale, path)` | Resolver cada URL pública (en cada página no cacheada) |
| `redirects` | único `(from_path)` | Buscar redirección antes del 404 |
| `content_revisions` | único parcial `(page_translation_id) WHERE status = 'published'`; `(page_translation_id, status)` | Leer la publicada; garantiza "como máximo una publicada" |
| `products` | `(type_id, status)`, `(brand_id)`, `(model_id)`, `(primary_category_id)`; GIN sobre el `tsvector` de búsqueda | Listados, secciones de marca, guía de modelo, búsqueda |
| `product_categories` | clave `(category_id, product_id)` + `(product_id)` | Listados por categoría y "También está en" |
| `product_attribute_values` | `(attribute_id, value, product_id)`, `(product_id)` | Filtros y ficha |
| `variants` | `(gtin)`, `(asin)`, `(mpn)` (parciales, donde no es nulo), `(product_id)` | Cruce en cascada por lotes |
| `offers` | único `(feed_id, store_ref)`; `(product_id)`; `(feed_id, last_seen_at)`; `(checked_at)` | Insertar o actualizar por lote, ficha, marcar desaparecidas, tarea de umbrales |
| `offer_price_history` | `(offer_id, seen_at DESC)` | Regla de oferta (30 días) |
| `product_price_summary` | `(from_price_cents)`, `(is_deal, discount_pct DESC)`, `(next_status_change_at)` | Orden por precio, `/ofertas/`, tarea horaria |
| `product_queries` | — (pocas filas) | — |
| `page_links` | `(to_page_id, locale)`, `(from_page_id)` | Enlaces entrantes y huérfanas |
| `review_queue` | `(status, kind, priority, due_at)`, `(assigned_to, status)` | Cola y "lo mío" |
| `change_log` | `(entity, entity_id, created_at DESC)`, `(batch_id)`, `(created_at DESC)` | Historial de una cosa, deshacer por lote, Registro |
| `import_runs` | `(feed_id, started_at DESC)`; único parcial `(feed_id) WHERE status = 'running'` | Resumen y una ejecución a la vez |
| `seo_keywords` | único `(locale, phrase)` (ya en el esquema), `(page_id)` | Choques y huecos |
| `bestseller_rankings` | `(type_id, captured_at DESC, position)` | `/mas-vendidos/` |
| `outbound_clicks`, `page_feedback` | BRIN `(created_at)`; `outbound_clicks (offer_id)` | Informes por fecha |

- Permisos por fila (RLS): reglas simples sobre columnas con índice (`status = 'published'`). En las
  del panel que usan el usuario de la sesión, la documentación de Supabase recomienda envolver
  `auth.uid()` en una subconsulta para que se evalúe una vez por consulta y no por fila: **por
  comprobar** en su documentación vigente al escribirlas.
- Cada consulta de la web pide solo las columnas que pinta (ya en ARCHITECTURE.md §4.3), nada de
  `select('*')`.

---

### 3. Rendimiento de carga (Core Web Vitals)

Objetivo en **móvil** (y en escritorio), en el percentil 75 de las visitas reales, como mide Google:
LCP < 2,5 s, INP < 200 ms, CLS < 0,1, TTFB < 0,8 s. En modo [architecture] la columna "Estado" es el
**riesgo** según lo planeado, no una medición.

| Página/pantalla | Superficie | LCP | INP | CLS | TTFB | Estado |
|---|---|---|---|---|---|---|
| Portada (foto a sangre con velo, título grande, carrusel automático) | pública | < 2,5 s | < 200 ms | < 0,1 | < 0,8 s | ⚠️ riesgo: entrada animada del héroe y banner de cookies (ver 4) |
| Listado `/botas-de-futbol/ninos/` (filas, chips, drawers Filtrar/Ordenar) | pública | < 2,5 s | < 200 ms | < 0,1 | < 0,8 s | ✅ si la primera fila lleva imagen sin `lazy` y con medidas |
| Listado con filtros (`?superficie=ag`) | pública | < 2,5 s | < 200 ms | < 0,1 | < 0,8 s | ⚠️ dinámica: depende de región y de `product_price_summary` |
| Ficha (galería en carrusel, tabla de ofertas) | pública | < 2,5 s | < 200 ms | < 0,1 | < 0,8 s | ✅ con la primera foto con `preload` |
| Regalos (foto junto al título en escritorio, ruleta) | pública | < 2,5 s | < 200 ms | < 0,1 | < 0,8 s | ✅ |
| Asistente (4 preguntas en el navegador) | pública | < 2,5 s | < 200 ms | < 0,1 | < 0,8 s | ✅ si la opción elegida se pinta antes de la espera de 250 ms |
| Guía | pública | < 2,5 s | < 200 ms | < 0,1 | < 0,8 s | ✅ |
| `/ir/` (salida a tienda) | pública | — | — | — | < 0,3 s propuesto | ✅ con `after()` |
| Panel: Hoy, Revisar, tablas | admin | < 2,5 s | < 200 ms | < 0,1 | < 0,8 s | ⚠️ todo dinámico: región, paginación y consultas agrupadas |
| Panel: editor de página y de consulta | admin | < 2,5 s | < 200 ms | < 0,1 | — | ⚠️ recuento en vivo y vista previa |

#### 3.1 Presupuestos

**CSS** (verificación pedida, ARCHITECTURE.md §5.2). Medido con Tailwind 4.3.5 y el tema del design
system, minificado:

| Escenario | Clases distintas | Sin comprimir | gzip | brotli |
| --- | --- | --- | --- | --- |
| Base de Tailwind (reinicio de estilos y variables) sin ninguna clase | 0 | 5,4 KB | 1,9 KB | 1,6 KB |
| Button, IconButton, SiteHeader, ProductRow, Carousel, Drawer, Tag, TextField, Checkbox, pie, bloque con foto, migas, título | 190 | 20,3 KB | 5,3 KB | 4,7 KB |
| Web completa, estimación media | ~400 | 44,1 KB | 8,4 KB | 7,3 KB |
| Web completa, estimación alta | ~700 | 60,6 KB | 10,5 KB | 8,7 KB |
| Caso extremo (cada token con cada propiedad y punto de corte) | ~2.070 | 138,8 KB | 19,6 KB | 12,2 KB |
| Referencia: hoja escrita a mano del boceto hoy (`08-ui-pantallas.html`) | 879 reglas | 90,2 KB (≈ 72 KB minificada) | 19,7 KB (≈ 12,4 KB minificada) | — |

Notas: las cifras de la web completa son estimaciones (clases de prueba elegidas al azar entre las
combinaciones posibles de nuestros tokens), no páginas reales. El boceto ha crecido desde la cifra
de ARCHITECTURE.md (86 KB / 18 KB): hoy mide 90,2 KB / 19,7 KB.

Conclusión:
- **Tailwind v4 cumple el límite comprimido**: lo que viaja por la red (≤ 12 KB gzip) se cumple con
  margen incluso en la estimación alta, y queda **por debajo** de la hoja hecha a mano del boceto.
- **El límite sin comprimir (≤ 50 KB) es el que se alcanza primero**: hacia las 500 clases distintas.
  Ojo: con Tailwind, Next.js genera **una sola hoja para toda la web** (no una por página), así que
  "por página" es en la práctica "para toda la web". Mantener 50 KB obligaría a cambiar de sistema a
  mitad de proyecto por un número que pesa poco en la carga (el navegador analiza 50 o 60 KB de CSS
  en pocos milisegundos; lo que retrasa el pintado es descargarlo, y eso es el comprimido). Pregunta 3.
- **CSS Modules no sería más ligero**: la hoja hecha a mano del mismo diseño ya pesa más que
  Tailwind; CSS Modules solo reparte el peso entre páginas. No se recomienda cambiar.
- **Panel** ≤ 25 KB gzip: realista (comparte tokens y casi todas las clases con la web).
- Aviso para dev-agent: con `--spacing-*: initial`, una clase con un valor que no es token
  (`h-0.5`, `h-px`) **no genera nada y no da error**: el elemento se queda sin esa regla. La regla de
  lint de "solo tokens" debe avisar también de esto.

**JavaScript** (medido con Next.js 16.5 + React 19.3, compilación de producción, sin polyfills
para navegadores antiguos, que los modernos no descargan):

| Página de prueba | JS que descarga | gzip | brotli |
| --- | --- | --- | --- |
| Página sin ningún componente de cliente (solo el framework) | 459 KB | 136,6 KB | 116,1 KB |
| + un drawer con Radix Dialog y 2 iconos Phosphor | 503 KB | 151,6 KB (+15,0) | 129,4 KB (+13,3) |
| + un carrusel propio con avance automático y pausa | 459 KB | 137,1 KB (+0,5) | 116,5 KB (+0,4) |

Presupuesto propuesto (JS total de la página, comprimido con gzip):
- Páginas públicas (portada, listado, ficha, regalos, guía): **≤ 175 KB**, es decir, unos 40 KB nuestros
  sobre la base del framework. Cambio del 07-12-2026: listados y ficha pasan a **≤ 200 KB** (filtros,
  comparar y Elegir talla; la ficha llegó a 174,2 KB). El usuario delegó la decisión.
- Asistente, comparador y "Mi lista" (más interactivas): **≤ 200 KB**.
- Panel: **≤ 350 KB** por pantalla (editor de bloques incluido); sin analítica.
- Más **gtag.js** de Google cuando se cargue (peso **por comprobar** en el paso 16; no ha sido
  posible descargarlo desde esta sesión). No cuenta para el pintado porque se carga después
  (sección 4).

**Fuentes**: un archivo, ≤ 30 KB (medido: 27,3 KB, sección 4).

**Imágenes**: la del LCP en móvil ≤ 60 KB; fotos de producto de una fila ≤ 15 KB cada una (objetivo
de diseño; se comprueba en el paso 16 con fotos reales de feeds).

---

### 4. Problemas de rendimiento de carga

#### 🟠 Altos

- **problema: la entrada animada del héroe retrasaría el LCP de la portada** (pública)
  - dónde ocurre: `08-ui.md` (C-05 "entrada al hacer scroll" y "entrada del héroe"), `Heroe`.
  - por qué es un problema: un elemento que empieza en `opacity: 0` no cuenta como pintado hasta que
    se ve; si el título grande o la foto del héroe entran con fundido, el LCP se retrasa lo que dura
    la animación más lo que tarda en arrancar el JavaScript que la dispara.
  - corrección: lo que se ve en la primera pantalla (héroe, título, primera fila de un listado,
    primera foto de la galería) **no** lleva animación de entrada. C-05 solo para lo que está debajo,
    y con la clase que oculta añadida por JavaScript (`html.js`), para que sin JavaScript o con
    JavaScript lento todo se vea. No afecta a la accesibilidad aprobada (reducir movimiento ya
    las anula).

- **problema: banner de cookies que aparece tarde** (pública)
  - dónde ocurre: `CookieBanner`.
  - por qué es un problema: si el banner lo monta React después de cargar, puede convertirse en el
    elemento más grande pintado en móvil (y pasar a ser el LCP, más tarde que el héroe) o, si empuja
    contenido, sumar CLS.
  - corrección: como en el punto crítico de la sección 2: va en el HTML, posición fija abajo (no
    empuja nada), visible desde el primer pintado gracias al script en línea, y más bajo que el
    héroe (no más de un tercio de la pantalla del móvil) para que no compita como LCP.

- **problema: carga de GA4 y modo de consentimiento** (pública)
  - dónde ocurre: `lib/analytics/gtag.ts`, `consent.ts`.
  - por qué es un problema: en modo avanzado gtag.js se carga en **todas** las visitas (también para
    quien rechaza, que envía avisos sin cookies); si se carga pronto compite con el JavaScript de la
    página y empeora el INP de los primeros segundos.
  - corrección:
    - Valores por defecto del consentimiento (todo `denied`) en un script en línea de pocas líneas
      en el `<head>`, antes de cualquier otra cosa de Google.
    - gtag.js con `next/script`: cuándo, en la pregunta 2 (recomendada: cuando el navegador queda
      libre, `lazyOnload`).
    - En modo básico (`NEXT_PUBLIC_CONSENT_MODE=basic`), gtag.js no se descarga hasta "Aceptar".
    - Los clics a tienda ya se cuentan en nuestro servidor por `/ir/`, sin depender de GA4.
    - Sin Google Tag Manager (ya decidido). Solo dominios de Google necesarios en la política de
      seguridad de contenidos (security-agent, paso 13).

- **problema: configuración de imágenes por defecto de Next.js** (pública y panel)
  - dónde ocurre: `next.config` de `apps/web`, componentes `ProductImage`, `Heroe`, galería.
  - por qué es un problema: por defecto Next 16.5 sirve solo WebP, cachea las imágenes optimizadas 4 h
    (`minimumCacheTTL: 14400`) y genera hasta 15 anchos distintos (8 de pantalla + 7 de imagen). Con
    miles de fotos de feeds, cada combinación nueva es una transformación que se cobra y una primera
    visita más lenta.
  - corrección (dev-agent):
    - `formats`: según la pregunta 1 (recomendada: `['image/avif', 'image/webp']`).
    - `minimumCacheTTL`: 31 días (`2678400`). La documentación avisa de que no hay forma de
      invalidar esa caché; las fotos de feeds y de banco no cambian sin cambiar de URL o de archivo.
    - `deviceSizes` e `imageSizes`: solo los anchos que usa el diseño (ancho real de cada hueco a 1x
      y 2x, medido en el boceto por dev-agent). Menos anchos = más aciertos de caché.
    - `qualities`: obligatorio en Next 16; `[60, 75]` (60 para fotos de banco bajo velo oscuro,
      75 para producto).
    - `remotePatterns`: solo los dominios de imágenes de cada red de afiliación, uno a uno.
    - Fotos de banco: importación estática (llevan huella en el nombre y caché permanente). Las 5
      fotos elegidas ya miden 1600 px de lado mayor y 120-255 KB: tamaño correcto como original; no
      subir originales mayores de 2560 px.
    - Imagen del LCP (foto del héroe, primera foto de la ficha): `preload` (en Next 16 `priority`
      está obsoleto), `sizes` correcto y sin `lazy`. Solo **una** imagen con `preload` por página.
    - Primera fila de un listado: `loading="eager"` y `fetchPriority="high"` en la primera imagen;
      el resto, `lazy` (por defecto).
    - Siempre `width` y `height` (o hueco con proporción fija): fotos de producto con
      `object-fit: contain` en su hueco cuadrado, sin recortar.
    - Marcador mientras carga: color de fondo (`--color-photo-placeholder` en fotos, `#F2F2F2` en
      producto), no el desenfoque automático (añade bytes al HTML y no se ve bajo el velo).
  - **Amazon**: imágenes servidas desde Amazon, sin pasar por el optimizador (`unoptimized`), con
    `width`/`height` y `lazy` como las demás. Si las condiciones de Amazon permiten pedir un tamaño
    concreto en la URL de la imagen (para no descargar una foto grande en un hueco de fila): **por
    comprobar** en el acuerdo de Amazon Afiliados antes de hacerlo.

#### 🟡 Medios

- **Fuentes** (pública y panel). Medido en los archivos reales de Google Fonts:
  - Plus Jakarta Sans es una **fuente variable** (eje de grosor 200-800). Google sirve el mismo
    archivo pidas un grosor o cinco: subconjunto latino **27,3 KB** (latin-ext 21,7 KB, vietnamita
    8,4 KB, cirílico 1,7 KB). Una versión estática pesa unos 12,2 KB **por grosor**: con 300, 400,
    500 y 600 serían unos 49 KB. **Recomendación: la variable**, un solo archivo.
  - Grosor máximo 600 (respuesta A del usuario al design system, ya aplicada): con la fuente
    variable no cambia el peso (limitar el archivo a 300-600 lo deja en 25,5 KB, 1,8 KB menos, sin
    que valga la pena hacerlo a mano). En `next/font`, `weight: '300 600'` como rango, o sin
    `weight` (la documentación lo permite en fuentes variables).
  - **Solo el subconjunto `latin`**: ya incluye ñ, á é í ó ú, ü, ¿ ¡, €, la ç y el punto volado del
    catalán (comprobado en el archivo), y las cifras tabulares (`tnum`) de los precios. `latin-ext`
    solo haría falta para nombres propios con letras de Europa del Este (p. ej. en páginas de
    jugador); el navegador solo descarga un subconjunto si la página usa una de sus letras, pero
    `next/font` precarga todos los que se le declaren: declarar solo `latin`.
  - `display: 'swap'` (valor por defecto) y ajuste de métricas del respaldo (`adjustFontFallback`,
    activo por defecto) para que el cambio de fuente no mueva el texto (CLS). Precarga: la que hace
    `next/font` (un archivo). Autoalojada por `next/font`: ninguna conexión a Google Fonts en la
    web publicada (el boceto sí la usa; no copiar sus `<link>`).
- **Drawers** (pública): el menú y el buscador están en todas las páginas en móvil, así que el código
  del drawer viaja en todas. Radix Dialog añade 15 KB gzip medidos. Dos opciones que dev-agent
  valora con accessibility-agent: (a) mantener Radix (ya en el design system, cabe en el
  presupuesto); (b) el elemento nativo `<dialog>` con `showModal()`, que ya trae foco dentro,
  Escape y fondo inerte, con unos pocos cientos de bytes nuestros para devolver el foco. No es
  bloqueante: con (a) se cumple el presupuesto.
- **Islas de cliente** (pública): solo son de cliente los controles: botón de Guardar, Compartir,
  controles del carrusel, drawers, chips de filtros, asistente, ruleta, banner. El carrusel es CSS
  (`scroll-snap`) con el contenido pintado en el servidor; su JavaScript solo mueve, cuenta la
  posición y pausa (0,5 KB medidos). El automático se para cuando no está en pantalla
  (`IntersectionObserver`) y con la pestaña oculta. Los iconos se pintan en el servidor y se pasan
  ya hechos a las islas (un icono dentro de un componente de cliente añade JavaScript).
- **Textos de interfaz en el navegador** (pública): `next-intl` no debe mandar `es.json` entero a
  todas las páginas; cada isla recibe solo los textos que usa.
- **Tamaño del HTML** (pública): Next.js repite en el HTML los datos que reciben los componentes de
  cliente. A las islas se les pasa lo mínimo (id, nombre, precio), nunca el producto completo.
- **Asistente** (pública, INP): la opción elegida se pinta en el mismo toque; la espera de 250 ms
  del design system va después del pintado (si va antes, cuenta como lentitud en INP). Las 4
  preguntas cambian en el navegador sin pedir nada al servidor.

#### 🔵 Bajos

- Iconos repetidos en cada fila (corazón, información): bytes de SVG repetidos en el HTML. Si una
  página pasa de 50 filas, valorar un sprite SVG con `<use>`.
- Imagen para compartir (`opengraph-image.tsx`): generada y cacheada; no afecta a la carga de la
  página.
- Panel: el editor de bloques reordena con botones subir/bajar (accesible y sin librería de
  arrastrar); si se añade arrastrar, librería ligera y cargada solo en el editor.

---

### 5. Herramientas usadas en esta auditoría

- Tailwind CSS 4.3.5 (CLI) con el tema de `06-design-system.md` §9.3: peso del CSS en 6 escenarios.
- Next.js 16.5.0 + React 19.3.1, compilación de producción de una app de prueba: JavaScript del
  framework, de Radix Dialog 1.3.2 + Phosphor 2.1.10 y de un carrusel propio.
- Documentación de Next.js 16.5 incluida en el paquete (`next/image`, `next/font`, `next/script`,
  `after`, `cacheLife`, `revalidateTag`) y código del optimizador de imágenes (ajustes de AVIF).
- Google Fonts (archivos reales de Plus Jakarta Sans) y fontTools: tamaño por subconjunto, ejes,
  caracteres y funciones tipográficas.
- sharp (la librería que usa Next.js) con los ajustes de Next.js: AVIF frente a WebP en las 5 fotos
  de banco a 640, 1080 y 1600 px.
- Python (gzip) y Node (gzip y brotli): pesos comprimidos.
- Sin acceso desde esta sesión: nextjs.org, vercel.com y googletagmanager.com (marcado "por
  comprobar" donde hacía falta).
- Para el paso 16: PageSpeed Insights (o Lighthouse en ventana de incógnito, sin extensiones) en los
  modos Navegación, Periodo (abrir drawers, asistente, ruleta) e Instantánea; WebPageTest con móvil
  y red lenta; `EXPLAIN ANALYZE` de las consultas de listado, consultas guardadas y sitemaps;
  analizador de paquetes de Next.js; datos de campo de Vercel Speed Insights o CrUX cuando haya
  tráfico.

**AVIF frente a WebP en nuestras fotos** (medido, ajustes de Next.js: WebP calidad 75, AVIF calidad
equivalente 47 y esfuerzo 3):

| Foto | 640 px WebP → AVIF | 1080 px WebP → AVIF | 1600 px WebP → AVIF |
| --- | --- | --- | --- |
| 101 (cabecera de portada) | 20,0 → 13,2 KB | 39,6 → 26,4 KB | 67,1 → 49,1 KB |
| 102 (asistente) | 48,8 → 29,8 KB | 104,1 → 71,5 KB | (no se amplía) |
| 103 (por tipo de producto) | 23,5 → 14,1 KB | 51,8 → 31,2 KB | 90,0 → 59,4 KB |
| 120 (regalos) | 51,5 → 28,3 KB | 108,8 → 59,4 KB | 175,6 → 108,3 KB |
| 125 (cómo elegimos) | 22,0 → 13,4 KB | 46,2 → 28,5 KB | 82,3 → 57,3 KB |

AVIF pesa de media un **36 % menos** (entre 27 % y 45 %) y tarda unas **5 veces más** en generarse
(solo la primera vez de cada tamaño; luego se sirve de la caché). La documentación de Next.js habla
de "un 20 % menos y un 50 % más de tiempo" en general; en nuestras fotos (acción, césped, mucho
detalle) la ganancia es mayor. Vercel puede usar su propio servicio con otros ajustes: los
porcentajes en Vercel, **por comprobar** en el paso 16. Lo de que Decathlon usa AVIF no se ha podido
comprobar desde esta sesión. Fotos de producto de los feeds: sin muestras todavía (fondos blancos y
tamaños pequeños suelen ganar menos), se mide en el paso 16.

---

### 6. Correcciones prioritarias

1. Consentimiento de cookies decidido en el navegador; ninguna página pública lee cookies o
   cabeceras en el servidor (si no, toda la web queda sin caché).
2. Recuentos de consultas guardadas guardados (`product_queries.last_count`) y leídos por
   indexación, sitemaps y panel.
3. Importador en flujo, por lotes de 500, con cruce en memoria, una escritura por lote y
   continuación entre ejecuciones (sección 2.1).
4. Tabla `product_price_summary` alimentada desde las vistas de precio válido y oferta + tarea horaria
   de umbrales + revalidación por etiquetas (secciones 2 y 2.2).
5. Supabase y funciones de Vercel en la misma región de la UE.
6. Redirecciones fuera de `proxy.ts`; `/ir/` con `after()`.
7. Índices de la sección 2.3 en las migraciones.
8. Sin animación de entrada en lo que se ve al cargar; banner fijo y visible desde el primer pintado;
   GA4 cargado tarde (pregunta 2).
9. Configuración de `next/image` (formatos según la pregunta 1, caché de 31 días, anchos del diseño,
   `qualities`, una sola imagen con `preload`).
10. Fuente variable, solo `latin`, un archivo de 27 KB.
11. Presupuestos de CSS (pregunta 3) y JS en la integración continua: la compilación falla si el CSS
    comprimido pasa de 12 KB o el JS de una página pública de 175 KB gzip (comprobación propia en
    `scripts/`, apuntada para dev-agent y testing-agent).

---

## Aplazado (apuntado en `docs/PENDIENTES.md` §14)

- Medir en el paso 16 con páginas reales: CSS, JS por página, gtag.js, LCP/INP/CLS/TTFB en móvil, y
  AVIF frente a WebP con fotos reales de feeds y con el servicio de Vercel.
- Elegir región de Supabase y de las funciones de Vercel al crearlos (misma ciudad de la UE).
- Comprobar precios de Vercel (transformaciones de imagen, regeneraciones) tras el primer mes.
- Comprobar si Amazon permite pedir un tamaño concreto de imagen en la URL.
- Comprobar la recomendación de Supabase sobre `auth.uid()` en los permisos por fila.
- Decidir con accessibility-agent Radix Dialog o `<dialog>` nativo.
- Columna JSON de filtros con índice GIN y `pg_trgm` en la búsqueda: solo si la medición lo pide.

---

## Preguntas para el usuario

**1. ¿En qué formato servimos las fotos (las de banco y las de los feeds)?**
Contexto: preguntaste si AVIF es mejor que WebP. Lo hemos medido con nuestras 5 fotos de banco y los
mismos ajustes que usa Next.js: AVIF pesa de media un 36 % menos (la foto de la portada en un móvil
baja de 40 KB a 26 KB), pero tarda unas 5 veces más en generarse la primera vez que se pide cada
tamaño (después se sirve guardada) y ocupa el doble de caché, porque se guardan las dos versiones.
Los navegadores que no entienden AVIF reciben WebP. Las fotos de Amazon no cambian: se sirven desde
Amazon tal cual. El coste exacto en Vercel está por comprobar (se revisa tras el primer mes y volver
atrás es cambiar una línea).
- **A) [recomendada]** AVIF con WebP de respaldo en todas las fotos que optimizamos (banco y feeds).
  Páginas más ligeras en el móvil, que es donde más se nota.
- B) Solo WebP (lo que hace Next.js por defecto). Más simple y algo más barato en Vercel, pero fotos
  más pesadas.

**2. ¿Cuándo se carga Google Analytics?**
Contexto: GA4 va con banner propio y modo avanzado (pendiente de la revisión legal). Su script hay
que descargarlo y ejecutarlo en el móvil, y si se carga pronto compite con la página y la hace
responder más lento a los primeros toques (Google lo mide y cuenta para el posicionamiento). Los
clics a las tiendas, la métrica principal, ya se cuentan en nuestro servidor sin depender de GA4.
- **A) [recomendada]** Cuando el navegador queda libre, después de cargar la página. Las visitas que
  se van en el primer segundo o dos pueden no contarse en GA4, pero la página va más fluida.
- B) En cuanto la página es interactiva. Cuenta casi todas las visitas, pero pesa en los primeros
  segundos de uso en el móvil.

**3. ¿Qué límite de CSS manda para seguir con Tailwind?**
Contexto: pusiste como condición que Tailwind "no cargue demasiado". Se fijaron dos límites: 12 KB
comprimido (lo que se descarga) y 50 KB sin comprimir. Medido con nuestro tema: la web completa
quedaría entre 8 y 11 KB comprimido (cumple con margen y pesa menos que la hoja hecha a mano del
boceto, 12 KB), pero entre 44 y 61 KB sin comprimir. Lo que retrasa la carga es lo que se descarga;
analizar 10 KB más de CSS sin comprimir cuesta milisegundos. Cambiar a CSS Modules no aligeraría la
web: la misma hoja escrita a mano ya pesa más.
- **A) [recomendada]** Manda el límite comprimido (12 KB): si se pasa, se revisa y se corrige; los
  50 KB sin comprimir quedan como aviso para revisar clases que sobran, no como motivo para cambiar
  de sistema.
- B) Los dos límites son estrictos: si pasa de 50 KB sin comprimir, se cambia a CSS Modules.

## Validación del usuario (06-12-2026)

| Pregunta | Respuesta literal | Decisión |
| --- | --- | --- |
| 1. Formato de fotos | "webp" | B: solo WebP (lo que hace Next.js por defecto). AVIF descartado por ahora. |
| 2. Cuándo carga GA4 | "despues de la primera interaccion y despues de lo que tarde en cargar la pagina" | GA4 se carga tras la primera interacción (toque, scroll, tecla) y nunca antes de que la página haya terminado de cargar. Consecuencia: las visitas que se van sin interactuar no se cuentan en GA4 (los clics a tienda siguen contándose en el servidor). |
| 3. Límite de CSS | "a" | A: manda el límite comprimido (12 KB); los 50 KB sin comprimir son un aviso para revisar clases sobrantes. |

Pasos 9 y 10 cerrados (06-12-2026). Usuario, a "¿Cómo empezamos el paso 11?": "a" → esqueleto del
proyecto y primeras pantallas del boceto con productos de ejemplo, sin cuentas todavía.
