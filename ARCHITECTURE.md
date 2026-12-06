# Arquitectura del proyecto

Documento de referencia para saber **dónde vive cada cosa y por qué**. Si vas a crear un archivo
y no sabes dónde ponerlo, la respuesta tiene que estar aquí; si no lo está, se pregunta y se añade
aquí antes de crearlo (dev-agent no decide la estructura por su cuenta).

- Origen: paso 9 del pipeline (architecture-agent), 06-12-2026, actualizado el mismo día con las
  respuestas del usuario al paso 9 y con la especificación del panel (`docs/pipeline/09b-panel-ux.md`).
  Informe completo, con el esquema de datos y las preguntas abiertas: `docs/pipeline/09-architecture.md`.
- Estado: **validado por el usuario** (respuestas del paso 9 y del paso 9b, 06-12-2026), salvo los
  puntos marcados *(pregunta N, 2.ª ronda)*, que dependen de las preguntas de la segunda ronda de
  `09-architecture.md`. Las carpetas y archivos los crea dev-agent; este documento no crea código.
- Actualizado el 06-12-2026 (tarde): rutas con catálogo y contenido separados (`/guias/{slug}/`) y
  dónde se generan los datos estructurados (03-seo-strategy v2, §7.1, §7.6 y §7.8).
- Actualizado el 06-12-2026 (noche): secciones de catálogo por marca, ofertas y más vendidos, filtros
  propios de cada tipo de producto y modelo de producto como dato (03-seo-strategy v2.1;
  09-architecture v1.3, §12).
- Prevalencia: `CLAUDE.md` manda sobre este documento en producto y reglas del equipo; este
  documento manda en organización del código.

---

## 1. Qué tipo de proyecto es

**Monorepo multi-paquete** con dos aplicaciones Next.js (App Router) y paquetes internos
compartidos, todo en TypeScript, en la raíz del repositorio junto a `docs/`.

Por qué:
- El usuario decidió (PRE del paso 9, respuesta "b") que la **web pública** y el **panel interno**
  sean **dos aplicaciones separadas** en el mismo repositorio. Las dos usan el mismo design system,
  la misma base de datos (Supabase) y las mismas reglas de negocio (precio válido, publicación,
  cruce de feeds). Dos apps + código compartido = monorepo.
- Separarlas tiene ventajas concretas aquí: la web pública **nunca** tiene la clave de servicio de
  Supabase (solo lectura con la clave pública y permisos por fila), el panel se despliega, protege y
  rompe por separado, y el JavaScript del panel no puede colarse en las páginas públicas.

Qué **no** es: no es una librería publicable (los paquetes internos no se publican en npm), ni una
API independiente (la API son funciones de Next.js y de Postgres), ni un monorepo "grande": dos
apps y seis paquetes pequeños (el sexto, `agent`, solo cuando se monte el agente de contenido). No se añade nada pensando en una escala que no existe todavía.

---

## 2. Árbol de carpetas

Solo se crean las carpetas de este árbol. Las marcadas *(cuando exista)* se crean el día que haya
el primer archivo que va dentro, no antes.

```
/                                   raíz del repositorio
├── apps/
│   ├── web/                        WEB PÚBLICA (proyecto Vercel 1). Indexable, en castellano y lista para /ca/, /gl/, /eu/
│   │   ├── messages/               textos visibles de la interfaz, uno por idioma: es.json (ca.json, gl.json, eu.json al abrir cada idioma)
│   │   ├── public/                 archivos que necesitan una URL fija y no pasan por el compilador (p. ej. verificación de buscadores). Nunca fotos de producto
│   │   ├── e2e/                    pruebas de extremo a extremo de la web (Playwright + axe): recorridos y accesibilidad
│   │   └── src/
│   │       ├── app/                rutas (Next.js App Router). Nombres de carpeta en inglés; la URL pública en castellano sale de i18n/routing.ts
│   │       │   ├── [locale]/       todo lo que se traduce. Castellano sin prefijo en la URL (ver §5.3)
│   │       │   │   ├── layout.tsx            <html lang>, fuente, SiteHeader y SiteFooter
│   │       │   │   ├── page.tsx              portada  →  /
│   │       │   │   ├── [...path]/            CATÁLOGO y páginas de servicio, resueltos por la base de datos: hubs, filtros fijos
│   │       │   │   │                         (1 o 2 segmentos), secciones de marca, ofertas y más vendidos (1 segmento),
│   │       │   │   │                         "Cómo elegimos" y legales  →  /botas-de-futbol/, /botas-de-futbol/ninos/, /nike/, /ofertas/
│   │       │   │   ├── guides/               CONTENIDO (03 §7.1 v2): una sola carpeta pública, sin subcarpetas
│   │       │   │   │   ├── page.tsx          índice de todo el contenido  →  /guias/
│   │       │   │   │   └── [slug]/           guía, lista, landing, regalos, jugador, página sobre marca o producto  →  /guias/{slug}/
│   │       │   │   ├── product/[slug]/       ficha  →  /producto/{slug}/
│   │       │   │   ├── boot-finder/          asistente "Encuentra tu bota"  →  /encuentra-tu-bota/
│   │       │   │   │   └── result/           resultado compartible  →  /encuentra-tu-bota/resultado/?…
│   │       │   │   ├── search/               resultados de búsqueda  →  /buscar/?q=
│   │       │   │   ├── compare/              comparador  →  /comparar/?ids=
│   │       │   │   ├── my-list/              lista guardada en el dispositivo (fase 1)  →  /mi-lista/
│   │       │   │   ├── shared-selection/     selección compartida (solo lectura)  →  /seleccion/?ids=
│   │       │   │   ├── not-found.tsx         404
│   │       │   │   └── error.tsx             error
│   │       │   ├── go/[offerId]/route.ts     salida a tienda: registra el clic y redirige  →  /ir/{oferta}/
│   │       │   ├── api/revalidate/route.ts   regenera páginas tras importar o publicar; la llama el panel (protegida con secreto)
│   │       │   ├── api/preview/route.ts      activa o cierra la vista previa de una revisión sin publicar (Next.js draftMode; ver §4.4)
│   │       │   ├── robots.ts                 robots.txt (reglas de 03-seo-strategy §7.8 y CLAUDE.md)
│   │       │   ├── sitemap.xml/route.ts      índice de sitemaps; hijos junto a él, uno por sección: catálogo, contenido y productos (§5.3)
│   │       │   └── icon.tsx                  favicon generado desde @repo/brand
│   │       ├── components/         componentes SOLO de la web, por nivel de diseño atómico
│   │       │   ├── atoms/
│   │       │   ├── molecules/
│   │       │   ├── organisms/      incluye cookie-banner/ (CookieBanner, ver §4.6)
│   │       │   ├── templates/      una plantilla por tipo de página (HomeTemplate, ListingTemplate…)
│   │       │   └── blocks/         un adaptador por tipo de bloque editable (datos del bloque → organismo existente) y BlockList, que los recorre. Sin estilos propios (§4.4)
│   │       ├── hooks/              hooks de cliente compartidos por varios componentes de la web
│   │       ├── lib/                código de servidor de la web, sin JSX
│   │       │   ├── data/           consultas de lectura que usan @repo/db (una por necesidad de página)
│   │       │   ├── seo/            metadatos, hreflang, canonical, migas (breadcrumbs.ts: miga visible y BreadcrumbList de una sola función)
│   │       │   │   └── json-ld/    un constructor por tipo de página (03 §7.6): reciben los mismos datos que pinta la página, nunca consultan aparte
│   │       │   └── analytics/      Google Analytics 4 y consentimiento: carga de gtag, modo de consentimiento, catálogo de eventos (§4.6)
│   │       ├── i18n/               idiomas activos, rutas públicas por idioma (routing.ts: rutas fijas y prefijos /guias/ y /producto/ por idioma), carga de messages/
│   │       ├── assets/photos/      fotos de banco (Unsplash, Pexels) + credits.json con autor y licencia de cada una
│   │       ├── styles/globals.css  entrada de Tailwind: importa los tokens de @repo/ui y nada más
│   │       ├── env.ts              lectura y validación de variables de entorno de la web
│   │       └── proxy.ts            idioma por URL y cabecera noindex fuera de producción (middleware.ts en versiones de Next.js anteriores a la 16)
│   │
│   └── panel/                      PANEL INTERNO (proyecto Vercel 2). Privado, noindex, con inicio de sesión, multiusuario
│       │                           Dirección: panel.{dominio} cuando se compre el dominio; mientras, la de Vercel (§4.4)
│       ├── messages/               es.json (el panel solo existe en castellano, pero sus textos tampoco van en el código)
│       ├── e2e/                    pruebas de extremo a extremo del panel
│       ├── vercel.json             tareas programadas de Vercel (Vercel Cron): qué ruta de api/cron/ se llama y cada cuánto (§4.5)
│       └── src/
│           ├── app/                carpetas en inglés; en el panel la URL es el nombre de la carpeta (no se traduce: es privado)
│           │   ├── (auth)/login/   inicio de sesión
│           │   ├── (app)/          todo lo que exige sesión; una carpeta por pantalla de 09b-panel-ux.md §4
│           │   │   ├── page.tsx              Hoy (inicio del panel)  →  /
│           │   │   ├── review/               Revisar: la cola única; [itemId]/ = revisión de un elemento
│           │   │   ├── pages/                Páginas: inventario; new/ y [pageId]/ = editor de página
│           │   │   ├── products/             Productos: tabla; [productId]/ = ficha
│           │   │   ├── product-queries/      Selecciones (consultas guardadas); [queryId]/ = editor de consulta
│           │   │   ├── keywords/             Palabras clave (registro de frases clave)
│           │   │   ├── gift-ideas/           Regalos (ideas seguras por edad y tramo)
│           │   │   ├── imports/              Importaciones (feeds, resumen, pausa)
│           │   │   ├── changes/              Registro con deshacer
│           │   │   └── settings/             Ajustes: umbrales y límites del agente en la raíz de la carpeta
│           │   │       ├── redirects/
│           │   │       ├── search-synonyms/
│           │   │       ├── navigation/       menú de la web
│           │   │       ├── reserved-slugs/
│           │   │       └── team/             equipo y roles (solo Administración)
│           │   ├── api/cron/       una ruta por tarea programada: import/, publish-scheduled/, maintenance/, daily-summary/ (§4.5)
│           │   ├── api/agent/      entrada de las herramientas del agente de contenido *(pregunta 2, 2.ª ronda; no se crea hasta montar el agente)*
│           │   └── robots.ts       Disallow: / (además de la cabecera noindex de proxy.ts)
│           ├── components/         componentes SOLO del panel: atoms/ molecules/ organisms/ (editor de bloques, vista de diferencias, cola…)
│           ├── lib/
│           │   ├── auth/           sesión, roles (Administración y Edición) y permisos
│           │   └── data/           lecturas y escrituras del panel (clave de servicio, solo en servidor)
│           ├── styles/globals.css
│           ├── env.ts
│           └── proxy.ts            exige sesión en todo salvo /login y api/cron/ (protegida con CRON_SECRET); cabecera noindex siempre
│
├── packages/                       código compartido. Ningún paquete importa nada de apps/
│   ├── brand/                      R-MARCA: ÚNICO sitio con el nombre, dominio, logo, firma y colores de marca
│   │   └── src/
│   │       ├── brand.ts            nombre, nombre corto, firma "Equipo {marca}", perfiles sociales, datos del titular, frase de Amazon
│   │       ├── brand.css           tokens --brand-* (tinta, papel, acento, fuente)
│   │       └── fonts.ts            carga de Plus Jakarta Sans con next/font (ver §6, comprobación)
│   ├── ui/                         design system: tokens funcionales y componentes que usan LAS DOS apps
│   │   └── src/
│   │       ├── styles/
│   │       │   ├── theme.css       @theme de Tailwind v4: solo nuestros tokens (los de serie se vacían)
│   │       │   └── base.css        foco, placeholder, reducir movimiento, reglas globales del design system
│   │       └── components/         atoms/ molecules/ organisms/ (solo los compartidos, ver §4.2)
│   ├── core/                       reglas de negocio puras (sin Next.js, sin React, sin base de datos)
│   │   └── src/                    publication/ matching/ slugs/ categories/ indexing/ types/ y además:
│   │       ├── content/            tipos de página, bloques permitidos, secciones fijas con o sin candado, validación del JSON de bloques, comprobaciones (09b §6, §8.2)
│   │       └── product-query/      forma de una consulta guardada (filtros, orden, máximo) y su validación
│   ├── db/                         acceso a Supabase: clientes, tipos generados y consultas compartidas
│   │   └── src/
│   │       ├── clients/            cliente de servidor con clave pública, cliente de servidor con clave de servicio, cliente de navegador
│   │       ├── queries/            consultas que usan las dos apps, el importador o el agente (p. ej. run-product-query.ts: consulta guardada → productos con precio válido)
│   │       └── database.types.ts   GENERADO con la CLI de Supabase; nunca se edita a mano
│   ├── importer/                   importador de feeds: descarga, normaliza, cruza, aplica reglas, resumen diario
│   │   └── src/                    feeds/ (un adaptador por red: awin.ts, tradedoubler.ts…) normalize/ steps/
│   ├── agent/                      agente de contenido: herramientas, pasos del flujo de 09b §8.1 e instrucciones *(cuando se monte el agente; ver §4.7)*
│   │   └── src/                    tools/ (una por acción permitida al agente) steps/ instructions/
│   └── config/                     configuración compartida de herramientas
│       ├── typescript/             tsconfig base (estricto) para apps y paquetes
│       └── eslint/                 reglas comunes (incluida la que prohíbe valores fuera de tokens)
│
├── supabase/                       base de datos (convención de la CLI de Supabase)
│   ├── config.toml                 configuración del proyecto local
│   ├── migrations/                 esquema, permisos por fila (RLS) y funciones SQL, en orden; nunca se edita una migración ya aplicada
│   ├── tests/                      pruebas de la base de datos (pgTAP): precio válido, permisos
│   └── seed.sql                    datos mínimos para desarrollo local (tipos de producto de ejemplo, sin datos inventados de productos reales)
│
├── scripts/                        utilidades de desarrollo y CI que no son de ninguna app
│   └── check-brand.mjs             falla si la marca aparece escrita fuera de packages/brand y docs/ (R-MARCA, testing-agent paso 12)
│
├── .github/workflows/ci.yml        integración continua: lint, tipos, pruebas, comprobación de marca
├── docs/                           documentación del pipeline (sin cambios)
├── package.json                    scripts de la raíz y versión de Node; sin dependencias de producto
├── pnpm-workspace.yaml             declara apps/* y packages/*
├── .nvmrc                          versión de Node
├── .editorconfig
├── .gitignore
├── ARCHITECTURE.md                 este documento
├── CLAUDE.md                       contexto y reglas del equipo
└── README.md                       cómo arrancar el proyecto
```

---

## 3. Convenciones de nombres

Regla general (usuario, PRE del paso 9): **todo nombre de código en inglés** (archivos, carpetas,
componentes, variables, tablas, columnas, tokens). **Todo texto visible en castellano y fuera del
código** (`messages/*.json` o base de datos). Las URL públicas son contenido, no código: van en
castellano (decididas en `docs/pipeline/03-seo-strategy.md` §7.1).

| Elemento | Convención | Ejemplo |
| --- | --- | --- |
| Componente React | `PascalCase.tsx`, un componente por archivo, el archivo se llama como el componente | `ProductRow.tsx` exporta `ProductRow` |
| Componente con piezas privadas | carpeta `kebab-case` con el nombre del componente; dentro, el componente y sus piezas | `organisms/carousel/Carousel.tsx`, `organisms/carousel/use-carousel-position.ts` |
| Resto de archivos TS (utilidades, hooks, consultas, reglas) | `kebab-case.ts` | `valid-price-status.ts`, `use-reduced-motion.ts`, `get-listing-page.ts` |
| Hooks (nombre exportado) | `useAlgo` en camelCase | `useReducedMotion` en `use-reduced-motion.ts` |
| Carpetas | `kebab-case` | `boot-finder/`, `shared-selection/` |
| Archivos especiales de Next.js | los que impone el framework, en minúsculas | `page.tsx`, `layout.tsx`, `route.ts`, `not-found.tsx` |
| Pruebas unitarias | junto al archivo que prueban, mismo nombre + `.test` | `ProductRow.test.tsx`, `valid-price-status.test.ts` |
| Pruebas de extremo a extremo | carpeta `e2e/` de cada app, `.spec.ts` | `apps/web/e2e/gift-flow.spec.ts` |
| Pruebas de base de datos | `supabase/tests/`, `.test.sql` | `supabase/tests/valid-price.test.sql` |
| Tipos locales | en el mismo archivo que los usa | `type ProductRowProps` dentro de `ProductRow.tsx` |
| Tipos compartidos de dominio | `packages/core/src/types/`, `kebab-case.ts` | `packages/core/src/types/offer.ts` (`PriceStatus`, `OfferAvailability`) |
| Tipos de la base de datos | generados en `packages/db/src/database.types.ts` | `Tables<'offers'>` |
| Tablas y columnas | `snake_case` en inglés, tablas en plural | `product_types`, `offers.checked_at` |
| Valores fijos (enum) en base de datos y TS | `snake_case` en inglés | `size_kind: 'not_needed' \| 'by_age' \| 'must_know'` |
| Migraciones | las nombra la CLI de Supabase: fecha + descripción en inglés | `20261210093000_create_offers.sql` |
| Tokens CSS | En inglés, `--{categoría}-{nombre}`; la categoría es el espacio de nombres de Tailwind v4 cuando existe (`--color-`, `--font-`, `--text-`, `--spacing-`, `--radius-`, `--shadow-`, `--ease-`, `--animate-`…), para que generen clases. Los que no tienen espacio de nombres en Tailwind (capas, velos) son variables CSS normales. Equivalencias castellano ↔ inglés: tabla en `06-design-system.md` (la añade design-system-agent) | `--color-text` (`--color-texto`), `--color-surface-dark` (`--color-superficie-oscura`), `--radius-button` (`--radio-boton`) → clases `text-text`, `bg-surface-dark`, `rounded-button` |
| Claves de textos (`messages/*.json`) | `camelCase` agrupadas por componente o pantalla | `"OfferRow": { "goToStore": "Ver en {store}" }` |
| Variables de entorno | `MAYÚSCULAS_CON_GUIONES_BAJOS`; `NEXT_PUBLIC_` solo si el navegador las necesita | `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL` |
| Paquetes internos | `@repo/nombre` (ámbito neutro, sin la marca) | `@repo/ui`, `@repo/core` |
| Tipos de bloque y de página (contenido editable) | `snake_case` en inglés, como los valores fijos de la base de datos; el componente de la web que lo pinta, `PascalCase` + `Block` | bloque `product_carousel` → `blocks/ProductCarouselBlock.tsx` |
| Rutas de tareas programadas | `apps/panel/src/app/api/cron/{tarea}/route.ts`, `kebab-case` | `api/cron/publish-scheduled/route.ts` |
| Eventos de analítica | `snake_case` en inglés, nombres recomendados de GA4 cuando existen; sin la marca (R-MARCA) | `select_item`, `outbound_click`, `finder_complete` |
| Cookies y claves de almacenamiento propias | en inglés, neutras, sin la marca (05 QA, R-MARCA) | `consent` (decisión de cookies) |

### 3.1 Componentes: nombre de diseño → nombre de código

El design system (`docs/pipeline/06-design-system.md` §7) y la UI (`08-ui.md` §7) nombran los
componentes en castellano. En código se llaman así (la columna de la derecha es la que se usa):

| Nivel | Diseño → código |
| --- | --- |
| Átomos | Boton → `Button` · BotonIcono → `IconButton` · BotonInfo → `InfoButton` · Icono → `Icon` · Enlace → `TextLink` · EnlaceAccion → `ActionLink` · EnlaceRotulo → `OverlineLink` · Etiqueta → `Tag` · Campo → `TextField` · Buscador → `SearchField` · Nota → `Tooltip` · Logo → `Logo` · Linea → `Divider` · Precio → `Price` · Chip → `Chip` · Tramo → `RangeToggle` · Casilla → `Checkbox` · Talla → `SizeOption` · OpcionAsistente → `FinderOption` · Rotulo → `Overline` · Foto → `Photo` |
| Moléculas | FilaOferta → `OfferRow` · GrupoOfertas → `OfferGroup` · Segmentado → `SegmentedControl` · Migas → `Breadcrumbs` · TituloPagina → `PageTitle` · AvisoPrecio → `PriceCheck` · ItemCarrusel → `CarouselItem` · Tesela → `ProductTile` · TarjetaEditorial → `EditorialCard` · Coleccion → `CollectionLink` · Acceso → `EntryLink` · Desplegable → `Disclosure` · NotaEmergente → `Toggletip` · RespuestaCorta → `ShortAnswer` · Firma → `Byline` · AvisoLinea → `InlineAlert` |
| Organismos | Cabecera → `SiteHeader` · Pie → `SiteFooter` · Carrusel → `Carousel` · Drawer → `Drawer` · Modal → `Modal` · FilaProducto → `ProductRow` · TablaOfertas → `OfferTable` · BloqueDestacado → `FeatureBlock` · ResumenAplicado → `AppliedSummary` · Compartir → `SharePanel` · BandejaComparar → `CompareTray` · Ruleta → `GiftRoulette` · PreguntaAsistente → `FinderQuestion` · SeccionFAQ → `FaqSection` · Heroe → `Hero` · Categorias → `CategoryBlock` · RejillaProductos → `ProductGrid` · EstadoVacio → `EmptyState` · EstadoError → `ErrorState` · Esqueleto → `Skeleton` · Accesos → `EntryLinks` · TablaGuia → `GuideTable` |
| Previstos (PENDIENTES §13) | Comparador → `ComparisonTable` · BuscadorAbierto → `SearchSuggestions` · BannerCookies → `CookieBanner` · Newsletter → `NewsletterForm` |
| Plantillas | PlantillaPortada → `HomeTemplate` · PlantillaListado → `ListingTemplate` · PlantillaFicha → `ProductTemplate` · PlantillaRegalos → `GiftTemplate` · PlantillaAsistente → `FinderTemplate` · PlantillaGuia → `GuideTemplate` |

Un componente nuevo que no esté en esta tabla se añade aquí (y en el design system) antes de crearlo.

---

## 4. Dónde va cada cosa

### 4.1 Reglas de dependencia (quién puede importar a quién)

```
apps/web  ─┐
apps/panel ┼─►  @repo/ui ─► @repo/brand
           ├─►  @repo/db
           ├─►  @repo/core
           ├─►  @repo/importer (solo apps/panel) ─► @repo/core, @repo/db
           └─►  @repo/agent    (solo apps/panel) ─► @repo/core, @repo/db
```

- Un paquete **nunca** importa de `apps/`.
- `@repo/ui` es solo presentación: no importa `@repo/db` ni `@repo/core` y **no contiene textos**
  (recibe las etiquetas por props, p. ej. el nombre accesible de la X de cerrar), para que la misma
  pieza sirva en cualquier idioma y en el panel.
- `@repo/core` no importa nada del proyecto ni de Next.js/React: es TypeScript puro y se prueba
  sin navegador ni base de datos.
- Los componentes de la web no llaman a la base de datos: la página (componente de servidor) pide
  los datos a `src/lib/data/` y se los pasa por props.
- La web pública **no** importa `@repo/importer`, `@repo/agent` ni el cliente con clave de servicio.
- `@repo/importer` y `@repo/agent` no se importan entre sí: los dos escriben en la base de datos y
  usan las reglas de `@repo/core`.

### 4.2 Componentes: ¿en la app o en `@repo/ui`?

- Un componente vive en **la app que lo usa**. Pasa a `packages/ui` cuando lo usan **las dos apps**.
- Arranque: el design system (06 §5.13) dice que el panel usa los mismos controles de formulario,
  botones, foco y tamaños táctiles. Por eso empiezan en `@repo/ui`: `Button`, `IconButton`, `Icon`,
  `TextLink`, `TextField`, `Checkbox`, `Tooltip`, `Tag`, `Divider`, `InlineAlert`, `Drawer` y `Modal`.
  Todo lo demás del inventario (§3.1) empieza en `apps/web/src/components/`.
- Nivel atómico: la carpeta (`atoms/`, `molecules/`, `organisms/`, `templates/`) es la del inventario
  de `08-ui.md` §7. Si un componente cambia de nivel, cambia de carpeta.
- Componentes de servidor por defecto. `'use client'` solo en el componente interactivo más pequeño
  posible (el botón de Guardar, no la fila entera).
- Ningún estilo suelto (CLAUDE.md, componentización): estilos solo con clases de Tailwind que salen
  de los tokens; nada de `style={{…}}` salvo parámetros del componente (p. ej. el índice de
  escalonado `--i` de la entrada al hacer scroll).

### 4.3 Datos y reglas de negocio

| Qué | Dónde | Por qué ahí |
| --- | --- | --- |
| Esquema, permisos por fila (RLS) y funciones SQL | `supabase/migrations/` | Es la fuente de verdad del esquema; la CLI lo aplica igual en local y en producción |
| **Precio válido** (> 24 h "puede haber cambiado"; > 7 días no cuenta) | Una función/vista SQL en `supabase/migrations/` con los umbrales en una tabla de ajustes | Listas, filtros, orden, "desde", asistente y JSON-LD se calculan en consultas: si la regla viviera en TypeScript habría dos copias. TS solo lee el estado ya calculado (`PriceStatus` en `@repo/core/types`) |
| Reglas de publicación, cruce en cascada, slug de ficha, categoría principal, indexación de colecciones | `packages/core/src/` | Las usan el importador y el panel; son funciones puras fáciles de probar |
| Tipos de la base de datos | `packages/db/src/database.types.ts` (generado) | Un solo origen; se regenera tras cada migración |
| Consultas de la web | `apps/web/src/lib/data/` | Cada página pide solo las columnas que pinta |
| Escrituras del panel | `apps/panel/src/lib/data/` y `actions.ts` junto a la pantalla que las usa | Las acciones de servidor viven junto a su pantalla; si las usan dos pantallas, pasan a `lib/data/` |
| Importador | `packages/importer/`; lo lanza la tarea programada de Vercel en `apps/panel/src/app/api/cron/import/` | Decidido en el paso 9 (P2 = A). La lógica no depende de quién la lance (§4.5) |
| Contenido editorial (guías, textos de hub y colección, legales, títulos SEO) | Base de datos: la página y su ruta por idioma en `pages` y `page_translations`; textos, campos SEO y bloques en **revisiones** (`content_revisions`) | Una revisión publicada y otra en curso por página e idioma; se aprueba en el panel y se traduce por idioma (03 §7.5, 09b §5.1) |
| Tipos de página, bloques permitidos, secciones fijas con candado y comprobaciones | `packages/core/src/content/` (en código, versionado; no en una tabla) | Las usan el panel (editar), la web (pintar) y el agente (escribir); una sola definición |
| **Oferta** (qué producto está "de oferta") | Vista SQL `offer_deal_status` (como el precio válido), sobre `offers.list_price_cents` y `offer_price_history` | Una sola regla para `/ofertas/`, `/{hub}/ofertas/`, filtros y fichas; la regla exacta depende de la pregunta T1 de 03 |
| **Filtros por tipo de producto** (03 §7.2, v2.1) | Definición en `attribute_definitions` (`filterable`, heredado por el tipo hijo); construcción del panel de filtros en `packages/core/src/product-query/` | En listados que mezclan tipos (`/nike/`, `/ofertas/`, `/mas-vendidos/`, búsqueda), primero "Categoría"; al elegirla aparecen los filtros de ese tipo. Añadir un tipo o un atributo no exige programar (R-MODELO) |
| Consultas guardadas ("Selecciones") | Definición en la tabla `product_queries`; forma y validación en `packages/core/src/product-query/`; ejecución en `packages/db/src/queries/` | La consulta pasa por la vista de precio válido: un bloque nunca muestra lo que una lista no contaría |
| Indexable o no, con motivo | Vista SQL `page_indexability` | Se calcula con las reglas de 03 §7.3; no hay casilla editable (09b §5.2) |
| Posts y todo el contenido | Tipos de página de contenido (`guide`, `collection`, `gift`, `player`), todos en `/guias/{slug}/`, sin subcarpetas (también las guías con consulta de un modelo o balón oficial); el catálogo (`hub`, `subcategory`, y las secciones `brand`, `deals`, `bestsellers`) en `/{categoria}/…` o en la raíz | 09b (P5 = A) y decisión del usuario del 06-12-2026 (03 §7.1 v2). La sección (`catalog` / `content` / `product`) se deriva del tipo (`pages.section`) |
| Datos estructurados (JSON-LD) | `apps/web/src/lib/seo/json-ld/`, un constructor por tipo de página; las migas en `lib/seo/breadcrumbs.ts` | Reglas y tabla por tipo en 03 §7.6. Una sola fuente por dato: reciben lo mismo que la plantilla pinta (revisión publicada, consulta, `offer_price_status`); marca y firma desde `@repo/brand` |
| Textos de interfaz ("Compartir", "Respuesta corta", errores) | `apps/*/messages/{idioma}.json` | Fuera del código y traducibles |
| Marca (nombre, dominio por defecto, firma, perfiles, titular, frase de Amazon) | `packages/brand/src/brand.ts` | R-MARCA: un único sitio; el usuario decidió que no se cambia desde el panel (paso 5, Q3). Los textos usan `{brand}` |
| Dominio de cada entorno | variable `NEXT_PUBLIC_SITE_URL` | Producción, vista previa y local tienen dominios distintos |

### 4.4 Panel interno y contenido por bloques

Especificación: `docs/pipeline/09b-panel-ux.md` (validada por el usuario el 06-12-2026).

- **Dirección**: `panel.{dominio}` cuando se compre el dominio; mientras, la dirección que da Vercel.
  Siempre con inicio de sesión, cabecera `X-Robots-Tag: noindex` en todas las respuestas
  (`proxy.ts`) y `robots.ts` con `Disallow: /`. La cookie de sesión es del subdominio del panel
  (nunca del dominio entero), para que la web pública no la reciba.
- **Pantallas**: una carpeta por pantalla en `apps/panel/src/app/(app)/` (árbol en §2). Hoy es la raíz
  del panel (`/`), no una carpeta `today/`: es el inicio y así no hace falta redirigir. Las
  colecciones no tienen pantalla propia: son páginas (Páginas) cuyo listado principal es una
  consulta guardada (Selecciones). Redirecciones, sinónimos, menú, slugs reservados y equipo
  cuelgan de `settings/`.
- **Roles**: Administración (`admin`) y Edición (`editor`), en `team_members.role`. Los permisos se
  comprueban en `apps/panel/src/lib/auth/` y, para lo que importa, también en la base de datos
  (permisos por fila y funciones SQL). Redacción no existe hasta que haga falta (09b, P6).
- **Bloques**: la definición (qué tipos de página hay, qué bloques admite cada uno, en qué zonas,
  cuáles son fijos, cuáles de los fijos llevan candado y por qué) vive en
  `packages/core/src/content/`. El JSON de bloques de cada revisión se valida contra esa definición
  al guardar (panel y agente) y al pintar (web). Una sección fija apagada se guarda con
  `enabled: false`, no se borra. Qué secciones llevan candado: *pregunta 3, 2.ª ronda*.
- **Pintar bloques en la web**: la plantilla del tipo de página (`components/templates/`) recibe la
  lista de bloques ya resueltos y llama a `components/blocks/BlockList.tsx`, que elige el adaptador de
  cada bloque (`ProductCarouselBlock`, `FaqBlock`…). Un adaptador solo traduce los datos del bloque a
  las props de un organismo que ya existe (`Carousel`, `ProductGrid`, `ProductRow`, `FaqSection`…):
  no tiene estilos ni piezas visuales propias. Los productos de cada bloque se piden en el servidor
  (`src/lib/data/`), antes de pintar.
- **Vista previa**: la sirve la propia web, para que el panel no duplique sus componentes. El panel
  crea un token de un solo uso y corta duración (tabla `preview_tokens`, solo se guarda su huella) y
  abre `web/api/preview?token=…`; la web activa el modo borrador de Next.js (`draftMode`) y lee esa
  revisión con una función SQL que comprueba el token. La web sigue sin clave de servicio.
  security-agent lo revisa en el paso 13.
- **Publicar**: aprobar una revisión la marca como publicada (o programada) y el panel llama a
  `web/api/revalidate` para regenerar la página, sus vecinas enlazadas y el sitemap.

### 4.5 Tareas programadas (Vercel Cron, en el panel)

Decisión del paso 9 (P2 = A): las lanza Vercel, y siempre llaman **al panel**, nunca a la web pública.
Exige el plan **Pro** de Vercel (el gratuito no admite uso comercial; en Pro una tarea puede
ejecutarse cada minuto y una función puede durar hasta 800 s, datos comprobados el 06-12-2026).

| Tarea | Ruta | Frecuencia propuesta | Qué hace |
| --- | --- | --- | --- |
| Importador | `api/cron/import/` | Cada 15 min | Toma **un** feed pendiente (el que lleva más tiempo sin importar, si han pasado más de 24 h o ha cambiado) y lo importa con `@repo/importer`. Un feed por ejecución para no pasar de 800 s. Si hay una ejecución en marcha (`import_runs.status = running`), no empieza otra |
| Publicaciones programadas | `api/cron/publish-scheduled/` | Cada 15 min | Publica las revisiones aprobadas cuya fecha `publish_at` ya ha llegado y regenera sus páginas |
| Mantenimiento | `api/cron/maintenance/` | Una vez al día | Retirada de fichas a los 90 días con redirección (02 E9), histéresis de 30 días de colecciones (QA-16), limpieza de bloqueos de edición y tokens de vista previa caducados |
| Resumen diario | `api/cron/daily-summary/` | Una vez al día, por la mañana (hora de Madrid) | Prepara el resumen de Hoy y lo envía por correo (proveedor de correo pendiente, `docs/PENDIENTES.md` §14) |

- Las horas de `vercel.json` van en UTC: la hora de Madrid cambia con el horario de verano, así que
  el resumen llega una hora antes o después según la época (aceptado; si molesta, se programa cada
  hora y la ruta decide si es la hora).
- Protección: cada ruta comprueba la cabecera `Authorization: Bearer {CRON_SECRET}` que envía
  Vercel; `proxy.ts` deja pasar `api/cron/` sin sesión solo por eso.
- Las tareas programadas solo corren en el despliegue de producción del panel; en local y en vista
  previa se lanzan a mano llamando a la ruta con el secreto.
- La duración máxima se declara en cada ruta (`export const maxDuration`). Si un feed no cabe en
  800 s, se parte por bloques entre ejecuciones (lo mide dev-agent con feeds reales).
- El agente de contenido **no** tiene tarea programada por ahora (09b, P3 = B): §4.7.

### 4.6 Analítica y consentimiento de cookies

Decisión del paso 9 (P4 = C): **Google Analytics 4** con banner de consentimiento y **modo de
consentimiento avanzado**, pendiente de la revisión legal (`docs/PENDIENTES.md` §14).

| Qué | Dónde |
| --- | --- |
| Banner (Aceptar y Rechazar con el mismo peso, A-12, U31) y enlace "Configurar cookies" en el pie para cambiar de opinión | `apps/web/src/components/organisms/cookie-banner/CookieBanner.tsx` *(herramienta del banner: pregunta 1, 2.ª ronda)* |
| Estado del consentimiento (cookie propia `consent`, sin la marca) y señales del modo de consentimiento de Google (`analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization`, todas denegadas por defecto) | `apps/web/src/lib/analytics/consent.ts` |
| Carga de GA4 (después de que la página sea interactiva, nunca bloqueando el pintado) | `apps/web/src/lib/analytics/gtag.ts` |
| Catálogo de eventos (un solo sitio con sus nombres y parámetros) | `apps/web/src/lib/analytics/events.ts` |
| Modo `advanced` o `basic` | Variable `NEXT_PUBLIC_CONSENT_MODE`: si la revisión legal dice que los avisos sin cookies no se pueden enviar sin consentimiento, se pasa a `basic` (GA4 no se carga hasta aceptar) sin tocar código |
| Identificador de GA4 | Variable `NEXT_PUBLIC_GA_MEASUREMENT_ID` (solo en producción; sin ella no se carga nada) |
| Sección de la página (`catalog` / `content` / `product` / `static`) | Parámetro `page_section` en cada página vista (y en `outbound_click`), leído de `pages.section`: permite agrupar en GA4 sin depender de la URL cuando haya idiomas con otro prefijo (`/ca/guies/`) |
| Clics a tienda | Siguen contándose en nuestro servidor al pasar por `/ir/` (`outbound_clicks`), sin cookies; además se envía el evento `outbound_click` a GA4 para cruzarlo con el origen de la visita |

- El panel no lleva analítica.
- Lo que la web carga de Google se añade a la política de seguridad de contenidos (security-agent,
  paso 13) y entra en el presupuesto de peso (wpo-agent, paso 10).
- Los textos del banner y de `/cookies/` son contenido (base de datos y `messages/`), no código.

### 4.7 Agente de contenido

Decisión del paso 9b: el agente deja las páginas listas y **una persona las aprueba** (P1 = A); como
máximo unas 10 páginas nuevas por semana, solo con búsquedas medidas y sin canibalizar (P2); **de
momento solo en sesiones lanzadas a mano** por alguien del equipo (P3 = B); pasar a tarea programada
queda aplazado (`docs/PENDIENTES.md` §15).

- Nada de su lógica vive en la web. Sus herramientas son las acciones que la tabla de permisos de
  09b §3 le permite (crear borradores, proponer, mantener consultas, rellenar enlaces automáticos,
  completar datos con fuente) y **ninguna** de aprobar o publicar: el permiso se cumple porque esa
  herramienta no existe.
- Cada sesión es una ejecución (`agent_runs`, con quién la lanzó) y todo lo que hace lleva su
  `batch_id` en el registro de cambios, para deshacerla de una vez.
- Las comprobaciones que bloquean (principal ya usada, slug reservado, falta un bloque obligatorio…)
  son las mismas funciones de `@repo/core` que usa el editor: el agente no tiene reglas propias.
- Cómo se conecta una sesión manual al panel: *pregunta 2, 2.ª ronda*. `packages/agent/` y
  `apps/panel/src/app/api/agent/` se crean cuando se monte el agente, no con el esqueleto.

### 4.8 Otros artefactos

| Qué | Dónde |
| --- | --- |
| Configuración de herramientas (TypeScript, ESLint, Prettier, Next.js, Tailwind) | Raíz de cada app o paquete; lo común en `packages/config/` |
| Variables de entorno | `.env.local` de cada app (ignorado por git); plantilla con los nombres y sin valores en `apps/*/.env.example`. Secretos compartidos entre las dos apps (`REVALIDATE_SECRET`) con el mismo nombre en ambas; los del panel (`CRON_SECRET`, clave de servicio) solo en el panel. El panel necesita la dirección de la web (`SITE_URL`) para la vista previa y la regeneración; la web no necesita la del panel |
| Fotos de banco | `apps/web/src/assets/photos/` + `credits.json` (autor, URL, licencia). Se importan con `next/image` |
| Fotos de producto | No se guardan: URL del feed o de Amazon (las de Amazon nunca pasan por el optimizador) |
| Iconos | Paquete `@phosphor-icons/react`, grosor Light por defecto dentro de `Icon`; nunca SVG copiados sueltos |
| Imágenes para compartir (Open Graph) | `opengraph-image.tsx` junto a la ruta que la necesita (generada, sin precios) |
| Scripts de base de datos (generar tipos, nueva migración) | Scripts de `package.json` de la raíz que llaman a la CLI de Supabase |
| Scripts de comprobación propios | `scripts/` |
| Documentación | `README.md` (arrancar), `ARCHITECTURE.md` (este), `docs/` (pipeline). Sin CHANGELOG: no hay versiones publicadas; el historial es git |

---

## 5. Decisiones y alternativas descartadas

### 5.1 Herramientas del monorepo
- **Gestor de paquetes: pnpm** (con `workspaces`). Descartados: npm (workspaces más lentos y deja
  usar dependencias no declaradas), Yarn (sin ventaja aquí), Bun (menos probado en Vercel con
  monorepos). Motivo: pnpm es estricto (si un paquete usa algo que no declara, falla), ahorra disco
  y Vercel lo detecta solo.
- **Sin Turborepo de momento.** Con dos apps y cinco o seis paquetes, `pnpm --filter` basta, y Vercel ya
  omite el despliegue de una app cuando no cambia ni ella ni sus paquetes. Reconsiderar si la CI
  tarda más de 10 minutos.
- **Paquetes internos sin paso de compilación**: exportan TypeScript y cada app los compila con
  `transpilePackages`. Descartado compilar cada paquete a `dist/`: más configuración sin beneficio,
  porque no se publican.
- **Sin archivos barril (`index.ts` que reexporta todo)** dentro de las apps. Cada paquete declara
  sus entradas en `package.json` (`exports`), p. ej. `@repo/ui/button`. Motivo: un barril mezcla
  componentes de cliente y de servidor y puede arrastrar JavaScript de cliente a páginas que no lo
  usan.
- **Ámbito `@repo/`**: R-MARCA prohíbe la marca escrita en el código; `@alpie/` llevaría el nombre
  antiguo y haría fallar la comprobación de marca.

### 5.2 Estilos: Tailwind CSS v4, condicionado a su peso
- Decisión del usuario (PRE del paso 9): Tailwind v4 limitado a los tokens del design system,
  **siempre que no penalice el peso**. `theme.css` vacía los valores de serie (`--color-*: initial`,
  etc.) para que solo existan los nuestros, y una regla de lint prohíbe valores arbitrarios
  (`p-[13px]`, `bg-[#123456]`).
- **Presupuesto de CSS** (objetivo propuesto por este paso, no un dato medido):
  - Web pública: CSS total que descarga cualquier página **≤ 12 KB comprimido** (gzip o brotli) y
    **≤ 50 KB sin comprimir**.
  - Panel: ≤ 25 KB comprimido (no es público, pero lo usa el equipo a diario).
  - Referencia medida: la hoja escrita a mano del boceto de las 6 pantallas del paso 8 pesa 86 KB
    sin comprimir y 18 KB con gzip (sin minificar e incluyendo variantes antiguas). Tailwind tiene
    que quedar por debajo de eso.
- **Quién lo verifica**: wpo-agent [architecture] en el paso 10, con una prueba de peso (compilar el
  tema completo y las clases de `Button`, `ProductRow`, `SiteHeader`, `Carousel` y `Drawer`), y de
  nuevo con las páginas reales en el paso 16. **Si no cumple, la alternativa es CSS Modules** con los
  mismos tokens como variables CSS (el cambio afecta a los componentes, no a este árbol: cada
  componente tendría su `Componente.module.css` al lado).

### 5.3 Rutas e idiomas
- **Carpetas en inglés, URL en castellano.** La URL de cada ruta fija (buscar, comparar, asistente…)
  se declara en un solo sitio, `apps/web/src/i18n/routing.ts`, con su versión por idioma. En el código
  nunca se escribe una URL pública a mano: los enlaces usan la clave interna de la ruta.
- **Castellano en la raíz sin prefijo** y `/ca/`, `/gl/`, `/eu/` cuando se abran (D19, 03 §7.5): todas
  las páginas cuelgan de `[locale]` y el `proxy.ts` sirve el castellano sin prefijo. Abrir un idioma =
  añadirlo a `routing.ts`, crear su `messages/xx.json` y sus filas traducidas en la base de datos.
  Ninguna carpeta se mueve.
- **Librería: next-intl** (prefijo "solo si hace falta", rutas traducidas, textos en el servidor).
  Descartada una solución propia: repetiría lo mismo con más código que mantener.
- **Tres resolutores, uno por sección** (03 §7.1 v2, decisión del usuario del 06-12-2026: catálogo y
  contenido separados en la URL):
  - `[...path]` → **catálogo** (hubs y filtros fijos, 1 o 2 segmentos; secciones transversales de marca,
    ofertas y más vendidos, 1 segmento) y páginas de servicio. Busca la ruta pública en
    `page_translations` y elige la plantilla según el tipo (`hub`, `subcategory`, `brand`, `deals`,
    `bestsellers`, `static`). Si la ruta no es de esos tipos, 404. Si llega un parámetro que equivale
    exactamente a una URL fija (`/nike/?categoria=botas` → `/botas-de-futbol/nike/`), la página lleva
    `canonical` a esa URL (03 §7.2).
  - `guides/[slug]` → **contenido**, en `/guias/{slug}/` (sin subcarpetas). Busca `guias/{slug}` del
    idioma y elige la plantilla según el tipo (`guide`, `collection`, `gift`, `player`). `guides/page.tsx`
    es el índice `/guias/`.
  - `product/[slug]` → **fichas**, en `/producto/{slug}/`.
  Los slugs son datos en castellano que se traducen y se guardan en la base de datos; añadir un tipo de
  producto o de contenido no exige programar (R-MODELO). Descartado: una carpeta por hub o por tipo de
  contenido (`botas-de-futbol/`, `regalos/`…), y descartado que `[...path]` resolviera también
  `/guias/`: con una ruta propia, el contenido no puede chocar con un slug de catálogo y su prefijo se
  traduce en un solo sitio.
- **`i18n/routing.ts`** declara las rutas fijas y los **prefijos de sección por idioma**: contenido
  `guias` (es) · `guies` (ca) · `guias` (gl) · `gidak` (eu); fichas `producto` · `producte` · `produto`
  · `produktua` (las formas gallega y vasca, por comprobar con revisión nativa al abrir cada idioma).
  next-intl traduce la URL pública a la carpeta interna (`/ca/guies/x/` → `guides/[slug]`).
- **Slugs reservados** (tabla `reserved_slugs`, pantalla `settings/reserved-slugs/` del panel): en la
  raíz, `guias`, `producto`, los hubs, las rutas fijas (`buscar`, `comparar`, `ir`, `encuentra-tu-bota`,
  `mi-lista`, `seleccion`, `mi-cuenta`, `api`, `carrito`, `pedido`), las páginas de servicio y legales,
  las secciones transversales (`ofertas`, `mas-vendidos`, `marcas`), los slugs de las marcas con sección
  (`brands.has_section`) y las entradas de portada, cada uno en su forma por idioma; bajo cada hub, los
  segmentos de sus filtros fijos y `ofertas`. Una marca nueva no puede tener el slug de un hub ni al
  revés (comprobación en la base de datos). Dentro de `/guias/`, el slug es único por idioma para todos los tipos de contenido. Las rutas
  fijas de la app tienen prioridad sobre `[...path]`.
- **Migas**: en catálogo y fichas siguen las categorías (categoría principal en las fichas); en
  contenido, la cadena de página padre (`pages.parent_page_id`), aunque no coincida con la URL
  (03 §7.1.2). La miga visible y el `BreadcrumbList` salen de `lib/seo/breadcrumbs.ts`.
- **Vistas compartidas** (QA-18): `/mi-lista/` (lista local, fase 1), `/seleccion/?ids=…` (selección
  compartida, solo lectura), `/encuentra-tu-bota/resultado/?…` (respuestas en la URL) y
  `/comparar/?ids=…`. Todas `noindex, follow` y con imagen para compartir generada sin precios.
  `/mi-cuenta/` es fase 2: su carpeta no se crea ahora.
- Sitemaps hijos, uno por sección (03 §7.8): `sitemap-catalog.xml` (portada, hubs, filtros fijos,
  secciones de marca y `/ofertas/` indexables, y páginas de servicio indexables; `/mas-vendidos/` no), `sitemap-content.xml` (`/guias/`) y `sitemap-products-{n}.xml`
  (cada 10.000); al abrir un idioma, los mismos con sufijo (`sitemap-content-ca.xml`). Nombres en
  inglés: el nombre de un sitemap no influye en el SEO.

### 5.4 Organización del código
- **Por tipo de pieza (componentes / lib / hooks) y no por funcionalidad (`features/`)**. Motivo: el
  usuario pidió diseño atómico y el inventario ya está clasificado así; casi todos los componentes
  se comparten entre plantillas (la fila de producto aparece en listado, regalos y asistente), así que
  agrupar por funcionalidad obligaría a importar de una funcionalidad a otra. Reconsiderar si una
  funcionalidad crece con muchas piezas propias que no usa nadie más (p. ej. el comparador).
- **Pruebas junto al archivo** (unitarias) y en `e2e/` (recorridos). Descartado `__tests__/`
  separado: aleja la prueba del código y se olvida al mover archivos.
- **Base de datos con la CLI de Supabase** (`supabase/` en la raíz, migraciones SQL). Descartado un
  ORM (Prisma, Drizzle): las reglas importantes (precio válido, permisos por fila) son SQL de todos
  modos, y Supabase genera los tipos de TypeScript.

### 5.5 Panel, contenido y tareas programadas
- **Definición de tipos de página y bloques en código (`@repo/core/content`), no en una tabla.**
  Descartado guardarla en la base de datos: cada bloque necesita un componente que lo pinte, así que
  un bloque nuevo siempre exige programar; tenerla en código la versiona con ese componente y la
  comparten panel, web y agente sin consultas.
- **Adaptadores de bloque en `components/blocks/`, fuera de los niveles atómicos.** Descartado
  meterlos en `templates/` (mezcla "qué páginas hay" con "cómo se traduce un bloque") o en
  `organisms/` (no son piezas visuales nuevas). Regla que lo mantiene limpio: un adaptador no tiene
  estilos; si necesita uno, lo que falta es una variante del organismo.
- **Vista previa servida por la web con token de un solo uso.** Descartado pintar la vista previa
  en el panel (duplicaría todos los componentes de la web) y dar a la web la clave de servicio para
  leer borradores (rompería la regla de §5.7).
- **Hoy en la raíz del panel, URL del panel = nombre de carpeta en inglés.** El panel es privado,
  solo en castellano y no se indexa: traducir sus URL no aporta nada y añade una capa más.
  Descartada la carpeta `today/` de 09b §10.2 (obligaría a redirigir `/`).
- **Tareas programadas de Vercel con una ruta por tarea y un feed por ejecución.** Descartado un
  único cron que lo haga todo: una tarea lenta (un feed grande) no debe retrasar las publicaciones
  programadas, y cada una tiene su propia duración máxima y su registro.

### 5.6 Analítica
- **GA4 cargado por nuestro código (`lib/analytics/`)**, con el modo de consentimiento como
  variable de entorno. Descartado meter Google Tag Manager: es otra capa de scripts que se edita
  fuera del repositorio, pesa más y permitiría añadir etiquetas sin revisión de rendimiento, seguridad
  ni consentimiento. Reconsiderar si un programa de afiliación exige una etiqueta suya.

### 5.7 Seguridad básica de la estructura
- La clave de servicio de Supabase solo existe en el panel (servidor) y en el importador. La web usa
  la clave pública con permisos por fila: lee solo lo publicado y escribe solo a través de funciones
  SQL limitadas (clic de salida, "¿Te ha ayudado?", "¿El precio no coincide?", alta en la newsletter).
  security-agent lo revisa en el paso 13.
- Claves solo en variables de entorno (CLAUDE.md). `.env.example` lleva los nombres, nunca valores.
- Las rutas de tareas programadas solo responden con `CRON_SECRET`; la regeneración de la web, con
  `REVALIDATE_SECRET`; la vista previa, con un token de un solo uso que caduca.
- El agente no tiene herramienta de aprobar ni de publicar (§4.7).

---

## 6. Comprobaciones que dev-agent hace al montar el esqueleto

1. Versión de Node: la LTS activa que admita Vercel en ese momento; se fija en `.nvmrc` y en
   `engines` del `package.json` de la raíz.
2. Next.js: la última versión estable; si es anterior a la 16, el archivo es `middleware.ts` en vez
   de `proxy.ts`.
3. Que `next/font` funciona desde `packages/brand/src/fonts.ts` con `transpilePackages`; si no, la
   carga de la fuente pasa a `src/lib/fonts.ts` de cada app (dos archivos, misma fuente) y se anota
   aquí.
4. Que Tailwind v4 lee las clases de `packages/ui` (directiva `@source` en cada `globals.css`).
5. Que la regla de lint de "solo tokens" funciona con Tailwind v4; si ningún plugin lo admite, se
   sustituye por una comprobación propia en `scripts/`.
6. Que el proyecto del panel está en el plan Pro antes de declarar tareas programadas cada 15 min y
   `maxDuration` por encima de 300 s; y que la duración de importar el feed más grande cabe en 800 s.
7. Que la cookie de sesión del panel queda limitada a su subdominio.
8. Que, con `NEXT_PUBLIC_CONSENT_MODE=basic`, GA4 no hace ninguna petición antes de aceptar (y con
   `advanced`, que no escribe cookies antes de aceptar).
9. Que next-intl traduce el prefijo de contenido (`/guias/` → carpeta `guides/`) sin que `[...path]`
   capture antes `/guias/{slug}/`; si no, `[...path]` devuelve 404 para cualquier ruta que empiece por
   el prefijo de contenido del idioma y se anota aquí la solución.
10. Que el JSON-LD de una muestra de cada tipo de página pasa el Rich Results Test y el Schema Markup
    Validator, y que precio, número de productos y migas coinciden con lo visible (03 §7.6). Lo que
    03 §7.6 marca "por comprobar" se revisa en la documentación vigente de Google antes de programarlo.
