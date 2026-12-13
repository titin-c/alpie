# 13 · Auditoría de seguridad (security-agent)

Fecha: 13-12-2026. Commit auditado: `66e0e4a` (main). Modo: solo informe; no se ha cambiado código.

Alcance: web pública (`apps/web`), paquetes (`packages/*`), migraciones y funciones de Supabase
(`supabase/`), scripts (`scripts/`), CI (`.github/workflows/ci.yml`) y el esqueleto del panel
(`apps/panel`, hoy solo la pantalla de entrada; el panel real está sin programar).

Cómo se ha comprobado (no solo leyendo):

- Base de datos: se aplicaron las migraciones y el seed en un Postgres local de usar y tirar (con la
  imitación de roles de Supabase de `scripts/db/supabase-stubs.sql`) y se probaron lecturas,
  escrituras y llamadas a funciones **como el rol `anon`** (el de la clave pública). La base se borró
  al acabar.
- Web: se arrancó la compilación existente (`next start`, datos de ejemplo) y se probaron cabeceras,
  redirecciones con `//`, `\` y `%2F`, rutas con codificación rota y XSS reflejado en `/buscar/` y
  `/comparar/`. El servidor se paró al acabar.
- Dependencias: `pnpm audit` el 13-12-2026.
- Secretos: búsqueda por patrones en todo el historial de git (todas las ramas) y en los archivos
  añadidos alguna vez.

Lo que **no** se ha podido comprobar (se dice en cada hallazgo): el proyecto de Vercel (comando de
compilación configurado, cabeceras que añade Vercel, cortafuegos), el proyecto real de Supabase (no
existe aún: hoy la web usa datos de ejemplo), `/ir/` con una oferta real (con datos de ejemplo siempre
da 404) y la documentación en línea de Supabase (el dominio no está permitido en esta sesión).

---

## 1. Estado general

**⚠️ Aprobado con cambios.** No hay ninguna vulnerabilidad crítica ni secretos en el repositorio. Antes
del lanzamiento hay que poner las cabeceras de seguridad, fijar el comando de compilación para que el
bloqueo legal no se pueda saltar y cerrar el hueco de la frase de Amazon en tiempo de ejecución.

## 2. Checklist recorrida

| Área | Resultado | Notas |
| --- | --- | --- |
| Secretos y credenciales | ✅ | Ninguno en el código ni en el historial. Solo había una URL de Postgres local de la CI con usuario y clave de ejemplo (ya retirada en e30ebd5; no es un secreto real). `.gitignore` cubre `.env` y `.env.*`; los `.env.example` solo llevan nombres. La clave de servicio no aparece en ningún sitio. |
| Autenticación y sesión | no aplica (web) / ⚠️ (panel) | La web pública no tiene cuentas. El panel falla cerrado (nadie entra), pero su `proxy.ts` deja fuera cualquier ruta con un punto: M-4. |
| Autorización (IDOR) | ⚠️ | Sin IDOR explotable en la web. Permisos por fila: todas las tablas con RLS y sin escritura pública salvo `outbound_clicks`. Las funciones `security definer` saltan la RLS (F-08, confirmado): M-1. Columnas que revelan quién del equipo hace qué: M-3. |
| Validación de inputs | ⚠️ | Filtros, orden, tandas, ids del comparador (máx. 3, 64 caracteres), `desde` del comparador (patrón de ruta estricto) y `q` (80 caracteres) bien validados. Rutas con codificación rota dan 500: B-1. |
| XSS | ✅ | JSON-LD: todo pasa por `serializeGraph` (escapa `<`) y hay prueba. Buscador y comparador: probado con `<script>`, sale escapado. Script del banner: solo constantes y el ID de GA4 validado con `^G-[A-Z0-9]+$`. URLs de la base sin validar esquema: B-5. |
| APIs externas y claves | ✅ | La web solo usa la clave pública de Supabase y solo en el servidor (ningún componente de cliente la importa). No hay APIs de pago. GA4 no se carga sin aceptar (comprobado en el HTML: no hay `<script>` de Google). |
| Dependencias | ✅ | `pnpm audit` (13-12-2026): 0 vulnerabilidades en 458 paquetes. Versiones fijadas en el lockfile (Next 16.5.0, React 19.3.1). Falta en la CI: B-4. |
| Cabeceras HTTP | ❌ | La web no envía CSP, `X-Content-Type-Options`, `frame-ancestors`/`X-Frame-Options`, `Referrer-Policy` ni `Permissions-Policy` (comprobado). El panel solo envía `X-Robots-Tag`: A-1. |
| Manejo de errores / logging | ✅ | Las páginas de error no muestran el mensaje del error. Los registros no llevan secretos ni datos personales (id de oferta y ruta). |
| Subida de archivos | no aplica | No hay subida de archivos (llegará con el panel; ver "Requisitos para lo que falta"). |
| Bloqueos de producción (legal y Amazon) | ⚠️ | Funcionan como están escritos, pero el legal depende de un comando que el repositorio no fija (A-3) y el de Amazon solo mira en la compilación (A-2). |

---

## 3. Hallazgos

Orden: crítico, alto, medio, bajo. "Bloquea el lanzamiento" = no publicar la web en producción
(dominio real, indexable) sin arreglarlo.

### Críticos

Ninguno.

### Altos

#### A-1. Sin cabeceras de seguridad ni política de seguridad de contenidos (CSP)

- **Dónde**: `apps/web/next.config.ts:13-38` (no hay `headers()`); `apps/panel/next.config.ts:10-12`
  (solo `X-Robots-Tag`). Comprobado con `curl -I` sobre la compilación: la portada solo devuelve
  cabeceras de caché y `x-robots-tag`.
- **Escenario de ataque**: (1) otra web mete la nuestra en un `<iframe>` invisible y engaña al
  visitante para que pulse "Ver en la tienda" (clickjacking; infla clics y puede parecer fraude de
  clics a la red de afiliación). Con el panel, lo mismo sobre "Publicar" o "Aprobar". (2) Si algún día
  se cuela HTML en un texto (un feed, un bloque del panel), sin CSP el navegador ejecuta cualquier
  script de cualquier dominio. (3) Sin `nosniff`, un navegador puede interpretar como script una
  respuesta que no lo es.
- **Arreglo propuesto**: `async headers()` en `apps/web/next.config.ts` para `/:path*` con:
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin` (no usar `no-referrer`: `/ir/` lee la ruta de
    origen del `Referer` del mismo dominio para `outbound_clicks.page_path`)
  - `X-Frame-Options: DENY` y en la CSP `frame-ancestors 'none'`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(), browsing-topics=()`
  - CSP. La web es estática y cacheada y Next mete ~80 scripts en línea por página (comprobado en la
    portada: 81 `<script>` sin `src`), así que una CSP con nonce obligaría a pintar cada página al
    pedirla (sin caché de CDN). Propuesta compatible con la caché (pregunta 3):
    `default-src 'self'; script-src 'self' 'unsafe-inline' https://*.googletagmanager.com;
    connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com
    https://*.googletagmanager.com; img-src 'self' data: https://*.google-analytics.com
    https://*.googletagmanager.com; style-src 'self' 'unsafe-inline'; font-src 'self';
    object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none';
    upgrade-insecure-requests`. Los dominios de Google son los de su guía de CSP para GA4 tal como la
    conozco: **comprobarlos con la guía vigente de Google** antes de activarla. Añadir a `img-src`
    cada dominio de imágenes de red de afiliación y de Amazon a la vez que se añade a
    `images.remotePatterns`. Primero 1-2 semanas como `Content-Security-Policy-Report-Only` en la
    vista previa con GA4 aceptado, y después en modo normal.
  - HSTS: Vercel la suele añadir en sus dominios; **no comprobado** en este proyecto. Si en el primer
    despliegue no aparece `Strict-Transport-Security`, añadir
    `max-age=63072000; includeSubDomains` (sin `preload` hasta decidirlo).
  - Panel: las mismas, con `frame-ancestors 'none'` y CSP sin Google (el panel no lleva analítica).
  - Una prueba e2e que compruebe que las cabeceras están en la portada, una ficha y `/ir/`.
- **Bloquea el lanzamiento**: **sí** (las cabeceras básicas y la CSP al menos en modo informe).

#### A-2. La frase de Amazon solo se vigila al compilar; en marcha, solo se anota un error

- **Dónde**: `scripts/check-amazon-disclosure.mjs:27-53` (corre antes de `next build`:
  `apps/web/package.json`, script `build`); `apps/web/src/lib/data/amazon-disclosure-guard.ts:36-39`
  (en ejecución, `reportAmazonDisclosure` solo hace `console.error` y devuelve los datos tal cual).
- **Escenario (error, no ataque)**: la web se compila sin ofertas de Amazon (el aviso pasa). Después,
  el importador o el panel publican ofertas de Amazon (eso no recompila la web: las páginas se
  regeneran con `revalidate`). La web las enseña sin la frase obligatoria hasta la siguiente
  compilación; el único rastro es una línea en el registro de Vercel que nadie mira. Es justo el
  olvido que el usuario pidió evitar ("yo no me acordaré") y un incumplimiento del acuerdo de Amazon
  Afiliados (motivo de baja).
- **Arreglo propuesto** (pregunta 2): en `amazon-disclosure-guard.ts`, si `needsAmazonDisclosure`
  es verdadero, **quitar** las ofertas reales de Amazon de los datos que se pintan (no solo anotar), y
  además impedirlo en la base: un disparador en `offers` (o en el cambio de `products.status`) que
  rechace publicar una oferta de una tienda `network = 'amazon'` no de ejemplo mientras un ajuste
  `settings['amazon.associates_enrolled']` sea falso. La bandera de `brand.ts` y ese ajuste se cambian
  a la vez el día del alta (anotarlo en CLAUDE.md).
- **Bloquea el lanzamiento**: no mientras no haya ofertas de Amazon; **sí antes de cargar la primera
  oferta real de Amazon**.

#### A-3. El bloqueo legal de producción depende de un comando que el repositorio no fija

- **Dónde**: `apps/web/package.json` (script `build` = aviso de Amazon + `next build` +
  `check-legal.mjs`); `apps/web/vercel.json:1-4` (solo `regions`, sin `buildCommand`);
  `scripts/check-legal.mjs:16` (solo falla con `VERCEL_ENV === 'production'`).
- **Escenario (error, no ataque)**: alguien pone en el proyecto de Vercel un comando de compilación
  propio (`next build`, `pnpm --filter @repo/web exec next build`…) o cambia el directorio raíz o el
  framework; Vercel ya no ejecuta el script `build` del `package.json` y se publica producción con
  "[Titular]", "[NIF]" y los textos "Relleno" (incumple la LSSI). Lo mismo con el aviso de Amazon.
  **No he podido comprobar** qué comando tiene hoy el proyecto de Vercel, ni si "Promote to
  Production" de una vista previa recompila (si no recompila, se publicaría el HTML de una vista previa,
  que solo avisa).
- **Arreglo propuesto**:
  1. Fijar en `apps/web/vercel.json` `"buildCommand": "pnpm run build"` (el comando de compilación de
     `vercel.json` prevalece sobre el del panel de Vercel), y una prueba en Vitest que lea ese archivo
     y exija que el script `build` contiene `check-amazon-disclosure.mjs` y `check-legal.mjs`.
  2. En Vercel, no usar "Promote to Production" desde vistas previas para la web (o comprobar que
     recompila) y anotarlo en `docs/APRENDIZAJE.md`.
  3. Endurecer `check-legal.mjs:33`: el hueco se detecta con una expresión que exige que `[` vaya justo
     después de la etiqueta; si el marcado cambia, deja de encontrarlo sin avisar. Contar el atributo
     `data-legal-pending=` (como ya se hace con `data-legal-placeholder=`).
  4. Doble red: que la propia página legal, en producción, no se pueda generar con huecos (lanzar un
     error en `generateStaticParams`/en la página si `env.isProduction` y falta un dato de `holder`).
- **Bloquea el lanzamiento**: **sí** (el punto 1 es una línea).

### Medios

#### M-1. F-08: funciones `security definer` llamables con la clave pública

- **Dónde**: `supabase/migrations/20261206000400_rls.sql:36-39` (`is_visible_product`),
  `20261206000200_offers.sql:85-91` (`price_thresholds`), `20261206000500_deal_rule.sql:22-42`
  (`offer_previous_low`) y `:44-47` (`deal_min_discount_pct`). Todas en `public`, que la API de
  Supabase expone en `/rest/v1/rpc/…`.
- **Comprobado**: como `anon`, con un producto en borrador y su oferta, `select * from
  offer_previous_low('<id de esa oferta>')` devolvió su precio anterior y la fecha del cambio, aunque
  la tabla `offers` no deja ver esa oferta (0 filas). `price_thresholds()` devuelve los umbrales (24 y
  168 h). Las vistas (`offer_price_status`, `offer_deal_status`, `page_indexability`) sí respetan la
  RLS (0 filas de la oferta en borrador).
- **Escenario de ataque**: quien conozca el id de una oferta de un producto no publicado (por ejemplo,
  de un producto retirado cuyo id vio antes en `/ir/{id}/`) puede leer su historial reciente de precio.
  Impacto bajo (los ids son uuid aleatorios), pero es una puerta lateral a la RLS que crecerá con cada
  función nueva.
- **Arreglo propuesto**: el `revoke execute … from anon` de 12-testing **rompería la web**: las vistas
  `security_invoker` y las políticas que usan estas funciones se ejecutan como `anon`, que necesita
  permiso de ejecución. Lo correcto es sacarlas del esquema expuesto: crear `create schema private;`,
  `grant usage on schema private to anon, authenticated;`, mover las cuatro funciones
  (`alter function public.x(...) set schema private;`) y actualizar las vistas y políticas que las
  llaman. `anon` las sigue ejecutando dentro de vistas y políticas, pero ya no hay `/rpc/` para ellas.
  Añadir a `supabase/tests/03_rls.sql` una prueba que liste las funciones `prosecdef` de `public` y
  falle si alguna es ejecutable por `anon` (hoy solo `refresh_product_price_summary` está protegida).
  Regla para el futuro: toda función `security definer` nueva va en `private` o con `revoke`.
- **Bloquea el lanzamiento**: no; hacerlo antes de cargar datos reales en Supabase.

#### M-2. `/ir/`: clics inflables, ruta inventable y riesgo de "cookie stuffing"

- **Dónde**: `apps/web/src/app/go/[offerId]/route.ts:15-35`; `packages/db/src/queries/outbound.ts:33-40`;
  política `public_insert` en `supabase/migrations/20261207000200_outbound_clicks.sql:21-29`.
- **Comprobado**: como `anon` se inserta un clic con cualquier `page_path` (`'/cualquier-cosa-inventada'`)
  para una oferta publicada; para una oferta de producto en borrador lo rechaza (bien).
  `ARCHITECTURE.md` §5.7 dice que la web escribe "solo a través de funciones SQL limitadas"; el código
  da permiso de `insert` directo sobre la tabla.
- **Escenarios de ataque**:
  1. Inflado de la métrica principal de los 3 primeros meses: un bucle de `curl` a `/ir/{id}/`, o un
     `POST` directo a la API de Supabase con la clave pública (la clave pública **no es secreta**: el
     panel la usará en el navegador y cualquiera la verá), mete miles de clics falsos y llena la tabla
     sin límite.
  2. Cookie stuffing: otra web pone `<img src="https://{nuestro dominio}/ir/{id}/">` en sus páginas.
     El navegador de sus visitantes sigue la redirección hasta el enlace de afiliado sin que nadie haya
     pulsado nada. Las redes de afiliación y Amazon sancionan esa conducta (hasta la baja), y el titular
     de la cuenta seríamos nosotros. No he podido probarlo de punta a punta (con datos de ejemplo `/ir/`
     da 404), pero el código redirige a cualquier petición `GET` sin mirar cómo llega.
- **Arreglo propuesto** (pregunta 1):
  - En la ruta, antes de buscar la oferta: si el navegador manda `Sec-Fetch-Dest` y no es `document`,
    o `Sec-Fetch-Mode` y no es `navigate`, responder 204 sin redirigir ni contar. Si manda
    `Sec-Fetch-Site: cross-site`, redirigir pero **no** contar el clic (alguien enlazó la salida desde
    fuera).
  - Regla de límite de peticiones en el cortafuegos de Vercel para `/ir/*` (por IP, p. ej. 30 por
    minuto). No comprobado qué ofrece el plan contratado.
  - Sustituir la política de `insert` por una función `private`/`security definer`
    `record_outbound_click(offer_id, page_path)` que valide la ruta (mismo patrón de
    `page_translations.path`) y descarte repeticiones de la misma oferta en pocos segundos; y quitar
    `insert` a `anon` sobre la tabla. No impide el abuso con la clave pública, pero lo acota.
  - En los informes, contar clics únicos por oferta y franja de tiempo, no filas.
- **Bloquea el lanzamiento**: el filtro `Sec-Fetch-*` (unas líneas), **sí antes de poner enlaces de
  afiliado reales**; el resto, no.

#### M-3. La clave pública deja ver quién del equipo escribe, revisa y redirige

- **Dónde**: columnas `author_id`, `reviewed_by` y `agent_run_id` de `content_revisions`
  (`supabase/migrations/20261206000300_pages.sql:106-107`), legibles con la política de
  `20261206000400_rls.sql:61-62`; `redirects.created_by` (`pages.sql:148`), legible por
  `rls.sql:28`; `page_translations.override_reason` (`pages.sql:47`, nota interna) por `rls.sql:59-60`.
- **Escenario**: cualquiera con la clave pública pide
  `/rest/v1/content_revisions?select=author_id,reviewed_by` y cuenta los ids distintos: sabe cuántas
  personas hay en el equipo y quién ha escrito o aprobado cada página. Choca con la regla de CLAUDE.md
  "No revelar cuántas personas forman el equipo ni quién hace qué". Comprobado que `anon` lee esas
  columnas (con el seed, un único autor).
- **Arreglo propuesto** (pregunta 4): permisos por columna:
  `revoke select on public.content_revisions from anon, authenticated;` y
  `grant select (id, page_translation_id, number, seo, blocks, status, publish_at, created_at) on
  public.content_revisions to anon, authenticated;` (ajustar a lo que lea la web); igual en `redirects`
  (sin `created_by`) y `page_translations` (sin `override_reason`). Ojo: `authenticated` será el panel;
  si el panel lee con la sesión del usuario, darle las columnas por su propia política/rol.
- **Bloquea el lanzamiento**: no hoy (no hay datos reales); **sí antes de que el panel guarde
  revisiones reales**.

#### M-4. Panel: el `proxy.ts` no protege rutas con un punto, y la sesión solo se mira ahí

- **Dónde**: `apps/panel/src/proxy.ts:19-21` (`matcher` excluye `.*\..*`) y `:7-10`.
- **Escenario**: hoy no hay nada que proteger (falla cerrado, nadie entra). Cuando existan pantallas,
  cualquier ruta con un punto en un segmento (`/paginas/botas-de-futbol.v2`, `/api/export.csv`,
  `/productos/adidas-x-18.3`) se salta el `proxy.ts` y se sirve sin sesión. Además, comprobar la sesión
  solo en el `proxy` es frágil (Next tuvo en 2025 un fallo que permitía saltarse el middleware con una
  cabecera; la versión instalada, 16.5.0, ya lo trae corregido).
- **Arreglo propuesto**: `matcher` que solo excluya `_next/static`, `_next/image`, `favicon.ico` y
  `robots.txt`; y comprobar la sesión **también** en el layout de `(app)`, en cada Server Action y en
  cada ruta de `api/` (con un `requireUser()` en `apps/panel/src/lib/auth/`), además de los permisos
  por fila para `authenticated`. Una prueba de `proxy.test.ts` con una ruta con punto.
- **Bloquea el lanzamiento**: no (el panel no está programado); **sí antes de abrir el panel**.

### Bajos

- **B-1. Rutas con codificación rota dan 500.** `apps/web/src/app/[locale]/[...path]/page.tsx:60`,
  `guides/[slug]/page.tsx:31,33`, `product/[slug]/page.tsx:28` y
  `api/listing/[locale]/[...path]/route.ts:28` llaman a `decodeURIComponent` sin protegerlo.
  Comprobado: `/producto/%E0%A4%A/`, `/botas-de-futbol/%E0%A4%A/` y `/api/listing/es/%E0%A4%A/`
  devuelven 500. Un rastreador o un bot llena el registro de errores y Google ve 500 en vez de 404.
  Arreglo: una función `safeDecode` (devuelve `null` si falla → `notFound()` o 404), que sirve también
  para F-09 (misma ruta decodificada en la redirección y en la página). No bloquea.
- **B-2. Tablas públicas que enseñan cosas sin publicar.** `rls.sql:57-58`: `pages` se ve con
  `retired_at is null`, también páginas sin ninguna traducción publicada (tipo, padre, entidad de
  páginas aún en preparación). `rls.sql:25-30`: `collections` y `product_queries` con `using (true)`:
  se ven las reglas, `include_ids`/`exclude_ids` y recuentos de colecciones aún no publicadas. Impacto:
  un competidor ve qué landings preparamos. Arreglo: `pages` solo con alguna traducción publicada
  (`exists (select 1 from page_translations t where t.page_id = id and t.published_revision_id is not
  null)`), y `collections`/`product_queries` solo las usadas por una página publicada. No bloquea.
- **B-3. `/ir/` redirige a cualquier `https://` que haya en la base.** `outbound.ts:26` solo exige
  `https://`. Si un feed (es de un tercero) o un error en el panel mete un enlace a otro dominio, la web
  manda a la gente allí con nuestro nombre (no es una redirección abierta desde la URL: probado `//`,
  `\` y `%2F%2F`, todas se quedan en el dominio). Arreglo: campo de dominios permitidos por tienda
  (`stores.allowed_hosts`), validado al importar y en `/ir/`. No bloquea.
- **B-4. CI sin auditoría ni permisos mínimos.** `.github/workflows/ci.yml:9-28`: sin bloque
  `permissions:` (el token recibe lo que diga la configuración del repositorio), acciones fijadas por
  etiqueta (`@v4`) y no por commit, y sin `pnpm audit`. Arreglo: `permissions: contents: read` al
  principio; paso `pnpm audit --prod --audit-level high`; activar Dependabot (o Renovate) para
  dependencias y acciones; fijar las acciones por SHA cuando se active Dependabot. No bloquea.
- **B-5. URLs de la base pintadas sin validar el esquema.** `ProductTemplate.tsx:184`
  (`fact.sourceUrl`) y `brand.socialProfiles` / `sameAs` en el JSON-LD. React 19 ya bloquea
  `javascript:` en `href`, pero conviene no depender de eso: validar `^https?://` al leer de la base en
  `supabaseCatalogSource` (cuando se programe). No bloquea.
- **B-6. Entradas de caché sin límite.** `find-redirect.ts:6-10` guarda 24 h una entrada por cada ruta
  inexistente pedida; `get-search.ts:12-17`, una por búsqueda (hasta 80 caracteres);
  `filter-state.ts:98-106` acepta cualquier `desde` múltiplo de 24. Un bot con rutas o búsquedas
  aleatorias crea entradas sin fin en la caché de datos de Vercel y consultas a Supabase. Arreglo:
  limitar `desde` al total de productos, no cachear la búsqueda de redirección para rutas con forma
  imposible (que no casen con el patrón de `page_translations.path`) y límite por IP en el cortafuegos
  para `/api/` y `/buscar/`. No bloquea.
- **B-7. Enlaces a tienda sin `noopener` explícito.** `OutboundLink.tsx:51-53`:
  `target="_blank" rel="sponsored nofollow"`. Los navegadores actuales ya aplican `noopener` por
  defecto con `_blank`; añadirlo (`rel="sponsored nofollow noopener"`) no afecta al seguimiento de
  afiliación (no es `noreferrer`). No bloquea.
- **B-8. El aviso de Amazon lee la bandera con una expresión de texto.**
  `check-amazon-disclosure.mjs:17` toma la primera aparición de `amazonAssociatesEnrolled: true|false`
  en `brand.ts`: un comentario con ese texto encima de la línea real engañaría al aviso. Arreglo:
  importar el valor (por ejemplo, exportar la bandera en un `brand.json` que lean el código y el
  script). No bloquea.

---

## 4. Variables de entorno esperadas

| Variable | Propósito | Solo servidor / también cliente |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Dirección pública de cada entorno | Cliente (no es secreta) |
| `NEXT_PUBLIC_SUPABASE_URL` | Dirección del proyecto de Supabase | Cliente (no es secreta). Hoy la web solo la usa en el servidor |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave pública de Supabase | Cliente. **No es secreta**: toda la seguridad está en la RLS |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | ID de GA4 | Cliente |
| `REVALIDATE_SECRET` | Regenerar páginas desde el panel (aún sin usar) | **Solo servidor**, nunca con `NEXT_PUBLIC_` |
| `CRON_SECRET` (panel, futura) | Proteger `api/cron/*` | **Solo servidor** |
| `SUPABASE_SERVICE_ROLE_KEY` (panel e importador, futura) | Escritura que salta la RLS | **Solo servidor**, nunca en la web pública |
| `CATALOG_DATABASE_URL`, `DATABASE_URL` (scripts) | Pruebas de base de datos en local/CI | Solo scripts; nunca en Vercel |

Recomendación: una prueba de Vitest que falle si alguna variable cuyo nombre contenga `SECRET`,
`SERVICE` o `KEY` (salvo `ANON_KEY`) lleva el prefijo `NEXT_PUBLIC_` en código o `.env.example`.

## 5. Requisitos para lo que falta por programar (revisión pedida en PENDIENTES §14)

No existe aún código de estas piezas: **no aplica auditarlas**. Requisitos para cuando se programen:

- **Rutas de tareas programadas (`api/cron/*`, panel)**: comparar `Authorization: Bearer` con
  `CRON_SECRET` en tiempo constante (`crypto.timingSafeEqual`), responder 401 sin detalles, solo
  `GET` desde Vercel Cron, y que el `proxy.ts` no sea la única comprobación.
- **`api/revalidate` (web)**: solo `POST`, secreto en cabecera (nunca en la URL: queda en registros),
  comparación en tiempo constante, etiquetas validadas contra una lista (`page:{uuid}`, `sitemap`,
  `listing`, `redirects`, `query:{uuid}`) y límite de etiquetas por llamada.
- **Vista previa (`preview_tokens`)**: token aleatorio de 32 bytes, solo se guarda su huella (sha-256),
  un solo uso, caducidad corta (p. ej. 10 min), función SQL en el esquema `private` que lo consume; la
  web activa `draftMode` y redirige a la ruta **interna** de la revisión (nunca a una URL que venga en
  el token: redirección abierta). La cookie de `draftMode` de Next es `HttpOnly`; comprobar `Secure` y
  `SameSite` en producción.
- **Cookie de sesión del panel**: en el subdominio del panel, sin atributo `Domain` (así no llega a la
  web), `HttpOnly`, `Secure`, `SameSite=Lax`. Server Actions de Next ya comprueban el origen; las rutas
  `api/` del panel que cambien datos, comprobar `Origin`.
- **Panel: roles**: comprobar el rol en el servidor y en la RLS (`team_members`), nunca solo ocultando
  botones. Rutas con id de recurso (`/paginas/{id}`): la RLS decide, no el id de la URL.
- **Bloques editables / textos enriquecidos**: si algún bloque admite HTML o Markdown, sanear en el
  servidor con lista de etiquetas permitidas al guardar y al pintar.
- **Subida de archivos (fotos del panel, si llega)**: tipo por contenido, tamaño máximo en servidor,
  Supabase Storage con bucket privado o con política, nunca SVG sin sanear.
- **`auth.uid()` en las políticas** (PENDIENTES §14): hoy ninguna política lo usa. Según la guía de
  rendimiento de RLS de Supabase tal como la conozco, se recomienda escribir `(select auth.uid())` para
  que se evalúe una vez por consulta y no por fila. **No he podido comprobarlo en la documentación
  vigente** (el dominio de Supabase no está permitido en esta sesión): verificarlo al escribir las
  primeras políticas del panel.

## 6. Recomendaciones de proceso

- `pnpm audit --prod --audit-level high` en la CI y Dependabot (B-4).
- Escaneo de secretos de GitHub ya activo (saltó en e30ebd5); activar también la "push protection".
- Prueba SQL que falle si una tabla de `public` no tiene RLS o si una función `security definer` de
  `public` es ejecutable por `anon` (M-1).
- Prueba e2e de cabeceras (A-1) y prueba de que el script `build` y `vercel.json` llevan los dos
  avisos (A-3).
- Tras el primer despliegue de producción: revisar a mano las cabeceras reales (incluida HSTS) y la
  configuración del proyecto de Vercel (comando de compilación, cortafuegos).

---

## Para PENDIENTES

(Este agente no edita PENDIENTES por estar en modo solo informe; el coordinador los pasa.)

- [ ] dev-agent: cabeceras de seguridad y CSP en web y panel, con prueba e2e; CSP primero en modo
      informe (A-1). **Bloquea el lanzamiento.** Origen: paso 13.
- [ ] dev-agent: `"buildCommand": "pnpm run build"` en `apps/web/vercel.json` + prueba; contar
      `data-legal-pending=` en `check-legal.mjs`; segunda red en la página legal (A-3). **Bloquea el
      lanzamiento.** Origen: paso 13.
- [ ] dev-agent: aviso de Amazon en ejecución (quitar ofertas reales de Amazon si la bandera está
      apagada) y bloqueo en la base con un ajuste en `settings` (A-2). Antes de la primera oferta real
      de Amazon. Origen: paso 13.
- [ ] dev-agent: F-08, mover `price_thresholds`, `offer_previous_low`, `deal_min_discount_pct` e
      `is_visible_product` a un esquema `private` no expuesto + prueba SQL (M-1). Sustituye la
      propuesta de `revoke` de 12-testing, que rompería las vistas. Antes de cargar datos reales.
      Origen: paso 13.
- [ ] dev-agent: `/ir/` con filtro `Sec-Fetch-*` (no redirigir ni contar lo que no es una navegación;
      no contar lo que viene de otro sitio), función `record_outbound_click` en lugar del `insert`
      directo, límite en el cortafuegos de Vercel y clics únicos en los informes (M-2). El filtro,
      antes de poner enlaces de afiliado reales. Origen: paso 13 (cierra el punto de la ronda 2).
- [ ] dev-agent: permisos por columna para no exponer `author_id`, `reviewed_by`, `agent_run_id`,
      `created_by` ni `override_reason` (M-3). Antes de que el panel guarde revisiones. Origen: paso 13.
- [ ] dev-agent (panel): `matcher` del `proxy.ts` sin la exclusión de rutas con punto y
      `requireUser()` en layout, Server Actions y `api/` (M-4). Antes de abrir el panel. Origen: paso 13.
- [ ] dev-agent: `safeDecode` para las rutas (B-1; resuelve también F-09). Origen: paso 13.
- [ ] dev-agent: RLS más estricta en `pages`, `collections` y `product_queries` (B-2). Origen: paso 13.
- [ ] dev-agent / importador: dominios permitidos por tienda (`stores.allowed_hosts`) validados al
      importar y en `/ir/` (B-3). Origen: paso 13.
- [ ] dev-agent: CI con `permissions: contents: read`, `pnpm audit` y Dependabot (B-4). Origen: paso 13.
- [ ] dev-agent: validar `^https?://` en las URLs leídas de la base (B-5); límites de caché (B-6);
      `noopener` en `OutboundLink` (B-7); bandera de Amazon leída sin expresión de texto (B-8).
      Origen: paso 13.
- [ ] Equipo, en el primer despliegue de producción: comprobar el comando de compilación del proyecto
      de Vercel, si "Promote to Production" recompila, HSTS en las cabeceras reales y qué límites de
      peticiones ofrece el cortafuegos del plan. Origen: paso 13 (no comprobable desde el repositorio).
- [ ] security-agent, cuando existan: revisar `api/cron/*`, `api/revalidate`, `preview_tokens`, cookie
      de sesión del panel y roles con los requisitos de la sección 5 de este informe. Origen: paso 13
      (sigue abierto el punto de PENDIENTES §14).

## Preguntas para el usuario

**Pregunta 1. Clics a tienda falsos (`/ir/`).** Hoy cualquiera puede inflar el contador de clics a
tienda (la métrica principal de los tres primeros meses) repitiendo la visita al enlace de salida, y
otra web podría "disparar" nuestros enlaces de afiliado sin que nadie pulse, algo que las redes de
afiliación castigan con la baja. ¿Qué hacemos?

- **A (recomendada)**: filtrar en la web lo que no es un clic de verdad (el navegador dice si es una
  navegación o una imagen incrustada), poner un límite de visitas por minuto en Vercel y contar en los
  informes clics únicos. Poco trabajo y cubre lo grave.
- B: lo de A y, además, que el clic solo lo pueda guardar nuestro servidor con una clave secreta propia.
  Más seguro, pero la web pública pasaría a tener una clave con permisos de escritura, algo que la
  arquitectura evitaba a propósito.
- C: dejarlo como está y limpiar los clics raros al leer los informes. No protege la cuenta de
  afiliado.

**Pregunta 2. Frase de Amazon cuando la web ya está publicada.** El aviso actual solo salta al
compilar la web. Si después se publican ofertas de Amazon desde el panel o el importador, se verían sin
la frase obligatoria hasta la siguiente compilación, y solo quedaría una línea en un registro que nadie
mira. ¿Qué preferís?

- **A (recomendada)**: mientras no estemos dados de alta en Amazon Afiliados, la web oculta sola las
  ofertas reales de Amazon y la base de datos no deja publicarlas. El día del alta se cambian dos
  interruptores (el del código y uno en la base).
- B: solo ocultarlas en la web (sin bloqueo en la base). Más sencillo; el panel dejaría publicarlas y
  no se verían, lo que puede despistar.
- C: dejarlo como está (aviso al compilar y línea en el registro).

**Pregunta 3. Política de seguridad de contenidos (lista de lo que el navegador puede cargar).** La
versión más estricta obliga a generar cada página en el momento de pedirla: la web perdería la caché y
sería más lenta. La versión compatible con la caché protege casi todo, pero permite los scripts
escritos dentro de la propia página (los necesita Next.js).

- **A (recomendada)**: versión compatible con la caché, primero 1-2 semanas solo "informando" en la
  vista previa (no bloquea nada, avisa de lo que bloquearía) y después activa.
- B: versión estricta, aceptando una web más lenta y más cara de servir.
- C: solo las cabeceras básicas, sin esa lista. Protege menos ante un texto con código colado.

**Pregunta 4. Rastro de quién del equipo hace qué.** La base de datos guarda quién escribió y quién
aprobó cada texto y quién creó cada redirección. Hoy, con la clave pública (que acabará siendo visible
para cualquiera), se podría contar cuántas personas sois y quién hace qué, y CLAUDE.md dice que eso no
se revela.

- **A (recomendada)**: guardar esos datos, pero que la clave pública no pueda leer esas columnas (solo
  el panel).
- B: no guardar quién hace qué en esas tablas (se pierde el historial de autoría del panel).
- C: aceptarlo (son identificadores internos, no nombres, pero permiten contar personas).


### Respuestas del usuario (13-12-2026)

Opción recomendada en las cuatro: **1 A, 2 A, 3 A, 4 A**. Aplicado en la ronda 8 (docs/pipeline/11-dev.md,
"Ronda 8: correcciones de las revisiones"): filtro `Sec-Fetch-*` y `record_outbound_click` (1), ofertas
reales de Amazon ocultas en la web y bloqueadas en la base hasta el alta (2), CSP compatible con la caché
en modo informe (3) y permisos por columna (4). El límite del cortafuegos de Vercel y los clics únicos en
los informes siguen en docs/PENDIENTES.md.
