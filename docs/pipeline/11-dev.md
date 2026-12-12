# Paso 11 — Desarrollo: esqueleto y primeras pantallas (dev-agent)

Fecha: 06-12-2026. Encargo: opción A aprobada por el usuario ("montar el esqueleto del proyecto (las
dos aplicaciones, las piezas compartidas, el design system en código y la base de datos en local) y
programar las primeras pantallas del boceto con productos de ejemplo"). Sin cuentas, sin claves y sin
despliegue: todo queda en GitHub (rama `main`).

Entradas usadas: CLAUDE.md, ARCHITECTURE.md, 09-architecture §6, 06-design-system v3.0 (§9.2),
10-wpo-architecture, 03-seo-strategy v2.1 (URLs y §7.6), 08-ui.md y el boceto `08-ui-pantallas.html`.
Estructura seguida: la de ARCHITECTURE.md (no se usó la plantilla por defecto).

---

## 1. Qué se ha hecho

### 1.1 Esqueleto (commit `7f13fb0`)

- **Monorepo con pnpm**: `apps/web` (web pública) y `apps/panel` (panel interno), Next.js 16.5 con
  App Router y TypeScript; paquetes `@repo/brand`, `@repo/ui`, `@repo/core`, `@repo/db` y `@repo/config`.
- **Marca en un solo sitio** (`packages/brand`): nombre, dominio, colores de marca, firma, frase de
  Amazon y la fuente. `scripts/check-brand.mjs` falla si el nombre aparece en otro sitio.
- **Design system en código**: Tailwind v4 con el tema por defecto vaciado y solo los tokens de 06 v3.0
  (`packages/ui/src/styles/theme.css`); utilidades propias (foco, velos, contexto oscuro) en `base.css`.
  Componentes de `@repo/ui`: Button, IconButton, Icon, TextLink, Tag, Divider, Checkbox, Chip,
  InlineAlert y Drawer.
- **Plus Jakarta Sans** autoalojada con `next/font` (solo `latin`, `display: swap`).
- **next-intl** en castellano sin prefijo en la URL, sin detección de idioma ni cookie; rutas
  traducidas (`/producto/`, `/guias/`, `/encuentra-tu-bota/`, `/buscar/`) preparadas para más idiomas.
- **Lint y formato**: ESLint 10 + typescript-eslint + reglas de React y Next; `better-tailwindcss`
  prohíbe clases desconocidas y valores arbitrarios (`[…]`); `scripts/check-tokens.mjs` prohíbe
  colores, px/rem y estilos en línea fuera de los tokens. Prettier.
- **Scripts de comprobación**: `check-brand`, `check-tokens`, `check-budgets` (CSS y JS comprimidos por
  página), `check-static-routes` (las páginas públicas siguen siendo estáticas) y `check-db`.
- **CI** (`.github/workflows/ci.yml`): instalación, tipos, lint, marca, formato, base de datos,
  compilación, rutas estáticas y presupuestos.
- **Panel**: solo esqueleto. `proxy.ts` manda todo a `/login` (falla cerrado: aún no hay acceso real),
  `X-Robots-Tag: noindex, nofollow` en todas las respuestas y `robots.txt` que lo bloquea todo.
- **Web**: `proxy.ts` añade `X-Robots-Tag: noindex, follow` fuera de producción y en cualquier URL con
  filtros; `robots.txt` según 03 §7.8 (y todo bloqueado fuera de producción); favicon del balón
  (Phosphor Light); 404 y error provisionales.

### 1.2 Base de datos (commit `15313fa`)

- `supabase/migrations/`: catálogo (tipos jerárquicos, atributos, marcas, modelos, productos,
  variantes, categorías, consultas guardadas, colecciones), ofertas (tiendas, feeds, ofertas,
  historial de precios, ajustes, ejecuciones del importador), páginas mínimas (páginas, traducciones
  con ruta comprobada por sección, revisiones con bloques, slugs reservados, redirecciones, menú) y
  permisos por fila (la clave pública solo lee lo publicado). Índices de 10-wpo §2.3.
- **Una sola regla de precio válido**: la vista `offer_price_status` (24 h y 7 días leídos de
  `settings`, y el umbral propio de cada tienda). `product_price_summary` es solo una copia, rellenada
  por `refresh_product_price_summary()`. `offer_deal_status` aplica T1 (migración 000500, variante del usuario del 07-12-2026): manda el
  precio anterior de la tienda (mínimo 10 %), salvo que nuestro historial muestre el mismo precio o uno
  más bajo en los 30 días anteriores a la bajada; test 04_deal_status.
- `supabase/seed.sql`: datos **de ejemplo** (`is_example = true`, "Ejemplo: … modelo A", tiendas en
  dominios `.example`) con céntimos simbólicos (0,01-0,05 €) en vez de precios.
- `supabase/tests/`: precio válido, umbral por tienda, historial, rutas, revisiones, indexación y
  permisos de la clave pública.

### 1.3 Pantallas (commits `ae203bc` y `ab19e4f`, y la portada en `7f13fb0`)

Todas con los datos de ejemplo, detrás de la misma interfaz que usará la base de datos
(`packages/db/src/queries/catalog-source.ts`): sin las variables de Supabase se usan los de ejemplo.

| Pantalla | URL | Qué lleva |
| --- | --- | --- |
| Portada | `/` | Héroe con foto y cabecera transparente, accesos, temporada sobre foto, "Por tipo de producto", "Ideas por edad" en negro con avance automático y pausa, "Nuestra selección", "Por presupuesto", "Cómo elegimos" |
| Listado | `/botas-de-futbol/ninos/` (y `/botas-de-futbol/`) | Migas, H1, Filtrar (drawer izquierdo) y Ordenar (drawer derecho), contador, Compartir, filtros activos, estado vacío, bloque hacia el asistente, Respuesta corta con firma, "También te puede servir", preguntas frecuentes |
| Ficha | `/producto/ejemplo-bota-multitacos-nino-modelo-a/` | Migas, imagen, H1 con Guardar y Compartir, etiquetas, Respuesta corta, tabla de ofertas (comprobadas arriba; sin comprobar, Amazon y agotadas tras "Ver 3 tiendas más"), afiliación, "Plazos y cambios", "¿Para quién es?", "Datos y fuentes", otras versiones, alternativas, "También está en" |

SEO en las tres: title, description, canonical, robots (todo `noindex` mientras sean datos de ejemplo),
Open Graph, migas visibles y `BreadcrumbList` desde la misma función, y JSON-LD por tipo (03 §7.6):
WebSite + Organization + WebPage en la portada; CollectionPage + ItemList + FAQPage en el listado;
ItemPage + Product en la ficha, sin ofertas en los datos de ejemplo.

Además: todos los elementos clicables llevan `data-track-id="{zona}:{destino}"`, calculado del propio
destino (si cambia el destino, cambia el identificador); "Mi lista" guarda los corazones en el
dispositivo; el precio relativo ("Hace 3 días", "hoy a las 9:40") se calcula en el navegador, en hora de
Madrid, para que el HTML de la caché no dependa de la hora en que se generó.

---

## 2. Cómo arrancarlo

```bash
pnpm install
pnpm dev:web      # http://localhost:3000
pnpm dev:panel    # http://localhost:3001 (todo redirige a /login)
```

Base de datos: con Supabase CLI y Docker, `supabase start` y `pnpm db:reset`. Sin Docker, en un Postgres
local: `DATABASE_URL=postgres://usuario@localhost:5432/postgres pnpm db:check` (crea una base de
usar y tirar, aplica migraciones, seed y tests, y la borra).

Presupuestos: `pnpm build`, `pnpm --filter @repo/web start` y, en otra terminal, `pnpm check:budgets`.

---

## 3. Comprobaciones (resultado)

| Comprobación | Resultado |
| --- | --- |
| Instalación limpia (`node_modules` borrados, `--frozen-lockfile`) | OK |
| `pnpm typecheck` (7 paquetes) | 0 errores |
| `pnpm lint` (ESLint + tokens) y `check:brand` | 0 errores |
| `pnpm format:check` | OK |
| `pnpm build` (web y panel) | OK |
| `check:static` | Portada, `/botas-de-futbol/` y `/botas-de-futbol/ninos/` estáticas; fichas con regeneración bajo demanda |
| `db:check` (Postgres 16 local) | 4 migraciones, seed y 3 archivos de tests: OK |
| Playwright a 375 y 1280 px en portada, listado y ficha | 0 errores de consola, sin desbordamiento horizontal, foco visible en los 40 primeros tabuladores de cada página, todos con `data-track-id` |
| Filtros en el navegador | Filtrar → "Velcro" → "Ver 1 bota" → URL `?cierre=velcro`, contador y foco de vuelta en "Filtrar (1)"; Ordenar → `&orden=precio-desc` |
| Capturas frente al boceto | Portada, listado y ficha coinciden en estructura, orden, tipografía y colores a 375 y 1280 px (diferencias en §5) |
| Redirección antes del 404 | `/botas-de-futbol/nino/` → 308 a `/botas-de-futbol/ninos/` |
| Panel | `/` → 307 a `/login`; `X-Robots-Tag: noindex, nofollow`; `robots.txt` Disallow |

**Presupuestos** (gzip, servidor de producción local):

| Página | CSS (límite 12 KB) | JS (límite 175 KB) | HTML |
| --- | --- | --- | --- |
| `/` | 7,5 KB | 161,6 KB | 20,8 KB |
| `/botas-de-futbol/ninos/` | 7,5 KB | 170,7 KB | 17,7 KB |
| `/producto/ejemplo-…-modelo-a/` | 7,5 KB | 166,1 KB | 19,5 KB |

Los polyfills con `noModule` (39 KB) no cuentan: los navegadores actuales no los descargan. Para
entrar en el límite hubo que (a) cargar el Drawer (Radix, ~16 KB) solo al abrirlo y (b) precompilar
los mensajes de next-intl (quita ~12 KB del intérprete ICU). El listado queda a 4 KB del límite.

---

## 4. Lo que falta (todo apuntado en `docs/PENDIENTES.md` §16)

- Proyecto de Supabase, tipos generados y la fuente real (`supabaseCatalogSource` falla a propósito si
  se configura antes de programarla).
- Probar las migraciones con `supabase db reset` (aquí no había Docker).
- El resto del esquema de 09 §6 (equipo, revisión, agente, registro, clics, opiniones…).
- Comparar, Elegir talla, "Qué más suele hacer falta", "¿Te ha ayudado?", "¿El precio no coincide?",
  galería con varias fotos, esqueletos de carga, salida a tienda `/ir/`, banner de cookies y GA4.
- Las páginas a las que enlazan el menú y la portada (guías, regalos, otros hubs, buscador, asistente,
  legales): hoy dan 404.
- Acceso real al panel.

---

## 5. Desviaciones y por qué

| Desviación | Motivo |
| --- | --- |
| Componentes nuevos: `ExampleTag`, `ProductTags`, `SaveButton`, `StatusMessage`, `IndexLink`, `LazyDrawer`, `ListingProducts` | Piezas que el boceto usa sin nombre propio en 08-ui §7 o que pide el rendimiento. Añadidos a ARCHITECTURE.md §3.1 como provisionales |
| Las plantillas son fijas; aún no se pintan con la lista de bloques | Los datos de ejemplo no traen bloques; la tabla `content_revisions.blocks` ya existe |
| El hub `/botas-de-futbol/` usa la plantilla del listado | No tiene pantalla propia en el boceto |
| Filtros en el navegador sobre las filas de la página, estado en la URL | Mantiene la página estática (ARCHITECTURE.md §4.9). Provisional: ver pregunta 2 |
| Sin filtro de precio ni de talla | Los datos de ejemplo no tienen cifras ni tallas |
| Los botones de las ofertas de ejemplo están desactivados, con la nota "Enlace de ejemplo" | No hay tiendas reales ni `/ir/` |
| 301 sale como 308; el 410 sale como 404 | Next no da 301 ni 410 desde una página (ARCHITECTURE.md §6.1, punto 14) |
| `og:type` de la ficha es `website` | Los metadatos de Next no admiten `product` |
| Mobile: las migas muestran solo "‹ nivel anterior" (el boceto, todas) | Lo pide 06 §7.3 ("una línea siempre") |
| Columnas `from_price_status`, `from_checked_at`, `has_no_price_offer` en `product_price_summary` y `is_example` en productos, tiendas, ofertas y páginas | Las filas necesitan el estado y la fecha del "desde" y saber si hay Amazon sin cifra; `is_example` marca los datos de ejemplo y los deja fuera de la indexación |
| Caché en la forma clásica (`unstable_cache` + `revalidate`), no Cache Components | Decisión del punto 11 de ARCHITECTURE.md §6; anotada en §6.1 |
| Fotos de portada desde `apps/web/src/assets/photos` | Sin cuenta de Unsplash; créditos en `credits.json` |
| `vercel.json` con `fra1` | Provisional hasta elegir la región de Supabase |

---

## 6. Preguntas para el usuario

**1. Versión de Node.** Hoy el proyecto pide Node 24 (`.nvmrc`), que es una versión con soporte largo y
la que seguro admite Vercel. Node 26 pasa a ser la versión de soporte largo activa este otoño, pero no
hemos comprobado si Vercel ya la admite.
- A) Quedarnos en Node 24 hasta crear el proyecto en Vercel y entonces subir si lo admite. **(Recomendada)**
- B) Subir ya a Node 26.
- C) Otra versión.

**2. Filtros cuando una categoría tenga más de 24 productos.** Hoy la página trae todos sus productos y
se filtran en el navegador: es rápido y la página sigue saliendo de la caché, pero con cientos de
productos la página pesaría demasiado. Con filtros, la URL no se indexa (ya está así).
- A) Seguir igual: la página trae todos los productos de la categoría y se filtra en el navegador.
  Sirve mientras ninguna categoría pase de unos 100 productos.
- B) La página trae los 24 primeros; al filtrar o pedir "Ver más", el navegador pide los resultados a
  una dirección propia que también se guarda en caché. La página sigue siendo estática y no pesa más
  aunque la categoría crezca. **(Recomendada)**
- C) Cada combinación de filtros es una página generada en el servidor. Más simple de programar, pero
  esas páginas no salen de la caché y cada filtro tarda más.

**3. Ofertas agotadas y el precio "desde".** Una tienda puede tener precio reciente pero el producto
agotado. Hoy esa oferta se ve en su grupo "Agotado" pero no cuenta para el "desde", las listas ni los
filtros por precio.
- A) Que no cuente (como ahora): el "desde" siempre es un precio que se puede comprar. **(Recomendada)**
- B) Que cuente igualmente.

**4. Página principal de cada sección (hub), por ejemplo `/botas-de-futbol/`.** El boceto no tiene
pantalla de hub; hoy se pinta igual que el listado de niños.
- A) Dejarla con la plantilla del listado hasta que ui-agent diseñe la del hub. **(Recomendada)**
- B) Pedir ya a ui-agent la pantalla del hub antes de seguir con más páginas.

**5. Identificadores para la analítica en los botones y enlaces.** Cada botón y enlace lleva un
atributo con su zona y su destino (por ejemplo, `product-row:product-ejemplo-bota…`), que servirá para
los eventos de Google Analytics cuando se programen (sin Tag Manager, ya decidido).
- A) Mantenerlos con esta forma y usarlos cuando se programe GA4. **(Recomendada)**
- B) Quitarlos hasta entonces y decidir la forma con los eventos.

### Respuestas del usuario (07-12-2026)

"1. si node 26 es mejor y mas actual y 24 se va a quedar obsoleto más rápido prefiero la b / 2. b /
3. a / 4. a / 5. a"

| # | Decisión | Aplicada |
| --- | --- | --- |
| 1 | B: Node 26. Comprobado: es LTS desde octubre de 2026 (fin de soporte abril de 2029; Node 24, abril de 2028) y Vercel la admite y la usa por defecto. | `.nvmrc` = 26, `engines` `>=22.12 <27`, ARCHITECTURE §6.1. |
| 2 | B: 24 primeros + resultados pedidos a una dirección propia en caché. | Pendiente de programar (PENDIENTES §16). |
| 3 | A: una oferta agotada no cuenta para el "desde", listas ni filtros (ya era así). | Deja de ser provisional. |
| 4 | A: el hub usa la plantilla del listado hasta que ui-agent diseñe la suya. | PENDIENTES §16. |
| 5 | A: se mantienen los `data-track-id` para GA4. | Sin cambios. |

---

## Ronda 2 (07-12-2026)

### Qué se ha hecho

| Pieza | Qué hace | Commit |
| --- | --- | --- |
| Listados con más de 24 productos (respuesta 2 B) | La página (estática) trae los 24 primeros; al filtrar o pulsar "Ver más", el navegador pide la tanda a `/api/listing/{idioma}/{ruta}/` con los mismos parámetros de la URL. La respuesta sale de la caché (`unstable_cache` con etiqueta `listing` y una hora en la CDN), sin cookies, con `noindex` y bloqueada en robots.txt. La URL con filtros sigue en `noindex` y el canonical no cambia. Esqueleto mientras carga, aviso con "Reintentar" si falla y foco en la primera fila nueva tras "Ver más". La consulta es la misma en el navegador (≤ 24) y en el servidor (`@repo/core/product-query/listing-query`). | `36784d6` |
| Filtros de precio y de talla | "Precio máximo" (Hasta 30 / 50 / 100 € y "Sin límite"; Amazon sin cifra no cuenta) y "Talla" en píldoras (varias a la vez), como el boceto. | `36784d6` |
| Comparar | Botón "Comparar" junto a Filtrar y Ordenar: pone "Comparar" en cada fila y la bandeja abajo ("Comparar (n de 3)", línea de estado, botón desactivado con menos de 2). No deja pasar de 3 ni mezclar tipos, y dice por qué. La página reserva el alto de la bandeja. | `b47447e` |
| Elegir talla (ficha) | Línea de estado y botón "Elegir talla"; drawer por la derecha con las tallas de las tiendas (la agotada, tachada y dicha), "No sé su talla" (pasos + guía completa) y "Todas las tallas" / "Ver esta talla". Con talla: solo las ofertas que la tienen (y las que no dicen sus tallas) y el "desde" de esa talla. Talla sin ofertas: aviso naranja, tallas cercanas y "Ver todas las tallas". Sin datos de talla: "Comprueba la talla en la tienda". | `0ff5571` |
| `/ir/{oferta}/` | Tabla `outbound_clicks` (oferta, ruta de nuestra web, hora; nada personal) con BRIN y RLS (con la clave pública solo se inserta, solo ofertas de productos publicados, nadie lee) y prueba SQL. La ruta redirige al momento (302, sin caché, `noindex`) y guarda el clic después con `after()`. Botones de salida en pestaña nueva avisada, icono de salida, `rel="sponsored nofollow"` y 2 s "Abriendo la tienda…". Las ofertas de ejemplo siguen sin enlace. | `4a2f5cf` |

Componentes nuevos: `Skeleton`, `CompareButton`, `CompareTray`, `OutboundLink`, `ProductOffers`; en
`@repo/ui`, `SizeOption`/`SizeOptionGrid` y `ActionLink` (el "enlace de acción" del boceto, ahora usado
también en el listado). `ClientMessages` envía a cada página solo los textos de cliente que usa.

### Cifras

- Vitest: 273 pruebas en 40 archivos, todas en verde (antes de la ronda: 243 en 35).
- Playwright: 72 en verde y 2 omitidas (antes: 60 y 2), con axe sin fallos con la bandeja de comparar
  abierta y con el drawer de talla en sus dos vistas.
- Pruebas SQL: 8 archivos en verde (nuevo: `08_outbound_clicks.sql`).
- Presupuestos (gzip): CSS 7,9 KB de 12 en todas. JS: portada 162,0 de 175; hub y listado de niños
  178,2 de 200 (nuevo límite de listados del encargo); ficha 174,2 de 175 (al límite, anotado en
  PENDIENTES §16).

### Desviaciones

| Desviación | Motivo |
| --- | --- |
| "Ver más" trae 24 (el texto del boceto decía 12) | 03 §7.2 habla de páginas de 24 y es la tanda de la dirección de resultados |
| Datos de ejemplo nuevos: 21 botas de adulto "modelo F…Z", tallas de ejemplo y "Adulto" en "Para quién" | Hacía falta un listado con más de 24 y tallas para probar los filtros; todo va marcado como ejemplo |
| El filtro de precio funciona con los precios simbólicos de ejemplo (todos 0 €) | No hay cifras reales todavía |
| Presupuesto de JS de los listados: 200 KB (ARCHITECTURE.md decía 175 para todas las páginas públicas) | Lo fija el encargo de esta ronda; ARCHITECTURE.md §4.9 actualizado |
| El botón de la bandeja no lleva a ninguna página | El comparador no está diseñado (pregunta 3) |
| Textos inventados donde el boceto no los tenía: "Solo se comparan productos del mismo tipo…", "Puedes comparar hasta 3…", "El comparador estará disponible muy pronto.", "Talla cercana: …" (singular) | CLAUDE.md obliga a decir por qué no se añade; el boceto decía "se diseña en la siguiente tanda", que es interno |
| "Elige una talla o pulsa «Todas las tallas»." (el boceto decía «Ver todas las tallas») | El botón del pie del drawer se llama "Todas las tallas" |
| Con talla elegida, las ofertas que no dicen sus tallas se siguen viendo, pero no cuentan para el "desde" de esa talla | No inventar datos (pregunta 4) |
| Paginación rastreable `?pagina=2` no programada | Haría dinámica la página (pregunta 1) |
| `/go/` también va en robots.txt | Es la ruta interna a la que se reescribe `/ir/` |

### Preguntas para el usuario

**1. Páginas numeradas para Google en listados largos.** La estrategia SEO (03) y el boceto prevén
"Página 1 · Página 2" con direcciones propias (`?pagina=2`) para que Google llegue a todos los productos
de una categoría grande. Hoy "Ver más" carga el resto en la misma página, y Google solo ve los 24
primeros de cada categoría (las fichas siguen enlazadas desde colecciones y otras páginas).
- A) Generar por adelantado una página estática por cada número (`/botas-de-futbol/pagina/2/`), con
  sus 24 productos y enlazada bajo "Ver más". Sigue saliendo de la caché. **(Recomendada)**
- B) `?pagina=2` en la misma dirección: más simple, pero esa página deja de salir de la caché.
- C) No hacer páginas numeradas hasta que alguna categoría pase de 24 productos reales.

**2. Presupuesto de JavaScript de la ficha.** Con "Elegir talla" la ficha pesa 174,2 KB de 175: la
próxima pieza (por ejemplo "¿El precio no coincide?") ya no cabría.
- A) Subir la ficha a 200 KB como los listados (es la otra página con herramientas). **(Recomendada)**
- B) Mantener 175 KB y aligerar antes de añadir nada (cargar la tabla de ofertas en dos partes).

**3. Botón "Comparar" de la bandeja mientras no haya comparador.** La pantalla del comparador aún no
está diseñada. Hoy el modo comparar funciona (elegir 2 o 3) y el botón dice "El comparador estará
disponible muy pronto."
- A) Dejarlo así y pedir a ui-agent la pantalla del comparador en la siguiente tanda. **(Recomendada)**
- B) Ocultar el botón "Comparar" del listado hasta tener el comparador.
- C) Llevar a una página provisional con una tabla sencilla de los productos elegidos.

**4. Ofertas que no dicen sus tallas, al elegir una talla.** Algunas tiendas (Amazon sin API, por
ejemplo) no nos dicen qué tallas tienen. Hoy, al elegir la 32, esas ofertas se siguen viendo (pueden
tenerla), pero no cuentan para el "desde" de la talla 32.
- A) Como ahora: se ven, sin contar para el "desde". **(Recomendada)**
- B) Ocultarlas al elegir una talla.
- C) Verlas en un grupo aparte, "No nos dicen sus tallas".

### Respuestas del usuario a la ronda 2 (07-12-2026)

"1. a / 2. no se lo que es mucho o poco. esto te lo dejoo a ti. / 3. a / 4. a"

| # | Decisión | Estado |
| --- | --- | --- |
| 1 | A: una página estática por tanda (`/{categoria}/pagina/2/`). | Por programar (PENDIENTES §16). |
| 2 | Delegada: la ficha pasa a 200 KB, como los listados (tiene Elegir talla y ofertas por talla; la base del framework son unos 137 KB, así que sigue siendo ligera en móvil). | `scripts/check-budgets.mjs`, ARCHITECTURE §4.9, 10-wpo. |
| 3 | A: se mantiene el mensaje "muy pronto"; ui-agent diseña la pantalla del comparador. | Encargado. |
| 4 | A: las ofertas que no dicen sus tallas se ven, pero no cuentan para el "desde" de esa talla. | Ya era así; deja de ser provisional. |

---

## Ronda 3: paginación (07-12-2026)

Encargo: respuesta 1 A de la ronda 2, una página estática por tanda (`/{categoria}/pagina/2/`), con el
resto de la regla de 03 §7.2 (actualizada: la ruta sustituye a `?pagina=2`).

### Qué se ha hecho

| Pieza | Qué hace |
| --- | --- |
| Rutas | `[...path]` reconoce `/{base}/pagina/{n}/` en hubs, subcategorías y secciones (`lib/listing/pagination.ts`; segmento por idioma en `i18n/routing.ts`). Las páginas de hubs y servicio se compilan con sus numeradas (`/botas-de-futbol/pagina/2/` es estática; `check:static` lo comprueba). `/pagina/1/` → 308 a la URL sin número; número fuera de rango o mal escrito (`0`, `02`, `dos`) → 404. |
| SEO | Canonical y `og:url` a sí misma, title "… – página 2 \| {marca}", JSON-LD CollectionPage con la URL de la página y el ItemList de sus productos. Fuera del sitemap (aún no existe; anotado). |
| Pie del listado | `Pagination` ("Página 1 · Página 2", boceto): `<a href>` rastreables a todas las páginas, la actual con `aria-current` y en seminegrita, 13 px en negro, 24 px de alto mínimo, `data-track-id="listing-pagination:{ruta}"`. Junto a "Ver más". |
| "Ver más" y filtros | La página N trae sus 24 en el HTML; "Ver más" pide desde la fila siguiente (`?desde=48` en la 2). Con filtros u otro orden, los resultados empiezan en la 1 (como en la ronda 2) y se ocultan los enlaces a páginas. En la página N la última miga ya no es la actual (lleva a la 1). |
| Slug reservado | Migración `20261207000300`: `reserved_slugs` admite el ámbito `*` (cualquier nivel) con `pagina`; `check_page_path` rechaza ese segmento en cualquier ruta (también marcas, guías y fichas). Test SQL `09_pagination_slug.sql`. |

### Cifras

- Vitest: 285 pruebas en 42 archivos (antes 273 en 40). Playwright: 90 en verde y 2 omitidas (antes 72),
  con axe sin fallos en `/botas-de-futbol/pagina/2/`. Pruebas SQL: 9 archivos.
- Presupuestos (gzip): CSS 7,9 KB de 12 en todas; JS de `/botas-de-futbol/`, `/ninos/` y `/pagina/2/`
  178,4 de 200 (la paginación se pinta en el servidor: +0,2 KB); ficha 174,2 de 200; portada 162,0 de 175.

### Desviaciones

| Desviación | Motivo |
| --- | --- |
| El pie enlaza todas las páginas, no solo anterior y siguiente | Es lo que dibuja el boceto ("Página 1 · Página 2"); incluye anterior y siguiente (pregunta 1) |
| La página actual va en seminegrita | El boceto no la distingue a la vista; sin marca visible solo la oiría el lector de pantalla |
| Enlaces a páginas ocultos con filtros u otro orden | Describen el listado sin filtros: con filtros, "Página 2" marcada como actual sobre resultados que empiezan en la 1 confundiría |
| ItemList con posiciones desde 1 en cada página | Coherente con `numberOfItems` (los productos de esa página) |
| `/{categoria-renombrada}/pagina/2/` da 404 | La tabla `redirects` se consulta con la ruta exacta; anotado en PENDIENTES |
| El resto de la página (Respuesta corta, FAQ…) se repite en la 2 | No está definido (pregunta 2) |

### Preguntas para el usuario

**1. Pie de paginación cuando haya muchas páginas.** Hoy se enlazan todas ("Página 1 · Página 2"). Con
una categoría de 300 productos serían 13 enlaces seguidos; con 1.000, 42.
- A) Enlazarlas todas siempre (lo más sencillo para Google; en el móvil ocupan varias líneas).
- B) Mostrar la primera, la última y las dos de cada lado de la actual ("Página 1 · … · 4 · 5 · 6 · … ·
  13"). Google sigue llegando a todas saltando de una a otra. **(Recomendada)**
- C) Solo "Página anterior · Página siguiente".

**2. Textos de la categoría en la página 2 y siguientes.** Hoy la página 2 repite la Respuesta corta,
"También te puede servir" y las preguntas frecuentes de la 1 (y sus datos estructurados de preguntas).
- A) Dejarlos solo en la página 1: la 2 y siguientes muestran solo los productos y el pie. Evita
  contenido repetido para Google. **(Recomendada)**
- B) Repetirlos en todas (como ahora).

### Respuestas del usuario a la ronda 3 (08-12-2026; aplicadas en la ronda 4, 12-12-2026)

- **1: B.** Pie recortado: la primera, la última y las vecinas de la actual, con "…" donde se saltan
  páginas ("Página 1 · … · Página 4 · Página 5 · Página 6 · … · Página 13"). Los "…" no son enlaces y
  no se anuncian. Con 7 páginas o menos, todas y sin "…" (ver ronda 4).
- **2: A.** Respuesta corta, "También te puede servir", preguntas frecuentes y su `FAQPage`, solo en
  la página 1.
