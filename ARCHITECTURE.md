# Arquitectura del proyecto

Documento de referencia para saber **dónde vive cada cosa y por qué**. Si vas a crear un archivo
y no sabes dónde ponerlo, la respuesta tiene que estar aquí; si no lo está, se pregunta y se añade
aquí antes de crearlo (dev-agent no decide la estructura por su cuenta).

- Origen: paso 9 del pipeline (architecture-agent), 06-12-2026. Informe completo, con el esquema de
  datos y las preguntas abiertas: `docs/pipeline/09-architecture.md`.
- Estado: **propuesta pendiente de validar por el usuario**. Hasta que se valide no se crea ninguna
  carpeta ni archivo de código.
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
apps y cinco paquetes pequeños. No se añade nada pensando en una escala que no existe todavía.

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
│   │       │   │   ├── [...path]/            contenido editorial resuelto por la base de datos: hubs, subcategorías, colecciones,
│   │       │   │   │                         regalos, jugadores, guías, "Cómo elegimos" y legales  →  /botas-de-futbol/ninos/, /guias/…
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
│   │       │   ├── api/revalidate/route.ts   regenera páginas tras importar o publicar (protegida con secreto)
│   │       │   ├── robots.ts                 robots.txt (reglas de 03-seo-strategy §7.8 y CLAUDE.md)
│   │       │   ├── sitemap.xml/route.ts      índice de sitemaps (los hijos, junto a él, uno por tipo)
│   │       │   └── icon.tsx                  favicon generado desde @repo/brand
│   │       ├── components/         componentes SOLO de la web, por nivel de diseño atómico
│   │       │   ├── atoms/
│   │       │   ├── molecules/
│   │       │   ├── organisms/
│   │       │   └── templates/      una plantilla por tipo de página (HomeTemplate, ListingTemplate…)
│   │       ├── hooks/              hooks de cliente compartidos por varios componentes de la web
│   │       ├── lib/                código de servidor de la web, sin JSX
│   │       │   ├── data/           consultas de lectura que usan @repo/db (una por necesidad de página)
│   │       │   ├── seo/            metadatos, JSON-LD, hreflang, canonical
│   │       │   └── analytics/      eventos y registro de clics *(cuando exista: depende de la pregunta 4 del paso 9)*
│   │       ├── i18n/               idiomas activos, rutas públicas por idioma, carga de messages/
│   │       ├── assets/photos/      fotos de banco (Unsplash, Pexels) + credits.json con autor y licencia de cada una
│   │       ├── styles/globals.css  entrada de Tailwind: importa los tokens de @repo/ui y nada más
│   │       ├── env.ts              lectura y validación de variables de entorno de la web
│   │       └── proxy.ts            idioma por URL y cabecera noindex fuera de producción (middleware.ts en versiones de Next.js anteriores a la 16)
│   │
│   └── panel/                      PANEL INTERNO (proyecto Vercel 2). Privado, noindex, con inicio de sesión, multiusuario
│       ├── messages/               es.json (el panel solo existe en castellano, pero sus textos tampoco van en el código)
│       ├── e2e/                    pruebas de extremo a extremo del panel
│       ├── vercel.json             tareas programadas (importador) *(si se responde A a la pregunta 2 del paso 9)*
│       └── src/
│           ├── app/
│           │   ├── (auth)/login/   inicio de sesión
│           │   ├── (app)/          todo lo que exige sesión; una carpeta por pantalla de la especificación del panel (§4.4)
│           │   └── api/cron/       entradas de las tareas programadas (importador, resumen diario)
│           ├── components/         componentes SOLO del panel (atoms/ molecules/ organisms/ si llegan a hacer falta)
│           ├── lib/
│           │   ├── auth/           sesión, roles y permisos
│           │   └── data/           lecturas y escrituras del panel (clave de servicio, solo en servidor)
│           ├── styles/globals.css
│           ├── env.ts
│           └── proxy.ts            exige sesión en todo salvo /login
│
├── packages/                       código compartido. Ningún paquete importa nada de apps/
│   ├── brand/                      R-MARCA: ÚNICO sitio con el nombre, dominio, logo, firma y colores de marca
│   │   └── src/
│   │       ├── brand.ts            nombre, nombre corto, firma "Equipo {marca}", perfiles sociales, datos del titular, frase de Amazon
│   │       ├── brand.css           tokens --brand-* (tinta, papel, acento, fuente)
│   │       └── fonts.ts            carga de Outfit con next/font (ver §6, comprobación)
│   ├── ui/                         design system: tokens funcionales y componentes que usan LAS DOS apps
│   │   └── src/
│   │       ├── styles/
│   │       │   ├── theme.css       @theme de Tailwind v4: solo nuestros tokens (los de serie se vacían)
│   │       │   └── base.css        foco, placeholder, reducir movimiento, reglas globales del design system
│   │       └── components/         atoms/ molecules/ organisms/ (solo los compartidos, ver §4.2)
│   ├── core/                       reglas de negocio puras (sin Next.js, sin React, sin base de datos)
│   │   └── src/                    publication/ matching/ slugs/ categories/ indexing/ types/
│   ├── db/                         acceso a Supabase: clientes, tipos generados y consultas compartidas
│   │   └── src/
│   │       ├── clients/            cliente de servidor con clave pública, cliente de servidor con clave de servicio, cliente de navegador
│   │       ├── queries/            consultas que usan las dos apps o el importador
│   │       └── database.types.ts   GENERADO con la CLI de Supabase; nunca se edita a mano
│   ├── importer/                   importador de feeds: descarga, normaliza, cruza, aplica reglas, resumen diario
│   │   └── src/                    feeds/ (un adaptador por red: awin.ts, tradedoubler.ts…) normalize/ steps/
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
| Tokens CSS | `--categoría-nombre` en inglés (pendiente de la pregunta 1 del paso 9) | `--color-text`, `--color-surface-dark` |
| Claves de textos (`messages/*.json`) | `camelCase` agrupadas por componente o pantalla | `"OfferRow": { "goToStore": "Ver en {store}" }` |
| Variables de entorno | `MAYÚSCULAS_CON_GUIONES_BAJOS`; `NEXT_PUBLIC_` solo si el navegador las necesita | `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL` |
| Paquetes internos | `@repo/nombre` (ámbito neutro, sin la marca) | `@repo/ui`, `@repo/core` |

### 3.1 Componentes: nombre de diseño → nombre de código

El design system (`docs/pipeline/06-design-system.md` I.6) y la UI (`08-ui.md` §7) nombran los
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
           └─►  @repo/importer (solo apps/panel) ─► @repo/core, @repo/db
```

- Un paquete **nunca** importa de `apps/`.
- `@repo/ui` es solo presentación: no importa `@repo/db` ni `@repo/core` y **no contiene textos**
  (recibe las etiquetas por props, p. ej. el nombre accesible de la X de cerrar), para que la misma
  pieza sirva en cualquier idioma y en el panel.
- `@repo/core` no importa nada del proyecto ni de Next.js/React: es TypeScript puro y se prueba
  sin navegador ni base de datos.
- Los componentes de la web no llaman a la base de datos: la página (componente de servidor) pide
  los datos a `src/lib/data/` y se los pasa por props.
- La web pública **no** importa `@repo/importer` ni el cliente con clave de servicio.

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
| Importador | `packages/importer/`; lo llama `apps/panel/src/app/api/cron/` | La lógica no depende de dónde se programe (pregunta 2 del paso 9) |
| Contenido editorial (guías, textos de hub y colección, legales, títulos SEO) | Base de datos, una fila por página e idioma | Se aprueba en el panel y se traduce por idioma (03 §7.5) |
| Textos de interfaz ("Compartir", "Respuesta corta", errores) | `apps/*/messages/{idioma}.json` | Fuera del código y traducibles |
| Marca (nombre, dominio por defecto, firma, perfiles, titular, frase de Amazon) | `packages/brand/src/brand.ts` | R-MARCA: un único sitio; el usuario decidió que no se cambia desde el panel (paso 5, Q3). Los textos usan `{brand}` |
| Dominio de cada entorno | variable `NEXT_PUBLIC_SITE_URL` | Producción, vista previa y local tienen dominios distintos |

### 4.4 Panel interno

La especificación de pantallas, roles y estados está **pendiente** (ux-agent, `docs/PENDIENTES.md`
§10). Hasta tenerla, solo se fija la estructura: cada pantalla es una carpeta en
`apps/panel/src/app/(app)/` con nombre en inglés. Las previstas por los requisitos ya aprobados
(CLAUDE.md, 03 §7, 05 QA-12) son: `review/` (cola de revisión), `products/`, `collections/`, `pages/`
(textos y campos SEO), `redirects/`, `search-synonyms/`, `gift-ideas/`, `imports/` (feeds y resumen
diario), `changes/` (registro con deshacer) y `users/`. **No se crean** hasta que la especificación
las confirme.

### 4.5 Otros artefactos

| Qué | Dónde |
| --- | --- |
| Configuración de herramientas (TypeScript, ESLint, Prettier, Next.js, Tailwind) | Raíz de cada app o paquete; lo común en `packages/config/` |
| Variables de entorno | `.env.local` de cada app (ignorado por git); plantilla con los nombres y sin valores en `apps/*/.env.example` |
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
- **Sin Turborepo de momento.** Con dos apps y cinco paquetes, `pnpm --filter` basta, y Vercel ya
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
- **Un solo resolutor para el contenido editorial** (`[...path]`): hubs, subcategorías, colecciones,
  regalos, jugadores y guías tienen slugs distintos por idioma guardados en la base de datos; la ruta
  busca la ruta pública en la tabla de traducciones y elige la plantilla según el tipo de página.
  Descartado: una carpeta por hub (`botas-de-futbol/`, `regalos-de-futbol/`…), porque los slugs son
  datos en castellano que se traducen y porque añadir un tipo de producto no debe exigir programar
  (R-MODELO). Las rutas fijas de la app tienen prioridad; sus slugs (`buscar`, `producto`, `ir`…) van
  en la lista de slugs reservados que el panel no deja usar.
- **Vistas compartidas** (QA-18): `/mi-lista/` (lista local, fase 1), `/seleccion/?ids=…` (selección
  compartida, solo lectura), `/encuentra-tu-bota/resultado/?…` (respuestas en la URL) y
  `/comparar/?ids=…`. Todas `noindex, follow` y con imagen para compartir generada sin precios.
  `/mi-cuenta/` es fase 2: su carpeta no se crea ahora.
- Nombres de los sitemaps hijos en inglés (`sitemap-pages.xml`, `sitemap-guides.xml`,
  `sitemap-products-1.xml`): el nombre de un sitemap no influye en el SEO.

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

### 5.5 Seguridad básica de la estructura
- La clave de servicio de Supabase solo existe en el panel (servidor) y en el importador. La web usa
  la clave pública con permisos por fila: lee solo lo publicado y escribe solo a través de funciones
  SQL limitadas (clic de salida, "¿Te ha ayudado?", "¿El precio no coincide?", alta en la newsletter).
  security-agent lo revisa en el paso 13.
- Claves solo en variables de entorno (CLAUDE.md). `.env.example` lleva los nombres, nunca valores.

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
