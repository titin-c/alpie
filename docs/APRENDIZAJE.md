# Aprendizaje del proyecto (Cortita y al pie)

Regla del usuario (12-12-2026): lo aprendido que solo vale para este proyecto se apunta aquí; lo que
sirve para cualquier proyecto va en la sección "Lecciones aprendidas (errores corregidos)" del agente
que corresponda (.claude/agents/*.md). Formato: qué pasó → qué hacer siempre. Leer antes de empezar.

## Entorno del usuario y ver la web en local

- El proyecto está en el Mac del usuario en `~/alpie` (`/Users/titin/alpie`). Las fotos de ejemplo
  que aporta están en `~/Desktop/ALPIE/_imagenes`.
- Al darle comandos para ver la web en local (usuario, 12-12-2026: "pásame siempre la ruta a la
  carpeta y por si ese puerto está ocupado"), el bloque completo, cada comando en su bloque:
  `cd ~/alpie`, `git pull`, `pnpm install`, `pnpm dev:web`, abrir http://localhost:3000.
  Si el puerto 3000 está ocupado: `lsof -ti :3000 | xargs kill` en una ventana nueva de Terminal
  (Cmd+T) y volver a `pnpm dev:web`. Otro puerto NO sirve: Next 16 no abre un segundo `next dev` en
  la misma carpeta, y el script fija `--port 3000`. `kill 3000` no funciona (es un puerto, no un PID).
- Panel interno (13-12-2026): `cd ~/alpie`, `git pull`, `pnpm install`, `pnpm dev:panel`, abrir
  http://localhost:3001 y elegir un perfil de ejemplo (sin contraseña; solo existe en `next dev`). Si el
  puerto 3001 está ocupado: `lsof -ti :3001 | xargs kill` y volver a `pnpm dev:panel`; si sigue
  ocupado, cerrar la ventana de Terminal donde corría el panel (ver nota de `next dev` abajo).
- Si no ve los cambios: Cmd+Shift+R; si sigue igual, parar, `rm -rf apps/web/.next` y arrancar.
- Corepack no viene con Node 25+: pnpm se instala con `npm install -g pnpm`.
- Al explicar lo hecho, separar "ya en la web" de "decidido pero sin programar": el usuario buscó
  el menú grande en la web porque lo mezclé con lo entregado (12-12-2026).

## Código y herramientas de este proyecto

- next-intl con `precompile: true`: `t.raw` no existe; falla solo en `next dev`.
- El proxy de idiomas (`apps/web/src/proxy.ts`) reescribe todo lo que no excluye su `matcher`:
  rutas de metadatos de Next (`/icon`) y nuevas rutas fuera de `[locale]` hay que excluirlas, con
  barra o fin detrás (`icon(?:/|$)`) para no saltarse páginas que empiecen igual.
- La portada no tiene lupa de buscador a propósito (campo visible); las pruebas de la lupa van en
  páginas interiores.
- Base de datos local: `pg_ctlcluster 16 main start` (se para al reiniciar el contenedor);
  comprobación con `scripts/check-db.mjs` como usuario postgres.
- Al acabar, parar `next-server` además de `next start`: uno viejo sirve chunks antiguos y las
  capturas salen sin CSS.
- Con varios agentes a la vez, parar solo los servidores propios, por su PID (`kill <PID>`), nunca
  `pkill -f next-server`: tumba también los de otros agentes que están midiendo (13-12-2026).
- La CI usa Postgres con `POSTGRES_HOST_AUTH_METHOD: trust`: nunca contraseñas en el repo, ni de
  ejemplo (saltó la alarma de secretos de GitHub en e30ebd5).
- Borrar ramas remotas desde la sesión falla (403 de la API, conexión cortada): pedir al usuario que
  la borre en GitHub (Branches, papelera). Pendiente: `wip/avisos-opcion-c`.

- Caché de datos (`unstable_cache` en `apps/web/src/lib/data/`): al cambiar la forma de `HomePageData`,
  `NavigationData`, `CatalogPageData`… subir la versión de la clave (`'v2'`) o `next build` lee datos viejos.
- Textos de las islas de cliente: solo viajan los espacios de `CLIENT_NAMESPACES`
  (`apps/web/src/i18n/client-messages.tsx`); el resto, con `<ClientMessages extra={[…]}>` en la página
  (ficha y comparador usan `Product`). Vitest no lo detecta: mirar la consola en `next dev`.
- Comparador: bandeja en `localStorage` (`compare-tray`, `apps/web/src/lib/compare/compare-tray.ts`), como "Mi lista".
- Frase de afiliación: átomo `AffiliateNote`; la del pie se oculta sola si la página pinta la de `offers`.
- `pnpm build` silencioso (`-s`) puede devolver un código raro sin salida: repetir sin `-s` para ver el error.
- Pendiente borrar en GitHub la rama `wip/ronda5-comparador` (el borrado desde la sesión da 403).
- Ronda 6: `/guias/[slug]/` y `[...path]` pintan plantillas distintas (guía, regalos, listado, "Cómo
  elegimos"): Next carga el JS de **todos** los componentes de cliente que importa la ruta, se pinten o
  no. Las islas grandes (`ListingProducts`, `GiftIdeas`) van con `next/dynamic` (archivos `*Lazy.tsx`).
  `check-budgets.mjs` cuenta también esos trozos (están nombrados en el HTML); antes solo leía los
  `<script src>` y la cifra salía corta.
- Lo que una isla de cliente solo muestra (teselas, filas, precio) se pinta en el servidor y se le pasa
  como `ReactNode` (regalos: `tiles`, `rows`, `rouletteViews`): así su código no viaja en el JS.
- `PlannedPhoto` ya no es `async` (usa `useTranslations`): `Photo.tsx` sirve en islas de cliente.
  `FeatureBlock` arrastra las 5 fotos de banco: en una isla, usar `featureBlockClassName()`.
- La Etiqueta (`Tag`) usa `text-text-on-tag`: dentro de `dark-context` `text-text` es blanco.
- `db:check` en local: `su postgres -c "cd /home/user/alpie && DATABASE_URL='postgresql:///postgres?host=/var/run/postgresql' node scripts/check-db.mjs"`
  (con `postgres://postgres@localhost` pide contraseña).
- Los selectores de Playwright por texto chocan con el megamenú ("Césped artificial" está en los dos):
  acotar a `main`.
- Carga de productos: `pnpm load:products <hoja>` con `CATALOG_DATABASE_URL` y `AMAZON_ASSOCIATE_TAG`
  (`--comprobar` no escribe). postgres.js no lee `?host=/socket` de la URL: usar `connect()` de
  packages/importer/src/writer/postgres-writer.ts. exceljs no se puede usar: `pnpm audit` falla por unzipper.
- Ver la web como al principio de verdad (solo Amazon, sin precios): `EXAMPLE_DATA_PRICES=none pnpm exec
  next dev --port 3002` en apps/web; si se cambió la lógica de los datos, borrar antes
  `apps/web/.next/dev/cache/fetch-cache`.
- Lo que depende del precio se oculta en `apps/web/src/lib/data/price-gate.ts` (enlaces con `href` a
  `priceOnlySlugs`, grupos `maxPrice`, listas `tiers` y `budget`); los componentes reciben `priceSort`,
  `priceRow` o `withBudget` de `getPriceCoverage`.
- `pnpm typecheck` es recursivo y se para en el primer paquete con error: mirar el código de salida.
- Ronda 11A, fuentes reales: la web elige con `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  (sin ellas, ejemplo; con `VERCEL_ENV=production` sin ellas, la compilación falla) y el panel con
  `CATALOG_DATABASE_URL` (conexión directa, solo servidor; el login real con las dos de Supabase).
  Fuente de la web: packages/db/src/queries/supabase/ (instantánea + `build.ts`); del panel:
  apps/panel/src/lib/data/supabase-panel-source.ts; "Subir hoja": apps/panel/src/lib/sheet/.
- `db:check` completo (también la fuente de la web con PostgREST): añadir
  `POSTGREST_BIN=/home/user/alpie/node_modules/.cache/postgrest/postgrest` (v12.2.3; el usuario postgres
  no entra en /tmp/claude-0, así que el binario va en node_modules/.cache). Sin esa variable se salta.
- Las comprobaciones en TypeScript del panel se lanzan con `--conditions=react-server` (por `server-only`)
  e importan con rutas relativas (tsx no lee el alias `@/` del panel). En Vitest, `server-only` es un
  sustituto vacío (vitest.config.ts).
- Contrato de bloques de las revisiones: packages/core/src/content/blocks.ts (lo que la web pinta y el
  panel edita); un bloque desconocido se ignora y se cuenta.
- Panel con la base local en `next dev` (capturas): base con scripts/db/supabase-stubs.sql + migraciones +
  seed, rol `root` superusuario en el Postgres local y una fila en `team_members`; sin las variables de
  Supabase Auth se entra con los perfiles de ese equipo. e2e del panel en otros puertos: `E2E_PORT` y
  `E2E_PROD_PORT`.
- Las capturas con Playwright inyectan `caret-color` en los campos y `next dev` lo marca como diferencia
  de hidratación ("Issue" en la esquina): `caret: 'initial'` y esperar a `networkidle`.

- Carga inicial (ronda 13): `pnpm db:seed-content` lleva a una base nueva la estructura y los textos de
  ejemplo (todo "Ejemplo" y noindex, sin productos ni precios); `--comprobar` no escribe. Ids estables
  (uuid v5) y `on conflict do nothing`: repetir no crea ni pisa lo editado. Guía: docs/guia-carga-inicial.md.
- Probar la web contra una base local: `packages/db/src/queries/supabase/postgrest-harness.ts`
  (`startPostgrest`) arranca PostgREST con su clave pública (`anonKey`); `next build` con
  `NEXT_PUBLIC_SUPABASE_URL`/`ANON_KEY` apuntando ahí. Con la base vacía la compilación falla a propósito
  ("Falta la portada publicada").
- La clave de la caché de datos lleva la fuente (`ejemplo`, `supabase-<hash de la URL>`): cambiar de base o
  de datos de ejemplo no reutiliza lo guardado de la otra (cache-version.ts).
- `check-db.mjs`: `applyAll(withTests, { withSeed })`; las comprobaciones que necesitan una base sin
  seed.sql (carga inicial) lo piden con `withSeed: false`.
- Panel con la base local para capturas: `CATALOG_DATABASE_URL=… next dev`; la entrada de ejemplo lista el
  equipo de la base (`team_members`), así que en una base de prueba hay que crear una persona.
- Mi lista: la lista vive en `localStorage` (`my-list`); la isla pone los ids en `?ids=` y el servidor pinta
  las filas (ProductRow sin enviar su código). Constantes compartidas en `lib/my-list/saved-ids.ts`, no en
  el módulo del hook ni en la isla.
- En la cabecera, el buscador debe seguir en el borde derecho en escritorio (e2e header): lo nuevo va a su
  izquierda, dentro del mismo grupo.
- Dependabot (19-12-2026): sus ramas parten de un main antiguo; aplicar las subidas en local sobre main
  actual y pasar la CI con una rama propia en PR (la CI corre en `pull_request` y en `push` a main). En los
  registros de Vitest sale "Listado: no se pudieron cargar los resultados … HTTP 503": es una prueba que
  provoca el fallo a propósito, no un error. El fallo real se busca con `##[error]` o `SUPERA EL LÍMITE`.
- Playwright con otra versión que la del Chromium preinstalado (/opt/pw-browsers, revisión 1243 = 1.63):
  en local se usa un config que no se sube (`launchOptions.executablePath: '/opt/pw-browsers/chromium'`).
  Con 1.66 y ese Chromium 153, las e2e de la web fallan con `ERR_SSL_PROTOCOL_ERROR` (el 308 de `/icon` a
  `/icon/` sale como https://localhost); en la CI, con su Chromium 160, pasan. Ese error en local con
  navegador desemparejado no cuenta: la CI decide. El panel pasa igual en los dos.

## Gustos y decisiones del usuario en este proyecto

- Avisos: nada de fondos negros ("muy invasivos"); opción C (texto e icono naranja, línea lateral en
  los largos). Detalle en CLAUDE.md.
- Créditos de las fotos fuera de la imagen, en un anexo legal (12-12-2026); antes el crédito quedaba
  tapado por la cabecera transparente.
- Frase de Amazon oculta hasta el alta en Amazon Afiliados, con aviso automático si aparecen ofertas
  de Amazon con la frase desactivada ("yo no me acordaré", 12-12-2026).
- Los mensajes ambiguos ("hazlo todo de una") se interpretan con la opción recomendada y se dice
  explícitamente cómo se ha interpretado, para que el usuario pueda corregir.
- Ronda 7 (12-12-2026): el consentimiento de cookies va como script en línea, primer hijo del `<body>`
  dentro de un `<div hidden>` (en el `<head>` no llegaba a la 404 bajo demanda; como `<script>` en JSX,
  `next dev` avisa al pintar la 404 en el cliente). Banner y panel funcionan sin React (delegación de
  clics en `consent-script.ts`).
- Pruebas e2e: `playwright.config.ts` pone la cookie `consent=denied` en todos los contextos para que el
  banner no tape nada; las pruebas del banner abren un contexto sin ella.
- Capturas: con el banner a la vista, las de página completa lo muestran encima del contenido; poner
  la cookie `consent` en el contexto salvo en las capturas del banner.
- Regalos va a 174,7 de 175 KB (19-12-2026; next-intl 4.17 la pasaría a 175,3, PENDIENTES §23): el
  buscador de la cabecera se pinta en el servidor y solo `SearchBoxEnhancer` va al cliente; los iconos de la cabecera móvil se pasan ya pintados.
- `VERCEL_ENV=production pnpm --filter @repo/web build` falla mientras queden huecos legales o
  "Relleno" (`scripts/check-legal.mjs`); en local, CI y vistas previas solo avisa.
- Panel (13-12-2026): `lsof -ti :3001 | xargs kill` mata solo el `next-server` hijo; el `next dev` padre
  lo vuelve a levantar con el código viejo y Playwright lo reutiliza. Parar los tres PID propios
  (`pnpm exec`, `next dev`, `next-server`; `ps -eo pid,ppid,args | grep "next dev --port 3001"`).
- Panel: los datos de ejemplo viven en memoria en `globalThis.__panelExampleState` (solo los datos;
  el código se lee de nuevo en cada recarga). Se pierden al reiniciar. Botón "Volver a los datos de
  ejemplo iniciales" en Ajustes (solo en modo ejemplo); las e2e lo pulsan antes de cada prueba.
- Panel e2e: `pnpm --filter @repo/panel build` y luego `pnpm test:e2e:panel` (puertos 3001 `next dev`
  y 3202 `next start`). Las acciones de servidor se esperan con `waitForResponse` del POST antes de
  mirar el mensaje: puede haber uno de la acción anterior a la vista.
- Ronda 8 (13-12-2026): claves de `unstable_cache` versionadas con `DATA_CACHE_VERSION`
  (apps/web/src/lib/data/cache-version.ts). Al cambiar los datos de ejemplo o la forma de lo que devuelve
  una fuente, subir ese valor; si no, `.next/cache` (y la Data Cache de Vercel) sirve lo anterior.
- El día del alta en Amazon Afiliados hay que cambiar A LA VEZ `amazonAssociatesEnrolled: true` en
  packages/brand/src/brand.ts y el ajuste `amazon.associates_enrolled` de la tabla `settings` (la base
  bloquea las ofertas reales de Amazon mientras sea `false`). Propuesto al coordinador para CLAUDE.md.
- Next 16.5 responde 500 en texto plano, antes del proxy y de nuestras páginas, a rutas con codificación
  rota (`/producto/%E0%A4%A/`): no se puede probar en e2e; comprobar en Vercel.
- 404 en `next dev` (ronda 14): `/no-existe/` responde 200 (con `noindex` y la 404 completa) solo en
  `next dev`, que lo envía todo en streaming y manda el estado antes del `notFound()` de `NotFoundResponse`
  (dentro de un `Suspense`). En `next build` + `next start` da 404 (e2e `not-found.spec.ts`). No es un fallo:
  el estado se comprueba siempre contra la compilación, nunca con `next dev`.
- 404 (ronda 11B): en Next 16.5, `notFound()` lanzado al pintar una página (o en `generateMetadata`) deja
  el HTML vacío (`__next_error__`). Una página que no encuentra su dato devuelve
  `<NotFoundResponse locale={locale} />` (components/templates/NotFoundTemplate.tsx) y su
  `generateMetadata`, `notFoundMetadata(locale)`; nunca `notFound()`. La codificación rota la reescribe el
  proxy a `/es/not-found-page/`; las direcciones con extensión pasan por el proxy salvo robots.txt,
  sitemaps y og.png (si se crea `public/`, añadir sus archivos a la exclusión del `matcher`).
- e2e con otro agente a la vez: `E2E_PORT=3300 E2E_NO_PRICES_PORT=3301 pnpm exec playwright test` (por
  defecto 3100/3101). Para compilar sin pisar la `.next` del otro agente, trabajar en un `git worktree`
  propio (`pnpm install --offline` tarda segundos) y publicar con `git push origin HEAD:main`.
- `next dev` crea `apps/*/AGENTS.md`: no subirlo.
- CSP: `frame-ancestors` y `upgrade-insecure-requests` van siempre activos en una cabecera aparte; el resto,
  en modo informe hasta que el usuario decida (PENDIENTES §19).
- Funciones `security definer` nuevas: en el esquema `private` (o con `revoke`); la prueba de
  supabase/tests/03_rls.sql falla si queda alguna en `public` ejecutable por `anon` fuera de la lista blanca.
- Base local para `db:check`: `pg_ctlcluster 16 main start` y
  `su postgres -c "cd /home/user/alpie && DATABASE_URL='postgresql:///postgres?host=/var/run/postgresql' node scripts/check-db.mjs"`.
- Ronda 10: las e2e arrancan dos `next start` de la misma compilación: 3100 con precios y 3101 con
  `EXAMPLE_DATA_PRICES=none` (`e2e/helpers/servers.ts`); las pruebas sin precios van en `*.no-prices.spec.ts`
  con `test.use({ baseURL })`. El ayudante de axe está en `e2e/helpers/axe.ts`.
- La hoja de productos no cuenta para el límite diario (`personPreparedState`); en `import_runs.stats`
  guarda `publishedBySheet`, no `autoPublished`.
- Editor de páginas (ronda 12): un solo formulario sin JavaScript; los campos son `seo.{clave}` y
  `b.{bloque}.{campo}` y cada botón envía `op` (`apps/panel/src/lib/editor/form.ts`). Tipos editables y
  candados en `packages/core/src/content/templates.ts`. Las e2e del editor: `apps/panel/e2e/editor.spec.ts`.
- Publicar una revisión pasa por el disparador `page_translations_check_published` (persona o aprobación de
  persona y principal única). Una prueba SQL que publica páginas a mano debe desactivarlo (ver
  supabase/tests/11_indexability.sql).
- `revalidateTag` en Next 16 exige el segundo argumento; `{ expire: 0 }` = la próxima visita ya sale nueva.
- e2e del panel con otro agente a la vez: `cd ~/alpie/apps/panel && pnpm --filter @repo/panel build &&
  E2E_PORT=3401 E2E_PROD_PORT=3402 pnpm exec playwright test` (el de producción arranca su propio servidor:
  no dejar otro en ese puerto). Presupuesto del panel: `node scripts/check-budgets.mjs http://localhost:3402 /login=350`
  con `next start --port 3402`.
- `pnpm exec eslint` del panel se lanza desde la raíz del repositorio (desde apps/panel no encuentra los tokens).
- Acceso al asistente (ronda 14): organismo `FinderCta` (listados, entradas, guía de primeras botas, portada);
  en la base, bloque `finder_cta` con `audience` opcional (`self`). Textos de interfaz sin aprobar: etiqueta
  "Ejemplo" desde `apps/web/src/lib/content/approved-texts.ts`.
- Playwright en local con el Chromium preinstalado: el config local (`launchOptions.executablePath`) va dentro
  de apps/web (p. ej. `playwright.local.config.ts`, en `.git/info/exclude`); fuera de esa carpeta los módulos de
  e2e/helpers no se resuelven.
