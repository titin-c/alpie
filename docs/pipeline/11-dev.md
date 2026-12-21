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

## Ronda 4 (12-12-2026)

Encargo: avisos opción C en el código, respuestas de la ronda 3 (paginación) y los ajustes de la
revisión del usuario en local que no necesitan diseño nuevo (PENDIENTES §18.2 en parte, 18.3, 18.4,
18.5 en parte, 18.7 y 18.8).

### Qué se ha hecho

| Pieza | Qué hace |
| --- | --- |
| Avisos opción C | Traído el trabajo de `wip/avisos-opcion-c` (cherry-pick, probado y completado). `InlineAlert`: `short` (icono #C84A00 y texto #A63A00, 13 px 500, sin fondo), `alert` (línea #C84A00 de 3 px a la izquierda, 12 px de aire, icono naranja y texto negro) y `note`. En contexto oscuro los naranjas pasan a #FF6A13 sin cambiar de clase. `PriceCheck` ("Hace 3 días") y "Agotado" de la tabla de ofertas usan el corto; talla agotada, sin datos de talla y fallo al cargar, el largo. Los diálogos no cambian. 06 pasa a v3.1. |
| Paginación (ronda 3, 1 B) | `pageWindow`: primera, última y vecinas de la actual con "…" (`<li aria-hidden>`, no es enlace ni se anuncia). Con 7 páginas o menos, todas (caben en los mismos 7 huecos que el pie recortado más largo). Un "…" nunca sustituye a una sola página. Tests con 1, 2, 7, 8 y 13 páginas. |
| Paginación (ronda 3, 2 A) | `withFirstPageContent`: en la página 2 y siguientes no hay Respuesta corta, "También te puede servir" ni preguntas frecuentes, ni `FAQPage` (el JSON-LD sale de los mismos datos). El bloque negro del asistente sí sigue. |
| Bloques oscuros seguidos (§18.4) | `data-dark-section` en `FeatureBlock`, `Hero` y el pie, y la variante `after-dark` (base.css): un bloque oscuro justo detrás de otro, o el pie tras un último bloque oscuro, va sin margen. Portada ("Cómo elegimos" + pie) y página 2 del listado (bloque del asistente + pie), pegados. |
| Carrusel corto (§18.3) | `carouselFit`: si caben todos (escritorio: 4 productos o 5 colecciones; móvil: 1), los elementos se reparten el ancho (`basis-0 grow`) y se ocultan posición, barra, flechas y pausa. Se decide en el servidor por número de elementos: sin salto al cargar. "Por presupuesto" (4) ya no deja hueco en escritorio; en el móvil sigue como carrusel (no caben). |
| Pie (§18.5) | Párrafos y enlaces a 300 (antes, enlaces y botón a 400 por herencia), rótulos a 500 (`Overline weight="medium"`). Línea final "© {año} {marca}" (`brand.name`, año del sistema al generar la página) y `nav` "Textos legales": Aviso legal, Privacidad y Cookies en `/aviso-legal/`, `/privacidad/` y `/cookies/` (rutas de 03, páginas aún sin hacer), con `data-track-id="footer-legal:…"`. Frases de afiliación sin tocar. Contraste: blanco 18,9:1 y verde 6,9:1 sobre #111111. |
| Quitar todos (§18.7) | En la bandeja, enlace de acción "Quitar todos" (texto y aspecto de Filtrar) con el patrón Deshacer de Guardar y del comparador: "Quitados de la comparación. Deshacer" en la región de estado, sin desaparecer solo; la bandeja sigue a la vista con 0 hasta que se marque otro. Foco a "Deshacer" y, al deshacer, a "Quitar todos". |
| Escala de importancia (§18.8) | Chip de filtro aplicado: de 44 px y 14 px a S (32 px, 13 px; zona táctil de 40 px, como el Botón S y como dice 06 §7.2). Filtrar y Ordenar son M (40 px). Regla 13 en 06 §8.1. Revisado el listado: el botón "Comparar" M de cada fila (más grande que su fila de metadatos) desaparece; no hay más casos de un hijo más grande que su padre. |
| Filas y Comparar (§18.2) | Ver "Valores propuestos". "Comparar" es un botón de icono de 44 px (Phosphor Light `scales`, `IconButton appearance="toggle"`) bajo el corazón, siempre visible, con `aria-pressed` y nombre "Comparar: {producto}"; pulsado, negro con icono blanco y foco de anillo separado. La bandeja aparece al marcar el primero y se va al quitar el último. |

### Valores propuestos (§18.2)

- **Imagen de la fila: 96 px en móvil y 128 px en escritorio** (antes 72 y 96). Mismos tokens
  (`--spacing-row-image`, `--spacing-row-image-lg`) con valor nuevo: el esqueleto de carga y el hueco
  del estado vacío crecen a la vez. 96 es el tamaño que ya tenía escritorio (escalón conocido) y 128
  sube un tercio, múltiplo de 4/8 de la rejilla; en el móvil, 96 + 16 + 44 deja unos 200 px para el
  texto en 375 px, que sigue en dos o tres líneas. Se añaden 128 y 256 a `images.imageSizes` (1× y 2×).
- **Aire: 16 px arriba y abajo en móvil, 24 px en escritorio** (antes 12) y 16 px entre columnas
  (antes 12). Escalones de la escala de 4 px (`spacing-4`, `spacing-6`); 24 px es el aire interior que
  ya usan los bloques en escritorio.
- **Barra superior:** queda "Filtrar" y "Ordenar" (cada uno la mitad en móvil). El botón "Comparar" de
  la barra ya no hace falta: el modo Comparar desaparece porque cada fila tiene su botón.

### Cifras

- Vitest: 305 pruebas en 43 archivos (antes 285 en 42). Playwright: 105 en verde y 3 omitidas (antes
  90), con `e2e/layout.spec.ts` nuevo (bloques oscuros, carrusel corto y pie) y axe sin fallos en
  portada, listado, página 2, ficha, 404, filtros, bandeja de comparar y "Elegir talla".
- Presupuestos (gzip): CSS 8,0 KB de 12; JS portada 162,3 de 175; listados 179,9 de 200 (+1,5 KB:
  bandeja con Quitar todos y Deshacer); ficha 174,5 de 200.
- `next dev`: portada, `/botas-de-futbol/`, `/pagina/2/`, `/ninos/` y ficha sin errores de consola
  (también al marcar, Quitar todos y Deshacer).

### Desviaciones

| Desviación | Motivo |
| --- | --- |
| Paginación: una página a cada lado de la actual | El encargo dice "las dos de cada lado", pero el ejemplo elegido por el usuario ("1 · … · 4 · 5 · 6 · … · 13") muestra una a cada lado; se sigue el ejemplo (pregunta 1) |
| Paginación: los enlaces siguen diciendo "Página N" | Es el texto del boceto; el ejemplo de la pregunta usaba solo números (pregunta 2) |
| "Comparar: {producto}" con dos puntos | Igual que "Guardar en mi lista: {producto}" |
| Icono `scales` y la bandeja con su flecha de siempre | El de la fila es un estado (marcado o no); el de la bandeja es el icono de acción del botón |
| Chip a 500 (06 §7.2 dice 600) | Ya estaba a 500; con 600 pesaría más que Filtrar (400) y va contra la escala de importancia. Apuntado en PENDIENTES |
| CLAUDE.md: "nunca dos oscuros pegados" → "pegados, sin margen blanco" | Lo pidió el usuario (§18.4); cambia también 06 §8.1, regla 2 |
| Bandeja vacía tras "Quitar todos" sigue a la vista | Patrón de Deshacer del proyecto: el mensaje no desaparece solo (WCAG 2.2.1) |

### Preguntas para el usuario

**1. ¿Cuántas páginas junto a la actual en el pie de paginación?** Tu ejemplo era "1 · … · 4 · 5 · 6 ·
… · 13" (una a cada lado), y es lo que está hecho. La pregunta decía "las dos de cada lado".
- A) Una a cada lado, como tu ejemplo. Más corto en el móvil. **(Recomendada)**
- B) Dos a cada lado ("1 · … · 3 · 4 · 5 · 6 · 7 · … · 13").

**2. ¿Texto de los enlaces de página?** Hoy: "Página 1 · … · Página 4 · Página 5 · Página 6 · … · Página
13" (en el móvil ocupa dos líneas).
- A) Solo números, como tu ejemplo ("1 · … · 4 · 5 · 6 · … · 13"); el lector de pantalla sigue oyendo
  "Página 4". **(Recomendada)**
- B) Dejar "Página N" en todos (como el boceto).

**3. Filas más grandes en el móvil.** Con imagen de 96 px y más aire se ven unas 2,5 filas en la
primera pantalla de un móvil de 375 × 812 (el design system pedía al menos 3; antes ya se quedaba
cerca de 3).
- A) Aceptarlo: prima que se vean más grandes, como pediste. **(Recomendada)**
- B) Volver a 12 px de aire en el móvil (solo escritorio con 24 px) para ganar unas 0,2 filas.

## Ronda 5 (12-12-2026)

Encargo del usuario ("todo de una vez"): textos SEO de la portada (03 §14), navegación y listado
(08-ui, "Navegación y listado", respuestas 1 A, 2 A, 3 C y 4 A), comparador (pantalla 7 del boceto) y
las dos frases de afiliación del pie (PENDIENTES §18.5).

### Frases de afiliación (PENDIENTES §18.5)

| Frase | Decisión (usuario, 12-12-2026) | En el código |
| --- | --- | --- |
| "Si compras desde nuestros enlaces, la tienda nos paga una pequeña comisión. A ti no te cuesta más." | Se queda en el pie y va también junto a los botones "Ver en la tienda": la LSSI (art. 20) obliga a identificar las comunicaciones comerciales | Pie (`SiteFooter.affiliate`) y, junto a los botones de tienda, la línea `Offers.affiliate` bajo la tabla de ofertas de la ficha (ya estaba) y bajo la tabla del comparador (nueva, el mismo texto y estilo). Los listados no tienen botones de tienda |
| "Como afiliado de Amazon, obtengo ingresos…" | Solo con el alta en Amazon Afiliados | Bandera `amazonAssociatesEnrolled` en `packages/brand/src/brand.ts` (hoy `false`) y `amazonDisclosureText()`; el pie la pinta solo si está encendida. El acuerdo operativo del programa exige mostrarla desde el alta. Pruebas con la bandera apagada y encendida |

Recordatorio automático del alta en Amazon (usuario: "programa recordarte de ponerlo cuando lo demos de
alta. yo no me acordaré"). Salta por el hecho, no por una fecha:
- **Registro del servidor**: `apps/web/src/lib/data/amazon-disclosure-guard.ts`. Al leer la portada, un
  listado, sus resultados o una ficha, si hay una oferta real de Amazon (no de ejemplo) con la bandera
  apagada, `console.error` con el ajuste (`amazonAssociatesEnrolled: true`) y su archivo.
- **Compilación**: `scripts/check-amazon-disclosure.mjs` falla si hay ofertas reales de Amazon de
  productos publicados con la bandera apagada. Corre antes de `next build` de la web (también en
  Vercel) y en la CI (`pnpm check:amazon`). Mira `CATALOG_DATABASE_URL` o, si no, la API pública de
  Supabase; sin ninguna (hoy), solo hay datos de ejemplo y pasa. Los datos de ejemplo (`is_example`)
  nunca cuentan: el seed y los datos de ejemplo ya traen ofertas de Amazon.
- **Pruebas**: Vitest de la bandera (encendida y apagada) y del aviso; `db:check` crea la base con el
  seed (pasa), inserta una oferta real de Amazon publicada y comprueba que el script falla.
- **Panel**: no tiene todavía resumen diario ni alertas; apuntado en PENDIENTES §15.
- **CLAUDE.md** ("Afiliación"): la línea sobre poner la bandera al darse de alta no la escribe dev-agent
  (CLAUDE.md solo lo cambia el usuario); propuesta en el informe de la ronda.

### Qué se ha hecho (commits en main)

| Commit | Bloque | Qué cambia |
| --- | --- | --- |
| `80cd464` | Afiliación | Lo de arriba |
| `0fceba0` | Portada (03 §14.4-14.8) | Title "Tiendas de fútbol online: compara precios \| {marca}" (la marca sale de `@repo/brand`), description, H1 "Tiendas de fútbol online, comparadas con criterio", entradilla, bloque "Cómo comparamos las tiendas de fútbol online", 4 preguntas frecuentes con `FAQPage`, `WebSite.description`, `WebPage` con `about` y `mainEntity`. Fotos decorativas con `alt=""`. "Material de fútbol" no sale en la portada |
| `2df5134` | Navegación (08-ui 1 A, 2 A, 3 C, 4 A) | Megamenú (disclosure) con foto de la categoría y grupos en 4 columnas; en el móvil, menú por niveles. Columna de subcategorías de 240 px en escritorio y fila de chips en el móvil. Listado en dos columnas con fotos de 140 px. Buscador a la derecha en todas las páginas |
| `3af46f4` | Comparador (boceto 7; 1 A, 2 A, 3 A) | `/comparar/?ids=…`: tabla real con nombres fijos arriba (`scroll-padding-top` medido), precio con salida a tienda, atributos comparables, "Sin dato", "Solo diferencias", quitar con Deshacer y foco, avisos de otro tipo y de productos que ya no existen, 1 producto, cargando y error. La bandeja del listado lleva al comparador y se guarda en la pestaña (`sessionStorage`): "Añadir más" vuelve a la lista de la que se venía (`?desde=`, solo rutas internas) con los ya elegidos. Seed: `audience`, `surface` y `closure` comparables |

Cifras al cerrar el comparador: Vitest 335 pruebas (49 archivos); e2e 140 pasan y 8 se saltan (las de un
solo proyecto); axe sin fallos en portada, listados, ficha, comparador (normal, con avisos y sin ids) y
con los menús abiertos. Presupuestos: portada JS 162,8 de 175 KB; listados 181,5 de 200; ficha 175,3 de
200; comparador 175,2 de 200; CSS 8,3 de 12 KB. `next dev` sin errores en consola en las páginas
principales y el comparador (375 y 1280).

### Desviaciones

- **Fotos de categoría**: la consulta a unsplash.com y pexels.com quedó bloqueada en el entorno de trabajo;
  sin poder comprobar la página de origen no se añade ninguna foto nueva. Fútbol sala, Balones, Guantes,
  Espinilleras, Camisetas y Entrenador y árbitro llevan el hueco "Foto prevista" (PENDIENTES §18).
- **Boceto**: las pantallas 1, 2 y 7 no se han actualizado con las variantes elegidas (PENDIENTES §18);
  sí el comentario antiguo de los avisos en el CSS.
- **Orden de las filas del comparador**: el del `sort_order` del seed (Para quién, Tipo de campo, Cierre),
  como dice 08-ui; el boceto las pinta en otro orden. Pregunta al usuario.
- **Comparador sin ids válidos**: estado provisional (título "Comparar", "No hemos podido cargar la
  comparación." y enlace a Inicio), sin diseño de ui-agent.
- **Migas del comparador**: "Comparar" como texto con `aria-current` (prop nueva `currentLabel`), no como
  enlace: su URL cambia al quitar productos.
- **Bandeja en `sessionStorage`**: 08-ui habla de "la bandeja guardada"; se guarda solo en la pestaña (se
  olvida al cerrarla), sin decisión expresa del usuario sobre cuánto debe durar. (Resuelto después: en
  el dispositivo, respuesta 5 B, abajo.)
- **"Cómo comparamos…"** (resuelto después, respuestas B y B, abajo): el texto nuevo sigue marcado como ejemplo hasta que lo apruebe el equipo, y
  `Organization.description` queda vacía (la propuesta de 03 dice "material de fútbol").
- **Precio de ejemplo** "00,00 €" con espacio de no separación: no se parte antes de "€" en columnas
  estrechas.

### Lecciones (también en `.claude/agents/dev-agent.md` y `docs/APRENDIZAJE.md`)

- Al cambiar la forma de los datos de una función con `unstable_cache`, cambiar su clave (`'v2'`): la
  compilación leía la entrada vieja y fallaba.
- `useSyncExternalStore` para estado guardado en el navegador en vez de `setState` en un efecto (regla
  `react-hooks/set-state-in-effect`).
- Islas de cliente con textos de un espacio de nombres que no está en `CLIENT_NAMESPACES`: envolverlas en
  `ClientMessages extra` (el comparador usaba `Product` y fallaba solo en el navegador).

### Respuestas del usuario a las preguntas de la ronda 5 (12-12-2026)

"1 B, 2 B, 3 B, 4 A, 5 B, 6 B, 7 A", según el orden en que el coordinador las presentó al usuario (no es
el orden del informe de dev-agent; donde no coincide se indica abajo):
- **Fotos de las 6 categorías: B**, reintentar en otra sesión con acceso a Unsplash y Pexels. Sin código;
  en PENDIENTES §18.
- **"Cómo comparamos las tiendas de fútbol online": B**, aprobado tal cual: sin la marca "Ejemplo".
- **`Organization.description`: B**, la misma frase que `WebSite.description` (`@repo/brand`).
- **Orden de las filas del comparador: A**, el del seed (Para quién, Tipo de campo, Cierre). Sin cambios.
- **Bandeja de comparar: B**, guardada en el dispositivo como "Mi lista" (`localStorage`, con el evento
  `storage` y `useSyncExternalStore`). Se leen con tolerancia: fuera lo que no tiene forma, los
  repetidos y los de otro tipo que el primero; el comparador la reescribe solo con lo que de verdad
  compara (sin ids que ya no existen). Al hidratar, la bandeja no está en el HTML del servidor y
  aparece después, como capa fija abajo: no mueve el contenido (prueba e2e: recarga sin errores).
- **Frase de afiliación: B**, una vez por pantalla: en la ficha y en el comparador, solo junto a los
  botones de tienda; en el resto, en el pie. Átomo nuevo `AffiliateNote` (`placement` `footer` u
  `offers`, atributo `data-affiliate`) y una regla en base.css que oculta la del pie si la página pinta
  la de `offers`. No es una prop del pie porque el pie va en el layout, que no sabe qué página tiene
  debajo: lo decide la propia página al pintar su frase. El comparador con 1 producto (sin tabla ni
  botones de tienda) deja la del pie. Pruebas: unitarias del pie y de la tabla de ofertas, y e2e en
  portada, listado, ficha, comparador y comparador con 1 producto.
- **Etiquetas cortas del menú: A**, las confirma seo-agent antes del lanzamiento (PENDIENTES §18).

Cifras tras aplicarlas: Vitest 336; e2e 150 pasan y 8 se saltan; presupuestos: portada JS 162,8 de 175 KB,
listados 181,6 de 200, ficha 175,4 de 200, comparador 174,0 de 200, CSS 8,4 de 12 KB; `next dev` sin
errores en consola.

## Ronda 6 (12-12-2026)

Encargo: acabar la parte pública ya diseñada (boceto 4, 5 y 6): regalos con ruleta, asistente, guías,
los hubs y categorías que daban 404 y el sitemap. Legales, buscador, 404/error y cookies, no (los
diseña ui-agent ahora); sus enlaces se quedan como estaban.

### Qué se ha hecho (commits en main)

- `a9722da` **Hubs, guías y regalos.** Datos de ejemplo de todos los hubs y categorías del menú y de
  la portada (botas por campo y cierre, fútbol sala, balones por talla, guantes, espinilleras,
  camisetas, entrenamiento, porterías, árbitro y las tres entradas "Para…"), con URL, title y H1 de 03
  §3; el nombre del producto lleva género ("Todos los balones", "Todas las botas"). `/guias/{slug}/`
  pinta guía (boceto 6), regalos (boceto 4) o lista (`botas-de-futbol-baratas`, `…-por-menos-de-30/50/100-euros`,
  `mejores-botas-de-futbol`, con la plantilla del listado); índice `/guias/`; "Cómo elegimos" en el
  resolutor `[...path]`. Regalos: tramos (`TierButton`, estado anunciado, nota de Amazon), tramo sin
  ideas con los tramos de al lado, "Si no sabes cuál elegir", carruseles por tipo de idea, Ruleta
  (más de 6 ideas seguras para la edad y el tramo; giro de 900 ms con nombres cada 120 ms, nada con
  reducir movimiento; nunca repite la anterior; foco al nombre la primera vez y anuncio después;
  Guardar y Compartir de la idea), "Si no sabes su talla", "Otras edades y para quién" y FAQ. JSON-LD
  por tipo (03 §7.6.2): guía WebPage + Article (+ FAQPage), regalos CollectionPage + ItemList, lista
  CollectionPage + ItemList + Article, índice CollectionPage, "Cómo elegimos" AboutPage. Migas
  temáticas (03 §7.1.2). Enlace del pie "Talla de balón" corregido (daba 404).
- `4aedaea` **Asistente.** `/encuentra-tu-bota/` (isla de cliente, respuestas en el navegador con
  `useSyncExternalStore`) y `/encuentra-tu-bota/resultado/?quien=…&campo=…&gasto=…&cordones=…`
  (servidor, noindex, follow). Lógica en `apps/web/src/lib/boot-finder/` con pruebas: hasta 3 botas en
  orden editorial; si faltan, el tramo de gasto siguiente (se dice en la fila y arriba) y después sin
  la pregunta 4; nunca se cambia quién juega ni el campo; con tope de gasto, nada sin precio válido
  (Amazon); pista = zapatillas de fútbol sala; "No lo sé" / "Juega en varios" = una sección por campo
  con "Cómo saber en qué campo juega"; sin botas, E7.
- `a9d8aa4` **Sitemap y pruebas.** `/sitemap.xml` + `sitemap-catalog.xml`, `sitemap-content.xml`,
  `sitemap-products-1.xml`: solo URL canónicas indexables con lastmod, nunca páginas numeradas; con
  datos de ejemplo (todo noindex) salen vacíos, que es lo correcto. e2e nuevos (`ronda6.spec.ts`, axe y
  consola en las 12 páginas nuevas).

### Cifras

Vitest 357 (antes 336); e2e 218 pasan y 8 se saltan; `check-static` 11 rutas; `db:check` OK; `next dev`
sin errores de consola en las páginas nuevas (375 y 1280). Presupuestos (JS gzip; CSS 8,6 de 12 KB):

| Página | JS | Límite |
| --- | --- | --- |
| Regalos 11 y 12 años | 174,1 KB | 175 |
| Guía talla de balón | 167,8 KB | 175 |
| Índice `/guias/` | 155,7 KB | 175 |
| Cómo elegimos | 163,1 KB | 175 |
| Hub de balones / listados | 182,1 KB | 200 |
| Lista "botas baratas" | 182,1 KB | 200 |
| Asistente / resultado | 160,3 / 167,1 KB | 200 |

Regalos cabe con 0,9 KB de margen: primero pesaba 187,6 KB (la ruta cargaba también el JS del listado).
Se arregló sin subir límites: islas grandes con carga diferida, teselas y filas pintadas en el servidor
y la Ruleta sin la foto del bloque. `check-budgets.mjs` cuenta ahora también los trozos cargados al
hidratar (antes la cifra salía corta).

### Textos "Ejemplo" pendientes de aprobación (PENDIENTES §16)

- Respuestas cortas, "Qué mirar" y preguntas frecuentes de cada hub y categoría nuevos (las respuestas
  dicen "Respuesta aprobada por el equipo.").
- Guías: "Respuesta corta" de cada una (las de talla de botas, tacos y primeras botas son frases
  nuevas; la de talla de balón es la del boceto); secciones con "Texto de la guía aprobado por el
  equipo, con su fuente."; pasos de "Cómo medir el pie"; tabla de tacos (siglas y campos de la
  respuesta A1 del 05-12-2026; MG sin fuente); preguntas frecuentes.
- Regalos: motivos de las ideas nuevas (pizarra táctica, calendario de adviento, guantes, espinilleras,
  camisetas), preguntas frecuentes por página, "Ver todas las ideas" (cuando no hay tramo al lado con ideas).
- "Cómo elegimos": "Precios que ya no cuentan" y "Quiénes somos" (este con la frase aprobada de
  CLAUDE.md); el resto son frases ya aprobadas (portada y pie).
- Asistente: "Te recomendamos esta/estas N", "No es como pediste en los cordones…", "…de más precio",
  "Ahora no tenemos botas para este campo con tus respuestas." y el resumen de respuestas en una línea.

### Desviaciones

- Migas de guías temáticas (03 §7.1.2: "Inicio › Balones de fútbol › Talla de balón"); el boceto 6
  dice "Inicio › Guías › Talla de balón". Pregunta 1.
- Regalos: sin "Vista compartida" (necesita `/seleccion/`), sin estados de carga y error (el tramo
  filtra en el navegador, no pide nada) y sin la foto en el móvil (el boceto la oculta allí).
- Asistente: sin modal "¿Empezar de nuevo?" (borra al pulsar), sin "Ver precios" por fila (el nombre ya
  lleva a la ficha), sin "Guardar las 4" y sin fotos en las opciones (hueco gris). La pregunta va como
  h2 en estilo de título (el H1 es "¿Qué botas necesitas?", como el boceto; 06 decía H1).
- Índice `/guias/`, páginas de entrada y hubs nuevos, sin boceto propio: plantilla del listado y piezas
  aprobadas.
- "Regalos para árbitros de fútbol" (H1) en vez de "Regalos para árbitros" (03), para llevar la palabra
  clave; título de temporada del hub de regalos sin año.
- Tabla de tallas de balón: sin fuente aprobada se pinta solo la nota del estado "Sin fuente" (no la
  tabla con "Pendiente de fuente aprobada").

### Preguntas para el usuario

1. **Migas de las guías.** El boceto pone "Inicio › Guías › Talla de balón"; la estrategia SEO (03)
   pide colgar la guía del tema ("Inicio › Balones de fútbol › Talla de balón") para reforzar el hub.
   A) Por tema, como 03 (recomendada; es lo programado). B) Siempre "Guías", como el boceto.
2. **"Empezar de nuevo" en el asistente.** El boceto pide un aviso "¿Empezar de nuevo? Se borran tus
   respuestas" antes de borrar. A) Programar el aviso en la próxima ronda (recomendada). B) Dejarlo
   así: el botón ya dice lo que hace y solo hay 4 preguntas.
3. **Regalos en el móvil, casi en el límite de peso** (174,1 de 175 KB). A) Dejarlo y vigilarlo
   (recomendada; cualquier pieza nueva en regalos obliga a quitar otra). B) Subir regalos a 200 KB
   como los listados, porque filtra y tiene ruleta.

## Ronda 7 (12-12-2026)

Encargo: terminar la parte pública. El usuario respondió "avanza con todo lo recomendado" a las
preguntas de 08-ui ("Pantallas públicas restantes": 1 A, 2 A, 3 B, 4 A, 5 A, 6 A, 7 A, 8 B) y a las de
la ronda 6 (1 A migas por tema, 2 A aviso "¿Empezar de nuevo?", 3 A regalos sigue a 175 KB). Detalle en
08-ui.md, "Respuestas del usuario a pantallas públicas restantes".

### Qué se ha hecho (commits en main)

- **Textos legales** (`/aviso-legal/`, `/privacidad/`, `/cookies/`; noindex): plantilla `LegalTemplate`
  con índice en columna fija en escritorio (3 B) y plegable en el móvil; huecos [Titular], [NIF],
  [Dirección], [Correo de contacto] y [Fecha] como `DatoPendiente`, leídos de `packages/brand`
  (`holder`, `legalUpdatedAt`); texto legal solo como "Relleno"; créditos de las fotos en tabla con
  miniatura, autor y web (4 A), última sección del aviso legal (5 A), generados desde `credits.json`.
- **Comprobación automática** (`scripts/check-legal.mjs`, tras `next build`): con `VERCEL_ENV=production`
  la compilación falla si queda un hueco o un "Relleno"; en local, CI y vistas previas solo avisa.
  Probado: con la variable, salida 1; sin ella, 0.
- **"Afiliación" y "Autenticidad de camisetas"** (enlazadas desde el pie): plantilla de texto largo,
  borradores "Ejemplo" con las frases aprobadas (frase de afiliado vigente; la autenticidad es
  responsabilidad de cada tienda) y "Relleno" donde falta dato. Noindex mientras sean ejemplo.
- **404 y error** (§12, 6 A): buscador, los tres accesos de la portada e "Inicio"; el error, con
  "Reintentar" e "Inicio".
- **Asistente**: "Empezar de nuevo" abre el aviso "¿Empezar de nuevo? Se borran tus respuestas."
  (`AlertDialog` nuevo en @repo/ui, `role="alertdialog"`, foco en Cancelar, carga diferida).
- **Contraste**: en contexto oscuro el error pasa a #FF6A13 con texto blanco (registrado en 06 §7.8).
- **Cookies** (§13, 7 A): franja abajo con "Rechazar" y "Aceptar" iguales y "Configurar" como enlace;
  panel por la derecha con Analítica sin marcar, que se abre también desde "Configurar cookies" del pie
  y de la política. Sin isla de React: script en línea con delegación de clics y `<dialog>` nativo.
  Cookie `consent` (granted/denied). GA4 solo tras aceptar y solo si hay
  `NEXT_PUBLIC_GA_MEASUREMENT_ID` (formato `G-…`; sin ID no se carga nada); al rechazar se borran las
  cookies `_ga`. Eventos de `lib/analytics/events.ts`: `select_content` por cada `data-track-id` y
  `outbound_click` en `/ir/` (ARCHITECTURE §4.6).
- **Buscador** (§9): sugerencias en la cabecera (combobox ARIA 1.2: flechas con vuelta, Intro, Escape,
  número de sugerencias anunciado; búsquedas populares y accesos sin escribir) y pantalla completa en
  el móvil; `/buscar/` (noindex) con página destacada en bloque negro (1 A), solo productos, sinónimo
  (2 A), corrección con "Buscar solo «…»", sin resultados ("¿Querías decir…?", "Mira en", búsquedas
  populares), carga (esqueleto) y error. Motor en `packages/core/src/search` (normalización, raíces,
  sinónimos, corrección por distancia de edición). Búsquedas populares y sinónimos: lista de
  **ejemplo** en `packages/db/src/data/example-search-terms.json` (`isExample`), no en el código.
- **Newsletter**: no se programa. Sin proveedor no hay adónde mandar los correos, y no se recogen datos
  personales sin destino ni texto legal. Pregunta abajo; en PENDIENTES §16 (ronda 7, e).
- **Enlaces**: la e2e de la ronda 6 pasa a recorrer toda la web pública desde la portada (122 URL, todas
  200; fuera `/ir/` y `/api/`), sin excepciones "pendientes".

### Cifras

- Vitest 370; e2e 261 pasan y 9 se saltan (móvil y escritorio); axe limpio en las páginas nuevas, con el
  banner, con el panel y con las sugerencias abiertas.
- JS (gzip): regalos 174,4 de 175 KB (el buscador de la cabecera se pinta en el servidor y solo su
  parte de comportamiento va al cliente; los iconos de la cabecera móvil, también desde el servidor);
  portada 163,5; aviso legal y cookies 156,3; afiliación y `/buscar/` 163,6 de 175; listados 182,6 de
  200; ficha 175,5; comparador 175,9. CSS 9,0 de 12 KB.
- `next dev` sin errores en consola en las páginas nuevas (en la 404, solo el propio 404 de la página).

### Textos "Ejemplo" y "Relleno" pendientes

- "Relleno" (revisión legal): cuerpo de aviso legal, privacidad y cookies; descripciones de las
  cookies necesarias y de analítica en el panel; introducción de los créditos; partes de Afiliación y
  Autenticidad sin dato.
- "Ejemplo" (aprobación humana): texto del banner y del panel de cookies; Afiliación y Autenticidad de
  camisetas; búsquedas populares y sinónimos.
- Huecos: [Titular], [NIF], [Dirección], [Correo de contacto], [Fecha] y [Duración] (tabla de cookies).

### Desviaciones

- Banner y panel de cookies sin isla de React ni Drawer de Radix (ARCHITECTURE §4.6 preveía
  `CookieBannerActions`): un script en línea y `<dialog>` nativo, por el presupuesto de regalos. Mismo
  aspecto y comportamiento.
- GA4 en modo "básico" (no se carga nada hasta aceptar), en vez del modo avanzado por defecto de
  ARCHITECTURE y de `NEXT_PUBLIC_CONSENT_MODE` (quitada): lo pidió el usuario.
- Cookie `consent` a 180 días, provisional (pregunta 1); en la tabla, [Duración].
- La confirmación tras elegir en las cookies solo se anuncia a lectores de pantalla (el banner
  desaparece y no queda texto visible).
- Privacidad sin la sección de newsletter (no hay newsletter).
- `/buscar/` sin "Filtrar" ni "Ordenar" del boceto; el campo de la portada en el móvil sigue sin
  sugerencias (envía a `/buscar/`). En el móvil, Escape cierra el buscador entero (pantalla completa).
- "Afiliación" noindex mientras sea texto de ejemplo (03 la quiere indexable).
- Tokens nuevos `--spacing-search-dropdown` y `--spacing-dropdown` (06 §7.8).
- `playwright.config.ts` pone la cookie `consent` en todas las pruebas para que el banner no tape nada.

### Preguntas para el usuario

1. **Cuánto dura la elección de cookies.** Guardamos si aceptas o rechazas en una cookie. Al
   caducar, el banner vuelve a salir. A) 6 meses (180 días): lo habitual, y vuelve a preguntar un par de
   veces al año. **(Recomendada; es lo programado, provisional)** B) 12 meses: molesta menos, pero la
   guía de la AEPD recomienda no pasar de 24 meses y revisar antes. C) 24 meses, el máximo orientativo.
2. **Newsletter.** Para tenerla hace falta un servicio de envío de correos que guarde las altas y
   permita darse de baja; sin él no la ponemos, porque recogeríamos correos que no van a ninguna parte.
   A) Brevo (gratuito hasta 300 correos al día, servidores en la UE). **(Recomendada)** B) Mailchimp
   (conocido, gratuito con límites, servidores en EE. UU.). C) Dejar la newsletter para después del
   lanzamiento.

## Panel con datos de ejemplo (13-12-2026)

Encargo: decisión del usuario del 13-12-2026 (opción B): hacer ya el panel interno con datos de
ejemplo, para verlo, y conectarlo a Supabase cuando exista la cuenta. Alcance: lo aprobado en
`09b-panel-ux.md`, en el orden 1 acceso, 2 cola de revisión, 3 aprobación de textos e indexación, 6
alertas y resumen, 5 registro con deshacer, límite diario y pausa, 4 páginas por bloques.

### Cómo verlo en local

1. `cd ~/alpie`
2. `git pull`
3. `pnpm install`
4. `pnpm dev:panel`
5. Abrir http://localhost:3001 y elegir un perfil de ejemplo ("Persona de ejemplo 1" es
   Administración; 2 y 3, Edición). No hay contraseña: esta entrada solo existe con `next dev`.

Si el puerto 3001 está ocupado: en otra ventana de Terminal (Cmd+T), `lsof -ti :3001 | xargs kill`,
y volver a `pnpm dev:panel`. Si sigue ocupado, cerrar la ventana donde corría el panel antes.
Los cambios que se hagan (aprobar, deshacer…) se pierden al parar el panel; en Ajustes, "Volver a los
datos de ejemplo iniciales" los reinicia sin pararlo.

Pruebas: `pnpm --filter @repo/panel build` y después `pnpm test:e2e:panel`.

### Qué hay ya en el panel (con datos de ejemplo)

- **Entrada y roles** (09b §3): Administración (todo) y Edición (revisar, deshacer, pausar). Fuera de
  desarrollo, sin la configuración real de Supabase el panel no deja entrar a nadie, ni con la cookie
  de ejemplo puesta a mano (probado en la e2e de producción). Todas las respuestas, `noindex`.
- **Hoy**: alertas abiertas, estado de la publicación automática (publicadas hoy / límite, pausas),
  resumen del día (como pantalla; el correo por Brevo no está programado) y lo que vence antes.
- **Revisar** (cola única): motivos de CLAUDE.md (precio anómalo, datos contradictorios, fuera de
  alcance, texto valorativo) y textos que nunca salen sin aprobación (texto de ficha, guía del agente,
  cambio de texto de un hub). Filtros por motivo y "Asignado a mí". Cada elemento: datos de la fuente,
  diferencias palabra a palabra con lo publicado, comprobaciones de 09b §8.2 (precio en el título o la
  descripción y "más vendidos" sin fuente bloquean; título largo y descripción fuera de 120-155
  avisan; menores, revisión manual), y Aprobar / Pedir cambios (solo textos) / Descartar / Editar.
  Tras cada acción, el mensaje con "Deshacer" y paso al siguiente de la cola.
- **Páginas** y **Productos**: estado de indexación calculado con su motivo (03 §7.3), con filtro "No
  indexables".
- **Registro**: cada cambio con quién, cuándo, antes y después; "Deshacer" por cambio (avisa si un
  cambio posterior lo pisa) y "Deshacer todo el lote" para las importaciones.
- **Ajustes**: límite diario de fichas publicadas solas y número de alertas que pausa la publicación
  (solo Administración), pausar o reanudar la publicación automática y el agente, y roles del equipo.
- **Alertas**: fallos de feed, avisos del importador y "Hay ofertas de Amazon publicadas y la frase de
  afiliado de Amazon está desactivada" (misma regla que `scripts/check-amazon-disclosure.mjs`, en
  `packages/core/src/publication/amazon-disclosure.ts`).
- Reglas compartidas en `packages/core` (salvaguardas, indexación con motivo, comprobaciones de
  texto, aviso de Amazon), con pruebas unitarias; la web no cambia.

### Decidido pero sin programar (PENDIENTES §15)

Editor de páginas por bloques, Selecciones, Palabras clave, Regalos, Importaciones, el resto de tipos
de la cola (cruces dudosos, avisos de precio, ideas de regalo, propuestas del agente), bloqueos de
edición simultánea, publicación programada, vista previa en la web y el correo del resumen diario.

### Qué falta para conectar Supabase

Lo que cambia es solo la implementación de dos interfaces; las pantallas no se tocan:
`apps/panel/src/lib/data/supabase-panel-source.ts` (hoy lanza "sin programar") y
`apps/panel/src/lib/auth/supabase-auth.ts` (hoy no deja entrar). Hacen falta las tablas del panel
(miembros del equipo con rol, cola, comentarios, registro de cambios, revisiones de contenido y las
claves de `settings`), las variables `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` y
`SUPABASE_SERVICE_ROLE_KEY` (solo en el servidor) y dar de alta a las personas del equipo en
Supabase Auth.

### Desviaciones

- El boceto no tiene pantallas del panel: se ha montado con los componentes del design system v3
  (@repo/ui) y lo descrito en 09b. Nuevos en @repo/ui: `TextField`/`TextArea`/`SelectField`,
  `ExampleTag` y `DataTable` (copia de la de la web con densidad de panel; unificar en §16).
- "Rechazar" se llama "Descartar", como en 09b; "Pedir cambios" solo en textos.
- El menú solo muestra las pantallas programadas.
- Interpretación por confirmar: el límite diario y la pausa por alertas solo frenan la publicación
  automática del importador, no lo que aprueba una persona.
- Límite diario 20 y pausa con 10 alertas: valores de ejemplo, marcados así en Ajustes.
- En el móvil, la tabla del equipo recorta el texto del desplegable de rol ("Edició").

### Preguntas para el usuario

1. **Límite diario de fichas publicadas solas** (al principio, por seguridad; lo que pase del límite
   espera al día siguiente). A) 20 al día. **(Recomendada; es el valor de ejemplo)** B) 50. C) 10.
2. **Cuántas alertas abiertas pausan la publicación automática**, contando avisos del importador en la
   cola y fallos de feed. A) 10. **(Recomendada; valor de ejemplo)** B) 5. C) 20.
3. **¿Lo que aprueba una persona cuenta para el límite y se frena con la pausa?** A) No: solo frenan
   lo que el sistema publica solo. **(Recomendada; es lo programado)** B) Sí, todo.
4. **Diseño del panel.** A) Dejarlo así, con los componentes de la web. **(Recomendada)** B) Pedir a
   design-system-agent y ui-agent pantallas del panel en el boceto antes de seguir.

## Ronda 8: correcciones de las revisiones (13-12-2026)

Encargo: corregir los informes 13 (seguridad), 14 (accesibilidad), 15 (SEO), 16 (velocidad) y la sección
"Panel con datos de ejemplo". Decisión del usuario (13-12-2026): la opción recomendada en todas las
preguntas. Panel: 1 A (límite diario 20), 2 A (10 alertas pausan), 3 A (lo aprobado por una persona no
cuenta para el límite ni se frena con la pausa), 4 A (componentes de la web). SEO: 1 A (H1 con la
principal; "Encuentra tu bota" sin palabra clave), 2 A (sin "Quiénes somos" propia), 3 A (etiquetas
largas), 4 A (tramo más bajo y solapamiento). Seguridad 1-4 A, accesibilidad 1-3 A, velocidad 1-4 A.
Decisión posterior (usuario, 13-12-2026, opción A): el panel exige correo, contraseña y código TOTP
(MFA de Supabase Auth, nivel aal2).

Commits en main: ce28512 (seguridad), 1d959ac (accesibilidad), 566fcf7 (SEO), 2f85b18 (panel), 44df6da
(velocidad) y el de documentación.

### Hecho
- Seguridad: cabeceras y CSP en modo informe (web y panel) con `/api/csp-report/`; `buildCommand` y
  `check-site-url.mjs`; ofertas reales de Amazon ocultas y bloqueadas en la base hasta el alta;
  funciones definer en `private`; `/ir/` con `Sec-Fetch-*` y `record_outbound_click`; permisos por
  columna; RLS más estricta; `safeDecode`; matcher del panel y `requireUser()` por página; CI con
  `contents: read`, `pnpm audit` y Dependabot; `noopener`.
- Accesibilidad: foco no tapado por banner ni bandeja (`scroll-padding-bottom`), migas que aparecen con
  el foco, sin "Deshacer" oculto en filas, filas deslizables que siguen al foco (`ScrollRow`), aviso
  legal a 320 px y ficha al 200 % sin desbordar, carrusel que solo anuncia lo que mueve la persona y
  controles arriba si avanza solo, menú con pistas para lector.
- SEO: `page_indexability` por fila de 03 §7.3 (migración 20261213000200 y 11_indexability.sql); H1, H2 y
  preguntas con la principal; recorte del title; `og.png`; noindex por host; regla C1 y solapamiento
  (`packages/core/src/indexing/listing-overlap.ts`, motivo en el panel); etiquetas largas; guías y
  enlace a sala en el menú; 308 en `/es/`; sitemaps de 10.000; generador de hreflang;
  `DATA_CACHE_VERSION` para que la caché de datos no sirva textos viejos.
- Panel: segundo factor obligatorio en la interfaz de acceso (`supabaseAuthWith`, prueba de contrato);
  `PanelSource` por páginas de 50 con cursor, recuentos agrupados y lecturas por id.
- Velocidad: carrusel sin desplazarse al cargar; primera pregunta del asistente en el HTML (CLS 0,000);
  resumen de precios en una pasada (4.000 productos: 26,1 s → 0,33 s); esqueleto de `/buscar/`;
  búsqueda con marca, modelo y tipo sin tildes (migraciones 20261213000300 y 000400, tests 12 y 13).

### Abierto (en docs/PENDIENTES.md §19)
- 404 vacía (`__next_error__`, 16-wpo M1): probado sin éxito; detalle en PENDIENTES.
- Margen de regalos (16-wpo M3): 174,7 de 175 KB.
- 20 titles sin dos puntos de más de 60 caracteres y `www`: preguntas abajo.
- Etiquetas de caché por producto (M5), imagen para compartir por tipo (M3 SEO), CSP activa, cortafuegos.

### Preguntas para el usuario (ronda 8)
1. **¿La web con o sin "www"?** Hoy no está decidido; la otra forma debe redirigir a la elegida.
   - **A (recomendada)**: sin www (`cortitayalpie.com`); `www.cortitayalpie.com` redirige con 308.
   - B: con www; la forma sin www redirige.
2. **Títulos de pestaña de más de 60 caracteres.** La regla es: palabra principal + " | Cortita y al
   pie", y si pasa de 60 se quita lo que va tras los dos puntos. 20 títulos no llevan dos puntos y la
   principal sola con la marca ya pasa de 60 (p. ej. "Regalos de fútbol para niños de 8, 9 y 10 años |
   Cortita y al pie", 65).
   - **A (recomendada)**: aceptar que esos pasen de 60 (Google corta por ancho, no por letras; la
     principal va al principio) y que el panel avise al guardar para acortarlos a mano cuando se pueda.
   - B: quitar la marca solo en los que no caben.
   - C: reescribir los 20 ahora (seo-agent propone textos y los validas).

**Respuestas del usuario (14-12-2026):** 1 A (sin www) y 2 A (se aceptan; aviso en el panel al guardar).

---

## Ronda 9 (14-12-2026)

Encargo: decisiones del usuario del 14-12-2026 sobre 17-qa-final.md (productos reales por hoja, Amazon
primero, ocultar lo que dependa del precio, difuminar logos) y arreglos M1, M2, M4, B1, B2, B5, B6 (M3,
intento acotado). Estructura: la de ARCHITECTURE.md; el único paquete nuevo, `packages/importer`, se añadió
al árbol y a la regla de dependencias de ARCHITECTURE.md.

Commits (main): d11b414 Amazon M1 · e48c653 fotos · 5b0da4c Ejemplo M2 · 4e048f3 panel (B2, B5, B6) ·
c11333f carga por hoja · 88ec6d0 arreglo de tipos de la carga · fc4fb40 ocultar sin precios · dba9dba B1 ·
documentación (este commit).

### Qué se hizo

- **Carga de productos** (`pnpm load:products <hoja.xlsx|csv>`; guía en docs/guia-cargar-productos.md,
  plantillas en docs/plantillas/). Valida cada fila (errores por fila, nunca inventa), crea y actualiza de
  forma idempotente (cruce oferta → EAN → ASIN), marca no disponibles las ofertas que faltan en la hoja de
  esa tienda (más de 5 y más de la mitad, solo con `--marcar-desaparecidas`), y aplica las reglas de
  publicación: ficha noindex hasta tener texto aprobado; precio anómalo, cruce contradictorio u opiniones en
  el nombre, a `review_queue`; límite diario y pausa automática; Amazon en borrador sin el alta (bloqueo de
  la base). Escribe por la interfaz `CatalogWriter`, con la implementación de Postgres probada en db:check.
  Lectura de .xlsx propia con fflate (exceljs se descartó: `pnpm audit` falla por su dependencia unzipper).
- **Amazon**: dominios de imagen en `@repo/core/security/amazon` (una sola lista para la hoja, la CSP y la
  web). Las fotos de Amazon se pintan `unoptimized`. **Desviación a propósito**: no van en `remotePatterns`
  de next.config, porque el optimizador de Next las descargaría y guardaría una copia (la norma es no
  copiarlas). Etiqueta de afiliado en `AMAZON_ASSOCIATE_TAG` (aún no existe: sin ella, error por fila).
- **Sin precios válidos se oculta solo** (`PriceCoverage` de la fuente + `lib/data/price-gate.ts`): filtro
  "Precio máximo" y botón "Ordenar", tramos de regalos, presupuestos de la portada, páginas "por menos de
  X €" y "baratas" (404, sin enlaces en menú, pie, relacionados, índice, buscador ni sitemap), grupos que
  se quedan vacíos ("Por precio"), fila de precio del comparador y pregunta de presupuesto del asistente
  (3 preguntas; textos "{total} preguntas"). La ficha solo con Amazon dice "Precio: consúltalo en Amazon"
  con su botón como acción principal (antes decía "Ahora no está disponible"). El "desde" y el JSON-LD ya
  salían vacíos sin precio válido. Todo vuelve solo con el primer precio válido. Datos de ejemplo sin
  precios: `EXAMPLE_DATA_PRICES=none` (solo afecta a los datos de ejemplo; caché aparte).
- **Fotos**: 101, 103, 120 y 125 con logos difuminados (scripts/photos/blur-logos.py); 102 sin marcas;
  `brandReview` en credits.json. Quedan los galones de las mangas en la 120 y el estampado de estrellas del
  balón en la 101 (pregunta abajo).
- **M1** disparador en `stores`; **M2** `data-example` y check-legal (falla en producción; avisa fuera);
  **B1** 404 en el proxy para la codificación rota; **B2** "Decidido el 13-12-2026"; **B5** e2e con
  `brand.name`; **B6** aviso de title largo con una sola regla (`@repo/core/content/title`).
- **M3** (404 vacía): sigue abierta; lo probado, en PENDIENTES §19 M1.
- **M4**: PENDIENTES limpio (cabecera, cerrados, duplicados, Brevo, los dos interruptores de Amazon) y
  sección 20 nueva.

### Comprobaciones (sobre el último commit de código)

typecheck, lint (con check-tokens), format:check, 516 tests, db:check (14 migraciones, 13 tests SQL, aviso
de Amazon y carga por hoja), build de web y panel, e2e web 309 + 9 saltadas, e2e panel 40, presupuestos
(regalos 174,7 de 175 KB, sin cambio), check:static, check:amazon, check-legal (con y sin
`VERCEL_ENV=production`) y `next dev` sin errores de consola, también con `EXAMPLE_DATA_PRICES=none`.

### Preguntas para el usuario

1. **¿Las filas de la hoja cuentan para el límite diario de 20 publicaciones automáticas?** Hoy sí
   (lo prudente). Las prepara una persona del equipo, y lo que aprueba una persona no cuenta (13-12-2026).
   - A) Que no cuenten: las ha preparado una persona. **(Recomendada.)**
   - B) Que cuenten, como hoy.
   - C) Que cuenten solo las fichas nuevas, no las ofertas que se actualizan.
2. **Comparador mientras no haya precios.** Hoy no tiene fila de precio ni botón de tienda: se va a la
   tienda desde la ficha.
   - A) Añadir una fila "Dónde comprarlo" con "Ver en Amazon" por producto. **(Recomendada: un clic menos
     hacia la tienda, que es la métrica principal.)**
   - B) Dejarlo así.
3. **Fotos 101 y 120.** En la 120 siguen los galones de las mangas (diseño de una marca de ropa, sin
   logo ni nombre); en la 101, el estampado de estrellas del balón de la Champions (sin logo ni texto).
   - A) Sustituir las dos por otras de Unsplash o Pexels sin marcas. **(Recomendada: es lo más seguro.)**
   - B) Difuminar también esas zonas.
   - C) Dejarlas así.
4. Sigue abierta la pregunta 4 de 17-qa-final.md (con qué dirección pedir el alta en las redes).

## Ronda 10 (14-12-2026)

Encargo: aplicar las respuestas del usuario (14-12-2026) a las preguntas 1 a 3 de la ronda 9.
Estructura: la de ARCHITECTURE.md (sin paquetes nuevos).

Respuestas del usuario:
1. Límite diario y hoja: **opción A**, las filas de `pnpm load:products` no cuentan (las prepara una persona).
2. Comparador sin precios: **opción A**, fila "Dónde comprarlo" con "Ver en Amazon" por producto.
3. Fotos 101 y 120: **opción C**, se quedan así (galones y estampado de estrellas, sin logo ni texto).

Commits (main): dbdd10f hoja sin límite · ddce86b fotos · 4ba3fb9 comparador · documentación (este commit).

### Qué se hizo

- **Hoja sin límite diario**: `personPreparedState` en `@repo/core/publication/safeguards` (pausa a mano y
  pausa por alertas, sin límite). La carga ya no lee lo publicado hoy y guarda sus publicaciones en el
  registro como `publishedBySheet`, no `autoPublished`, para que el futuro límite del importador de feeds
  no las cuente. Se quitó `countAutoPublishedToday` del escritor (sin uso). La pausa por alertas se dejó
  como estaba (pregunta abajo). Tests: unitarios de `personPreparedState` y db:check (con límite 0 se
  publica; con el umbral de alertas alcanzado queda en borrador). Guía docs/guia-cargar-productos.md al día.
- **Comparador**: sin precios válidos en la web, la primera fila es "Dónde comprarlo" (`Compare.whereToBuyRow`)
  con el mismo `ComparePrice` en modo `buy`: solo el botón (salida `/ir/{oferta}/`, `rel="sponsored nofollow
  noopener"`, nombre accesible "Ver en Amazon: {producto}" con el producto en sr-only). Agotado y precio
  de más de 7 días muestran su aviso o "Todas las tiendas", sin la línea de precio. JS del comparador:
  176,3 de 200 KB. E2E y axe contra un segundo `next start` con `EXAMPLE_DATA_PRICES=none` (puerto 3101,
  en playwright.config.ts); el ayudante de axe pasa a `e2e/helpers/axe.ts`.
- **Fotos 101 y 120**: `decision` en credits.json; ya tenían `brandReview.reviewedAt`, no bloquean.

### Comprobaciones

typecheck, lint (con check-tokens), format:check, 522 tests, db:check (13 tests SQL + carga por hoja),
build de web, e2e del comparador y de accesibilidad (90, con las 4 nuevas sin precios), presupuestos
(todas en verde; regalos 174,7 de 175 KB, sin cambio).

### Preguntas para el usuario

1. **¿La pausa automática por alertas debe frenar también la hoja?** Hoy, con 10 alertas abiertas, las
   fichas nuevas de la hoja se quedan en borrador hasta quitar la pausa (la pausa puesta a mano también).
   - A) Que la frene, como hoy. **(Recomendada: la pausa avisa de que algo va mal en los datos.)**
   - B) Que la hoja solo respete la pausa puesta a mano.


## Ronda 11A (18-12-2026): conexión real a la base (web y panel) y "Subir hoja"

Encargo: dejar todo listo para que, el día que el equipo tenga la cuenta de Supabase (UE), solo falten
las variables de entorno. En paralelo con la ronda 11B (otro agente: 404 y CSP); sin tocar sus archivos.

### Estructura seguida

La de ARCHITECTURE.md (paso 9): lecturas de la web en `packages/db/src/queries/`, del panel en
`apps/panel/src/lib/data/`, acciones junto a su pantalla, textos en `messages/es.json`. Nuevo:
`apps/panel/src/lib/sheet/` (Subir hoja) y `packages/core/src/content/blocks.ts` (contrato de bloques).

### Base de datos

- Migración `20261218000100_live_sources.sql`: `team_members`, `change_log` (registro con deshacer),
  `review_queue.proposed`, `review_comments`, `sheet_uploads` (archivo + informe, máximo 4 MB, se borran a
  los 7 días con `private.purge_sheet_uploads()`), ajustes del agente, traducciones de atributos, árbol de
  menú, `pages.requires_prices`, `search_terms` y `page_indexability` con `approved_by_person`. Las cuatro
  tablas internas con RLS y sin nada para `anon`. Prueba: `supabase/tests/14_live_sources.sql`.
- El importador crea ya la revisión publicada de la ficha (autor `importer`): la ficha se ve y queda
  noindex hasta que una persona apruebe su texto.

### Web: fuente Supabase (commit 4ba8057)

Las 18 lecturas de la interfaz con la clave pública (RLS de verdad), sobre una instantánea del catálogo
que se renueva cada minuto. Regla única del precio (vistas `offer_price_status` y
`product_price_summary`), noindex de fichas automáticas (`page_indexability`), umbrales de colecciones,
Amazon oculto sin el alta, `getPriceCoverage` + `priceOnlySlugs` y `offers.image_url` como foto. Sin
variables: datos de ejemplo; con `VERCEL_ENV=production` y sin variables, la compilación falla
(`scripts/check-data-source.mjs`). Probada contra Postgres con PostgREST y un token `anon`
(`catalog.db-check.ts`).

### Panel: fuente y acceso (commits 6cde09e y a95943b)

- `supabase-panel-source.ts`: las 25 operaciones con la conexión directa `CATALOG_DATABASE_URL` (solo
  servidor, como la carga). Cada escritura en una transacción con su entrada en `change_log`; deshacer
  con conflicto si alguien tocó después lo mismo. Amazon sin el alta: la base rechaza publicar y el panel
  responde "bloqueado por comprobaciones" sin cambiar nada. En producción sin la base: error, nunca datos
  de ejemplo.
- Acceso: correo y contraseña → código de la app (o alta con QR la primera vez) → panel. El proxy
  renueva la sesión y solo deja pasar con aal2; cada página comprueba la fila activa en `team_members`.
  Cookies sb-* httpOnly, sin `domain` (no se comparten con la web). Mensajes que no dicen si el correo
  existe. Con una app ya verificada, la contraseña sola no deja dar de alta otra.
- En `next dev` sin Supabase Auth sigue la entrada de ejemplo, ahora con el equipo de la fuente (con la
  base local, las filas de `team_members`).

### "Subir hoja"

Productos → Subir hoja. 1) Elegir el .xlsx o .csv (máximo 4 MB; tipo comprobado también por el
contenido). 2) Comprobación sin guardar nada (`--comprobar`): resumen, pausa si la hay, ofertas que
desaparecen y fila a fila los errores (primero) y avisos. 3) "Cargar N filas" carga ese mismo archivo una
sola vez y queda en el Registro (sin deshacer automático). Igual que el comando: no cuenta para el
límite diario de 20 y la pausa (a mano o con 10 alertas) deja las fichas nuevas en borrador. La subida
va por una ruta propia (las acciones de servidor admiten 1 MB) con mismo origen, aal2 y permiso.
Capturas (deviceScaleFactor 2): `ronda11-subir-hoja-1-elegir.png`,
`ronda11-subir-hoja-2-comprobacion-errores.png` y `ronda11-subir-hoja-3-confirmada.png`.

### Comprobaciones

typecheck, lint (con check-tokens), 559 pruebas unitarias (con el acceso simulado: contraseña, código,
alta y proxy), db:check (14 tests SQL, carga por hoja, fuente de la web con PostgREST y fuente del panel
con Subir hoja), build de web y panel, e2e de la web (335) y del panel (44, con Subir hoja y su
accesibilidad), presupuesto del panel (/login 145,9 de 350 KB).

### Desviaciones

- La configuración de Next del panel no se ha tocado (la CSP es de la ronda 11B): `@repo/importer`
  compila sin añadirlo a `transpilePackages`.
- El e2e del panel admite `E2E_PORT` y `E2E_PROD_PORT` para no pisar a otros agentes.

### Preguntas para el usuario

1. **¿Quién puede subir hojas?** Hoy, Administración y Edición.
   - A) Las dos, como hoy. **(Recomendada: Edición ya aprueba fichas en la cola; la hoja tiene las
     mismas salvaguardas.)**
   - B) Solo Administración.
2. **El panel habla con la base por la conexión directa** (la misma cadena que `pnpm load:products`),
   no por la API con la clave de servicio.
   - A) Conexión directa, como hoy. **(Recomendada: transacciones de verdad para aprobar y deshacer, y
     una sola credencial de servidor para el panel y la carga.)**
   - B) API de Supabase con la clave de servicio (sin transacciones entre tablas).
3. **Deshacer una carga de hoja**: hoy no se puede desde el Registro (se corrige con otra hoja o en la
   cola).
   - A) Dejarlo así por ahora. **(Recomendada: deshacer cientos de filas a la vez puede tocar cambios
     posteriores; mejor diseñarlo aparte.)**
   - B) Programar el deshacer completo de la carga.

## Ronda 11B (18-12-2026): 404 completa y CSP

Encargo (usuario, 18-12-2026, opción C: dos agentes en paralelo; la 11A, fuente Supabase y "Subir hoja",
va en su propia sección): 404 completa (17-qa M3, PENDIENTES §19 M1) y CSP (13-security A-1).
Estructura: la de ARCHITECTURE.md; plantillas nuevas en `components/templates/`, metadatos en `lib/seo/`.

Commits (main): db176ec puertos de e2e · 077359d 404 completa · 99a4d21 CSP · documentación (este commit).

### 404 completa

- **Causa, probada en una aplicación Next mínima** (solo layout, `[x]/page.tsx` y `not-found.tsx`): en
  Next 16.5, cualquier `notFound()` lanzado al pintar una página en el servidor deja el HTML vacío
  (`<html id="__next_error__">`), con o sin `not-found.tsx` propio, con `global-not-found` +
  `experimental.globalNotFound`, sin layout raíz que solo pasa el contenido, en páginas estáticas, ISR o
  dinámicas. Solo sale completa la 404 de una ruta que no existe en absoluto (`_not-found`). El error
  sube a la raíz porque el límite 404 de Next es de cliente y el servidor no lo usa.
- **Arreglo**: las páginas pintan la 404 ellas mismas. `NotFoundResponse`
  (components/templates/NotFoundTemplate.tsx) = la plantilla de siempre + `notFound()` dentro de un
  `Suspense` sin contenido de espera: el error se queda en ese límite, el resto sale en el HTML y Next pone
  igual el estado 404 y `<meta name="robots" content="noindex">`. En el navegador, el límite de
  `[locale]/not-found.tsx` pinta la misma plantilla (sin cambio visible). `generateMetadata` ya no lanza
  `notFound()` (`notFoundMetadata`, lib/seo/not-found-metadata.ts): eso también vaciaba el HTML.
- **Dónde**: `[...path]` (rutas y subcategorías que no existen, `/buscar/x/y/`, páginas numeradas fuera de
  rango o mal escritas), fichas y guías. Codificación rota: el proxy reescribe (sin redirigir) a
  `/es/not-found-page/` (antes, "No encontrado" en texto); `/api/listing/` sigue en texto. Direcciones con
  extensión (`/no-existe.html`, `/wp-login.php`): ahora pasan por el proxy (salvo robots.txt, sitemaps y
  og.png), porque sin él `[locale]` recibía "no-existe.html" como idioma; `app/not-found.tsx` pinta lo
  mismo con el documento compartido `SiteDocument` (sacado de `[locale]/layout.tsx`).
- Probado y descartado: `dynamicParams = false` en `[locale]/layout.tsx` (da la 404 completa a las rutas
  con extensión, pero se hereda y las fichas reales pasaban a 404).
- e2e/not-found.spec.ts: 8 casos (HTML con cabecera, H1, pie, banner, un title, un H1, noindex y 404),
  sin JavaScript (se ve entera), con JavaScript (sin errores en la consola, un solo H1) y una ficha real
  sigue en 200. Captura: /tmp/claude-0/s/602081858549/scratchpad/ronda11-404.png (1280 px, a 2×).

### CSP

- `frame-ancestors 'none'` y `upgrade-insecure-requests`: el navegador los ignora en modo informe, así que
  van ya activos en una segunda cabecera `Content-Security-Policy` con solo esas dos directivas (en
  `next dev`, solo la primera). La política completa sigue en modo informe. Web y panel (mismo
  constructor, packages/core/src/security/headers.ts; el next.config del panel no se tocó).
- Recorrido con Playwright, escuchando `securitypolicyviolation`, la consola y `/api/csp-report/`: las
  130 páginas enlazadas de la web, compilada con un ID de GA4 de prueba, aceptando cookies y provocando la
  carga de GA4; menú, sugerencias del buscador, panel de cookies, Compartir, comparador, asistente,
  ruleta, filtros y 404. Panel: login y las 7 pantallas en `next dev` con perfiles de ejemplo, y login en
  `next start`. **0 avisos.** Se comprobó que el recorrido sí detecta un aviso (imagen y `fetch` a un
  dominio ajeno).
- Límite de la prueba: Google no es accesible desde la sesión, así que gtag.js se sustituyó por un guion
  que hace las peticiones de la guía de CSP de Google para GA4 (script de googletagmanager, `collect` a
  region1.google-analytics.com y analytics.google.com, imagen a google-analytics.com). Si la propiedad de
  GA4 tiene activadas las señales de Google, gtag.js real pide también a `www.google.com` y
  `stats.g.doubleclick.net`: eso solo se verá con avisos reales en la vista previa.

### Comprobaciones

typecheck, lint (con check-tokens), format, 536 unitarios, build de web (y del panel), e2e de la web
(335, con E2E_PORT=3300), presupuestos (sin cambios; regalos 174,7 de 175 KB) y `check:static`. Las e2e
del panel no se pasaron (usan los puertos 3001/3202 del otro agente); solo cambia una cabecera.

### Desviaciones

- La 404 de una página ya no sale de `notFound()` sino de `NotFoundResponse` (motivo arriba). Quien añada
  una página dinámica nueva debe devolver `NotFoundResponse` y `notFoundMetadata`, no lanzar `notFound()`.
- Ruta interna `/not-found-page/` (si alguien la pide directamente, recibe la misma 404).

### Preguntas para el usuario

1. **¿Cuándo activamos del todo la CSP?** (Hoy "solo avisa": si algo de la página no está en la lista de
   permitidos, el navegador lo apunta pero no lo bloquea. Activa, lo bloquearía.) En nuestras pruebas no
   ha salido ningún aviso, pero GA4 lo hemos simulado (Google no es accesible desde aquí), y el día que la
   web lea fotos de Amazon o el panel hable con Supabase desde el navegador pueden aparecer dominios nuevos.
   El riesgo de activarla antes de tiempo es que algo deje de cargar sin que nadie lo note (por ejemplo,
   que GA4 no cuente visitas o que una foto no salga), hasta que alguien mire.
   - A) Activarla ya en la vista previa en cuanto exista, y mirar los avisos allí.
   - B) Esperar 1-2 semanas de avisos reales en la vista previa con GA4 aceptado, como se decidió el
     13-12-2026, y activarla después. **(Recomendada: es lo acordado y es la única forma de ver lo que pide
     gtag.js de verdad; mientras tanto la web ya está protegida contra marcos y fuerza https.)**
   - C) Activarla ya solo en el panel (sin GA4 ni fotos externas; menos riesgo) y la web con la opción B.

### Respuestas del usuario (18-12-2026)

Todas las recomendadas. Ronda 11A: 1 A (suben hojas Administración y Edición), 2 A (conexión directa de
servidor), 3 A (sin deshacer una carga entera por ahora). Ronda 11B: B (CSP activa tras 1-2 semanas de
avisos reales en la vista previa con GA4 aceptado).

## Ronda 12 (18/19-12-2026): editor de páginas por bloques

Encargo: punto 4 de 09b ("Editor de página"; PENDIENTES §15), opción A del usuario. Commits de90738 (core,
migración y pruebas SQL), 1b2ca0a (fuentes del panel), 35f0772 (revalidación de la web) y 311a547
(pantallas del panel).

### Qué hay

- **Páginas → editor**: cada fila de Páginas abre `/pages/{id}`. Se editan portada, hubs, subcategorías,
  listas (colecciones), regalos y guías (`packages/core/src/content/templates.ts`: qué bloques admite cada
  tipo y cuáles llevan candado). Desde una revisión de texto de la cola hay "Abrir en el editor".
- **Campos**: frase principal, H1, title, description (y título comercial en la portada); Respuesta corta
  y "Qué mirar"; introducción; secciones de texto de las guías (añadir, ordenar, quitar); preguntas
  frecuentes (añadir, ordenar, quitar); productos elegidos de las listas (buscar por nombre o marca,
  añadir, ordenar, quitar); textos de "Temporada" y "Cómo elegimos" en la portada; "Se ve en la web" para
  apagar un bloque. Los bloques que aún no se editan (fotos, tablas, enlaces, asistente) se conservan tal
  cual y se dice así.
- **Saneado**: solo texto plano en bloques estructurados (`packages/core/src/content/sanitize.ts`); la base
  rechaza cualquier etiqueta HTML en `content_revisions` (restricción `content_revisions_no_html`).
- **Comprobaciones** (09b §8.2, `checkRevision`): bloquean falta de H1, frase principal ya usada por otra
  página publicada, precio en title/description, "más vendidos" sin fuente, bloque a medias y HTML; avisan
  title largo (con " | marca", con el recuento), description fuera de 120-155, sin principal y principal
  fuera del H1. Debajo del campo de la principal, aviso con enlace a la página que ya la tiene.
- **Vista previa** (`/pages/{id}/preview`): cómo sale en Google, contenido en orden de lectura y diferencias
  con lo publicado (palabras añadidas y quitadas).
- **Guardar borrador / Enviar a revisión / Publicar**: borrador y revisión para los dos roles
  (`edit_pages`); publicar pide `review` (hoy también los dos: quien aprueba publica, 09b FP2 paso 7).
  Enviar a revisión crea o reabre el elemento de la cola. Con bloqueos no se envía ni publica: lo escrito
  se guarda como borrador y se explica qué falta.
- **Registro con Deshacer**: guardar, enviar, publicar y descartar quedan en el registro; Deshacer devuelve
  la revisión, el puntero de lo publicado, la marca "Ejemplo" y la cola tal como estaban.
- **Textos de la marca nunca sin persona**: el disparador `page_translations_check_published` impide
  publicar una revisión de una página real si no la escribió o aprobó una persona, y una principal repetida
  en el idioma (con bloqueo consultivo para dos publicaciones a la vez). Al publicar, la página deja de ser
  "Ejemplo".
- **La web lee lo publicado**: `POST /api/revalidate` en la web (secreto `REVALIDATE_SECRET`, comparado en
  tiempo constante) vacía la instantánea de la fuente y regenera la caché; el panel la llama al publicar
  (`SITE_URL` y `REVALIDATE_SECRET` en el panel). Sin configurar, la web lo enseña al caducar su caché (una
  hora) y el panel lo dice.

### Cómo se edita una guía (para el equipo)

1. `cd ~/alpie && pnpm dev:panel` y abrir http://localhost:3001 (si el 3001 está ocupado:
   `cd ~/alpie/apps/panel && pnpm exec next dev --port 3011` y abrir http://localhost:3011).
2. Entrar, ir a **Páginas** y pulsar el nombre de la guía.
3. Cambiar los textos o los bloques y pulsar **Guardar borrador** (la web sigue con lo publicado).
4. **Vista previa antes de publicar** para revisar; después **Publicar** (o **Enviar a revisión** para que
   lo apruebe otra persona). Si algo bloquea, sale arriba en rojo y el borrador queda guardado.
5. Para volver atrás: **Registro → Deshacer** en "Publicó…".

### Decisiones técnicas

- Sin JavaScript en el navegador: un solo formulario; cada botón (añadir pregunta, subir un producto…)
  lo envía entero con `op` y guarda el borrador, así nada de lo escrito se pierde. Consecuencia: los
  recuentos y avisos se actualizan al guardar, no al teclear, y cada botón de bloque deja una línea en el
  registro. Peso del panel sin cambios (/login 145,9 de 350 KB; el editor no añade componentes de cliente).
- Huella de versión: si otra persona cambió la página entretanto, no se guarda (no se pisa su trabajo).
- Productos elegidos con un id que no existe se descartan en el servidor antes de guardar.
- Revalidación con `revalidateTag(tag, { expire: 0 })` en vez de `'max'` (ARCHITECTURE §4.5): tras publicar,
  la siguiente visita ya es la nueva, no la anterior servida mientras se regenera.

### Comprobaciones

Unitarios del core, panel y web (35 archivos, 191 pruebas), `db:check` completo con 15_page_editor.sql y
el recorrido del editor en la fuente Supabase del panel, tipos, lint (con check-tokens), formato, build del
panel, e2e del panel en 3401/3402 (53 de dev, incluidas 5 del editor y axe en editor y vista previa en
escritorio y móvil, y 4 de producción), presupuesto del panel. Capturas a 2x en el scratchpad
(`ronda12-editor-*.png`).

### Desviaciones

- Frase principal repetida: el encargo dice "avisar" y 09b D-P9 "bloquea". Hecho: aviso en el editor y
  bloqueo al enviar o publicar (pregunta 2).
- Vista previa en el panel, no en la web con su diseño (pregunta 1).
- Sin bloqueos de edición simultánea (`edit_locks`): se rechaza el guardado en conflicto (pregunta 3).
- Con los datos de ejemplo la web no enseña lo editado en el panel (son memorias separadas); con la base,
  sí. La instantánea solo se vacía en la instancia de la web que recibe el aviso; las demás se ponen al día
  en un minuto como mucho.

### Preguntas para el usuario

1. **¿Vista previa con el diseño de la web?** Hoy la vista previa está en el panel: cómo sale en Google, el
   texto en orden de lectura y lo que cambia respecto a lo publicado, pero no la página con su diseño.
   - A) Quedarnos con la del panel.
   - B) Añadir, cuando la base esté conectada, un enlace temporal que abre la página real de la web con el
     borrador (lo previsto en ARCHITECTURE, decisión 23). **(Recomendada: es la única forma de ver fotos,
     listado y composición antes de publicar; con datos de ejemplo no puede funcionar.)**
   - C) Hacerla ya, aunque solo sirva con la base.
2. **Frase principal repetida: ¿bloquear o solo avisar?** Regla "una URL = una palabra clave principal".
   Hoy el editor avisa (con enlace a la página que ya la usa) y no deja enviar ni publicar.
   - A) Mantener el bloqueo al publicar. **(Recomendada: la base lo impide igualmente y evita que dos
     páginas compitan en Google.)**
   - B) Solo avisar y dejar publicar.
3. **Dos personas editando la misma página a la vez.** Hoy, si alguien guardó entre medias, el segundo
   guardado no se hace y se pide volver a abrir la página (lo escrito en ese intento se pierde).
   - A) Dejarlo así al lanzar (sois pocas personas) y hacer el aviso "X está editando" después.
     **(Recomendada.)**
   - B) Hacer ya el aviso y el bloqueo de edición (09b §9.3).

### Respuestas del usuario (19-12-2026: "todas las recomendadas")

1. **B.** Vista previa con la página real (enlace temporal con el borrador) cuando la base esté conectada.
   No se programa ahora: queda en PENDIENTES §22.
2. **A.** Se mantiene el bloqueo de la frase principal repetida.
3. **A.** Edición simultánea como está; el aviso "X está editando" queda en PENDIENTES §22.

## Ronda 13 (19-12-2026): listo para publicar

Encargo: lo pendiente de docs/pipeline/18-qa-prelanzamiento.md con las respuestas del usuario (todas las
recomendadas: 18-qa P1 A, P2 A, P3 A; ronda 12 P1 B, P2 A, P3 A).

### Qué hay

- **A1. Caché por fuente.** La clave de la caché de datos lleva la fuente (`ejemplo`, `ejemplo-sin-precios`
  o `supabase-<hash de la dirección>`; `apps/web/src/lib/data/cache-version.ts`, con prueba). Con la base
  real vacía la compilación falla con "Falta la portada publicada… lanza antes la carga inicial: pnpm
  db:seed-content" y nunca sale con datos de ejemplo (probado: base vacía → falla; base cargada → compila
  y responde, 52 páginas sin enlaces rotos).
- **18-qa P2 A. Carga inicial** `pnpm db:seed-content` (`packages/db/src/seed/`): tipos y atributos,
  reglas de precio, categorías, colecciones, 63 páginas (portada, hubs, guías, servicio, índice,
  asistente), menús y sinónimos. Todo "Ejemplo", noindex y de autor "agente", así que nada se indexa hasta
  que una persona lo apruebe en el editor. Sin productos, tiendas ni precios. Idempotente y con
  `--comprobar` (no escribe). La dirección de la base solo por variable (`CATALOG_DATABASE_URL`). Guía en
  lenguaje llano: `docs/guia-carga-inicial.md`. Comprobación en `check-db.mjs` (base vacía falla,
  `--comprobar` no escribe, contenido igual al de ejemplo, repetir no crea ni pisa, la hoja encuentra tipos
  y categorías).
- **18-qa P3 A. Mi lista** (`/mi-lista/`): lo guardado con el corazón en el dispositivo, lo más nuevo
  arriba, con la misma fila de producto de los listados (pintada en el servidor). Vacía: texto E12 de 02-ux
  y los tres accesos de la portada (como la 404). Quitar con el corazón: "Quitado de tu lista: {producto}.
  Deshacer", con el foco en Deshacer. Guardados que ya no existen: aviso y "Quitarlo(s) de la lista".
  noindex y `Disallow` en robots.txt. Enlace: corazón en la cabecera (a la izquierda del buscador en
  escritorio; en el móvil, junto a la lupa y el menú). JS 163 KB (límite 200). e2e con axe.
- **M1. Amazon.** El aviso de Hoy y `check:amazon` nombran los dos interruptores. Ajustes > Amazon
  Afiliados enseña los dos (el de la base y el de brand.ts), avisa si no coinciden y deja encender o apagar
  el de la base (solo Administración), con su entrada en Cambios y Deshacer (e2e y db-check).
- **M2. Subir hoja** enseña "Valores válidos de la hoja": tipos con sus atributos y valores, categorías y
  selecciones hechas a mano, leídos de la base (lo mismo que `pnpm load:products --tipos`, ahora en
  `packages/importer/src/sheet/catalog-guide.ts`).
- **M4.** Las tres entradas de la portada van sin hueco de foto (ya no hay cuadro gris). Fotos: pregunta 2.
- **B1.** `/comparar/` sin productos: estado vacío con los accesos de la portada (el error queda para
  enlaces con ids que no existen).
- **B2.** Plurales del panel con ICU: "Se cargará 1 fila", "1 producto nuevo", "1 oferta actualizada",
  "1 propuesta", "hay 1 alerta abierta", "1 producto (mínimo…)".
- **B3.** Hoy con 0 candidatas: "No hay ninguna esperando."
- **B4.** `check-amazon-disclosure.mjs` sin tablas o sin conexión: mensaje claro y sale con error (sin la
  traza de Node).

### Decisiones técnicas

- Mi lista: estado local + la lista del dispositivo (`useSyncExternalStore`); la isla pide las filas
  cambiando `?ids=` (máximo 60). Sin Context ni librería de estado.
- Las fichas que no existen se detectan en el servidor (no vuelven en la consulta) y se avisan en la isla.
- La carga inicial no crea búsquedas populares (las de ejemplo no son datos reales) ni enlaces a fichas o
  a /aviso-legal/ dentro de los textos (en PENDIENTES §24).

### Comprobaciones

typecheck, lint, formato, marca y unitarios (todo); `db:check` completo; compilación de la web con datos de
ejemplo; `check:static` (16 + 1 ISR); `check:amazon`; presupuestos (todas las rutas en límite; Mi lista
163,1 KB; regalos sigue en 174,7 de 175); e2e web 360 (un fallo de maquetación de la cabecera, corregido y
vuelto a pasar) y e2e panel 58.

### Desviaciones

- El texto vacío del comparador se adapta del E12 de 02-ux (el E12 habla del corazón, y el comparador usa
  su propio botón): "Aún no has elegido nada para comparar. En un listado, toca el botón de comparar de cada
  producto…".
- E12 pide accesos a "Más vendidos" y Regalos; "Más vendidos" no se publica sin fuente válida (CLAUDE.md),
  así que van los tres accesos de la portada (uno es "Para regalar").
- M3 sin cambiar: 03-seo-strategy no define palabra clave para el resultado del asistente (pregunta 1).

### Preguntas para el usuario

1. **Título (H1) del resultado del asistente.** Hoy el resultado repite el del asistente ("¿Qué botas
   necesitas?") y quien navega por títulos no distingue pregunta y respuesta. La página es noindex y la
   estrategia SEO no le da palabra clave.
   - A) "Tus botas recomendadas" (título de servicio, sin palabra clave; el texto de "Te recomendamos
     estas…" sigue debajo). **(Recomendada: es noindex, así que no compite con ninguna página.)**
   - B) "Botas de fútbol recomendadas para ti".
   - C) Dejarlo como está.
2. **Fotos de las tres entradas de la portada** ("Para mi hijo o hija", "Para regalar", "Para mí"). Hoy van
   sin foto, solo texto y flecha.
   - A) Usar fotos de banco ya aprobadas de assets/photos (hay 5 y ya salen en la portada y el menú: se
     repetirían).
   - B) Un icono por entrada (Phosphor Light).
   - C) Seguir sin foto (texto y flecha, como ahora) hasta que elijáis 3 fotos nuevas de banco (Unsplash o
     Pexels, sin marcas). **(Recomendada: no repite fotos, no inventa iconos para "Para mí" y no se ve roto.)**

### Respuestas del usuario (21-12-2026)

1. **A**: H1 "Tus botas recomendadas" (ronda 14).
2. **B**: un icono Phosphor Light por acceso (ronda 14).

## Ronda 14 (21-12-2026): accesos al asistente, iconos de los accesos y H1 del resultado

Encargo: respuestas del usuario del 21-12-2026 (18-qa M3 A, M4 B; accesos al asistente B; 404 en `next dev`).

### Estructura seguida

La de ARCHITECTURE.md (sin cambios): organismo nuevo en `apps/web/src/components/organisms/`, textos en
`apps/web/messages/es.json`, el bloque en el contrato de `packages/core/src/content/blocks.ts`.

### Qué hay

- **Acceso al asistente (opción B).** Organismo `FinderCta` (bloque negro a sangre del boceto 2: título de
  sección, una línea y botón primario blanco), sacado del listado y reutilizado en:
  - listados de botas (como antes, `listing-finder-cta:boot-finder`);
  - "Para mi hijo o hija" (`/para-ninos-y-ninas/`): textos aprobados del listado, dirigidos a la familia
    ("¿No sabes cuál elegir?", "Encuentra su bota");
  - "Para mí" (`/para-mi/`): los mismos en segunda persona ("…cuáles te van bien", "Encuentra tu bota"), con
    "Ejemplo" hasta que se aprueben;
  - guía de primeras botas (`guide-finder-cta:boot-finder`), debajo del texto y del lateral;
  - portada (`home-finder-cta:boot-finder`): "¿No sabes qué botas elegir?", "Responde 4 preguntas y te
    decimos cuáles van bien.", "Encuentra tu bota", con "Ejemplo". Va tras "Por tipo de producto" y pegado
    a "Ideas por edad" (dos oscuros seguidos, sin aire blanco);
  - menú de Botas (megamenú, menú del móvil y la columna de subcategorías de los listados de botas, que sale
    del mismo menú): "Encuentra tu bota", primer enlace del grupo Guías.
  En la base es el bloque `finder_cta`, ahora con `audience` opcional (`self` = al jugador; sin él, a la
  familia); la carga inicial lo pone en las dos entradas, la guía y la portada, y el enlace en el menú. Los
  textos sin aprobar se marcan con `apps/web/src/lib/content/approved-texts.ts` (mismo patrón que el banner
  de cookies: la compilación de producción falla mientras haya "Ejemplo"). El número de preguntas sale del
  asistente (3 sin precios válidos). "Para regalar" no lo lleva (no se pidió).
- **Iconos de los accesos (18-qa M4 B).** `EntryLink`: `Users` (Para mi hijo o hija), `Gift` (Para regalar),
  `User` (Para mí), Phosphor Light 24 px, `aria-hidden`; a la izquierda en el móvil y arriba en escritorio
  (donde iría la foto). Se eligen por la página de destino; otra página, sin icono.
- **H1 del resultado (18-qa M3 A).** "Tus botas recomendadas" en el H1 y en el title (y al compartir);
  noindex como antes. El asistente sigue con "¿Qué botas necesitas?".
- **404 en `next dev`.** Comprobado: `/no-existe/` da 200 con `noindex` y la 404 completa solo en `next dev`
  (allí todo se envía en streaming y el estado sale antes de que el `notFound()` dentro de `Suspense` llegue);
  en producción, 404 (e2e `not-found.spec.ts`, y `next start` a mano). Sin arreglo razonable: sacar
  `notFound()` del `Suspense` vuelve a dejar el HTML vacío (ronda 11B). Apuntado en APRENDIZAJE.

### Decisiones técnicas

- `CatalogPageData.finderCta` y `GuidePageData.finderCta` pasan de booleano a `'family' | 'self' | null`;
  `HomePageData.finderCta` es booleano (la portada tiene su texto propio). Caché de datos a `r14`.
- Los textos del bloque salen del espacio `Listing` (que viaja al navegador) a `FinderCta` (solo servidor).
- Sin JavaScript nuevo: todo se pinta en el servidor (portada 163,7 de 175 KB).

### Comprobaciones

typecheck, lint, formato y unitarios (todo); compilación; `check:static` (16 + 1 ISR); presupuestos (todas
en límite; portada 163,7 de 175; regalos sigue en 174,7); `db:check` completo; e2e de la web afectadas con
axe (ronda14, home, header, listing, a11y, ronda6, not-found, routing, layout, my-list, compare y seo-ronda8:
ronda14 14 de 14; del resto, los únicos fallos en local son el `ERR_SSL_PROTOCOL_ERROR` conocido del Chromium
desemparejado, que en la CI pasan). La primera subida llegó con la prueba de la portada rota (buscaba un `id`
que el carrusel no pinta) y la CI falló; corregida en el commit siguiente. Capturas en el
scratchpad (`ronda14-*.png`).

### Desviaciones

- Texto de "Para mí" en segunda persona y bloque de la portada: textos nuevos, marcados "Ejemplo".
- Sitio del bloque en la portada y del enlace en el menú: no los fija ni 02-ux ni el boceto (pregunta 1 y 2).

### Preguntas para el usuario

1. **¿Dónde va el bloque del asistente en la portada?** Hoy, tras "Por tipo de producto" y pegado a "Ideas por
   edad" (negro con negro).
   - A) Ahí. **(Recomendada: no separa los accesos del bloque de temporada, que 02-ux pone justo debajo, y
     queda junto a los tipos de producto, donde está Botas.)**
   - B) Justo debajo de los tres accesos, antes de Regalos de Navidad.
   - C) Antes de "Cómo comparamos las tiendas de fútbol online", pegado a esa foto.
2. **Enlace del menú de Botas.** Hoy "Encuentra tu bota" es el primero del grupo "Guías".
   - A) Así. **(Recomendada: no inventa un rótulo nuevo.)**
   - B) Un grupo propio ("Ayuda para elegir").
   - C) Junto a "Todas las botas de fútbol", sobre la foto.
3. **Textos "Ejemplo".** Portada: "¿No sabes qué botas elegir?" / "Responde 4 preguntas y te decimos cuáles
   van bien." / "Encuentra tu bota". "Para mí": "¿No sabes cuál elegir?" / "Responde 4 preguntas y te
   decimos cuáles te van bien." / "Encuentra tu bota".
   - A) Aprobarlos tal cual. **(Recomendada: son los del listado ya aprobados, cambiando solo a quién hablan.)**
   - B) Cambiarlos (decidme el texto).
   - C) En "Para mí", usar los mismos del listado ("Encuentra su bota").

### Respuestas del usuario a la ronda 14 (21-12-2026)

Todas las recomendadas: 1 A (bloque del asistente en la portada donde está, tras "Por tipo de producto");
2 A (enlace "Encuentra tu bota" como primero de "Guías" en el menú de Botas); 3 A (textos aprobados sin la
cifra: "Responde unas preguntas…", porque sin precios el asistente hace 3 preguntas; también en el bloque de
"Para mi hijo o hija"). Commit 1580eed.
