# Paso 9 · Arquitectura: estructura del proyecto

Versión 1.4 (06-12-2026). Autor: architecture-agent; la 1.2 y la 1.3 las aplica seo-agent por encargo del usuario. Estado: **validado por el usuario** (respuestas al
final de este documento, incluida la segunda ronda, y de `09b-panel-ux.md`).

Cambios de la 1.4: lo que pide el paso 10 (`10-wpo-architecture.md`, con las respuestas del usuario):
recuento guardado de las consultas, tabla `product_price_summary`, tarea horaria de umbrales,
continuación del importador, redirecciones antes del 404 y presupuesto de CSS (§4 decisión 9 y §6,
marcados **(1.4)**; detalle en §13).

Cambios de la 1.3: secciones de catálogo por marca, ofertas y más vendidos; filtros propios de cada tipo
de producto; modelo de producto como tabla (§6, marcados **(1.3)**; detalle en §12). Fuente:
`03-seo-strategy.md` v2.1.

Cambios de la 1.2: rutas con catálogo y contenido separados (`/guias/{slug}/`) y campos para los datos
estructurados (§6, marcados **(1.2)**; detalle en §11). Fuente: `03-seo-strategy.md` v2.

Cambios de la 1.1 respecto a la 1.0: integradas las respuestas del usuario a las 5 preguntas del paso 9
y la especificación del panel de ux-agent (`09b-panel-ux.md`, validada): esquema de datos (§6) con
revisiones de contenido, consultas guardadas, indexación calculada, registro de frases clave, enlaces
entre páginas, cola única, ejecuciones del agente y preparación para tienda propia; tareas programadas
de Vercel en el panel; Google Analytics 4 con consentimiento; panel en `panel.{dominio}`; tokens en
inglés; paquete del agente en modo manual. Detalle en §10.

Entregable principal: **`ARCHITECTURE.md` en la raíz del repositorio** (documento vivo: árbol
comentado, convenciones, dónde va cada cosa y decisiones). Este informe recoge la clasificación, el
resumen del árbol y de las convenciones, las decisiones con sus alternativas, el **esquema de datos**
que `docs/PENDIENTES.md` §9 encargaba a este paso y las preguntas abiertas. Si este informe y
`ARCHITECTURE.md` dijeran cosas distintas, manda `ARCHITECTURE.md`.

No se ha creado ninguna carpeta ni archivo de código: eso lo hace dev-agent después de validar.

---

## 0. Entradas usadas y supuestos

| Entrada | Usada | Para qué |
| --- | --- | --- |
| `CLAUDE.md` (sección "Rediseño sport" prevalece) | Sí | Stack, funcionalidades, modelo de datos, R-MARCA, idiomas, componentización |
| `02-ux.md` | Sí | Mapa del sitio, entidades, fases (cuenta en fase 2, lista local en fase 1), flujos compartibles |
| `03-seo-strategy.md` §7 | Sí | Patrón de URL, parámetros, indexación, multi-idioma, sitemaps, robots, renderizado en servidor |
| `05-qa-early.md` | Sí | R-MARCA, R-MODELO, QA-08 (precio válido), QA-12 (panel), QA-18 (vistas compartidas), QA-22 (analítica) |
| `06-design-system.md` parte I v2.0, I.6 e I.8, y parte II §5.0, §5.13, §7 | Sí | Inventario atómico, tokens, Tailwind v4, panel con los mismos controles |
| `07-accessibility-system.md` | Sí | Nada obliga a carpetas propias; `lang` por idioma y reglas globales de foco van en `base.css` |
| `08-ui.md` §7 | Sí | Inventario por nivel y plantillas |
| Respuestas del PRE (06-12-2026) | Sí | Dos apps en un repositorio, código en la raíz, TypeScript, Tailwind condicionado, nombres en inglés, sin convenciones previas |
| Especificación del panel interno (ux-agent, `09b-panel-ux.md`) | Sí (versión 1.1 de este informe) | Pantallas, roles, estados, bloques, consultas, agente y cambios al esquema (§6 y §10). En la 1.0 no existía (pregunta 5) |
| Respuestas del usuario al paso 9 y al paso 9b (06-12-2026) | Sí (versión 1.1) | Tokens en inglés, importador en Vercel (plan Pro), panel en subdominio, GA4 con consentimiento, agente manual, roles, posts como guías |

---

## 1. Clasificación

- **Tipo de proyecto:** monorepo multi-paquete: dos aplicaciones Next.js (App Router) y paquetes
  internos compartidos, en TypeScript, gestionado con pnpm.
- **Motivo:** el usuario quiere la web pública y el panel interno como dos aplicaciones separadas en
  el mismo repositorio (PRE, "b"), y las dos comparten design system, base de datos y reglas de
  negocio.
- **Proyecto nuevo / existente:** nuevo en cuanto a código. Se preserva todo lo que ya hay en el
  repositorio: `docs/`, `.claude/`, `CLAUDE.md`, `README.md` y `.gitignore` (este último ya ignora
  `node_modules/`, `.env*` salvo `.env.example`, `dist/` y `build/`; dev-agent solo añade `.next/`,
  `.vercel/` y `supabase/.temp/`).

---

## 2. Árbol de carpetas

Versión resumida. El árbol completo, con el propósito de cada carpeta y la URL pública de cada ruta,
está en `ARCHITECTURE.md` §2.

```
/
├── apps/
│   ├── web/                    web pública (Vercel 1): indexable, castellano en la raíz, lista para /ca/ /gl/ /eu/
│   │   ├── messages/           textos de interfaz por idioma (es.json)
│   │   ├── public/             solo archivos que necesitan URL fija
│   │   ├── e2e/                recorridos y accesibilidad (Playwright + axe)
│   │   └── src/
│   │       ├── app/
│   │       │   ├── [locale]/   portada, [...path] (catálogo y servicio; 1.2), guides/[slug] (contenido en /guias/; 1.2), product/[slug],
│   │       │   │               boot-finder/ y result/, search/, compare/, my-list/, shared-selection/, 404 y error
│   │       │   ├── go/[offerId]/route.ts     /ir/{oferta}/ (clic de salida)
│   │       │   ├── api/revalidate/           regenerar páginas tras importar o publicar
│   │       │   └── robots.ts, sitemap.xml/, icon.tsx
│   │       ├── components/     atoms/ molecules/ organisms/ templates/ (solo de la web)
│   │       ├── hooks/          hooks de cliente compartidos
│   │       ├── lib/            data/ (lecturas), seo/ (metadatos, JSON-LD, hreflang), analytics/ (cuando exista)
│   │       ├── i18n/           idiomas y URL públicas por idioma
│   │       ├── assets/photos/  fotos de banco + credits.json
│   │       ├── styles/globals.css, env.ts, proxy.ts
│   │       │               (además: components/blocks/ para pintar bloques, components/organisms/cookie-banner/,
│   │       │               lib/analytics/ con GA4 y consentimiento, app/api/preview/ para la vista previa)
│   └── panel/                  panel interno (Vercel 2), en panel.{dominio}: privado, noindex, con sesión, multiusuario
│       ├── messages/, e2e/, vercel.json (tareas programadas de Vercel)
│       └── src/
│           ├── app/            (auth)/login; (app)/: Hoy en la raíz, review/, pages/, products/, product-queries/,
│           │                   keywords/, gift-ideas/, imports/, changes/, settings/ (redirects/, search-synonyms/,
│           │                   navigation/, reserved-slugs/, team/); api/cron/ (import, publish-scheduled,
│           │                   maintenance, daily-summary); api/agent/ (cuando se monte el agente)
│           ├── components/, lib/auth/, lib/data/, styles/, env.ts, proxy.ts
├── packages/
│   ├── brand/                  R-MARCA: brand.ts, brand.css (tokens --brand-*), fonts.ts
│   ├── ui/                     theme.css (@theme Tailwind), base.css, componentes que usan las dos apps
│   ├── core/                   reglas de negocio puras: publicación, cruce, slugs, categoría principal, indexación, tipos,
│   │                           content/ (tipos de página, bloques, candados, comprobaciones), product-query/
│   ├── db/                     clientes de Supabase, consultas compartidas (incluida la ejecución de consultas guardadas), database.types.ts
│   ├── importer/               importador de feeds (un adaptador por red)
│   ├── agent/                  agente de contenido: herramientas e instrucciones (cuando se monte; modo manual)
│   └── config/                 tsconfig y ESLint compartidos
├── supabase/                   config.toml, migrations/, tests/ (pgTAP), seed.sql
├── scripts/                    check-brand.mjs (R-MARCA)
├── .github/workflows/ci.yml
├── docs/                       sin cambios
└── package.json, pnpm-workspace.yaml, .nvmrc, .editorconfig, .gitignore, ARCHITECTURE.md, CLAUDE.md, README.md
```

---

## 3. Convenciones de nombres

| Elemento | Convención | Ejemplo |
| --- | --- | --- |
| Componentes | `PascalCase.tsx`, uno por archivo, igual que el nombre exportado, en inglés | `ProductRow.tsx` → `ProductRow` |
| Carpetas | `kebab-case` en inglés | `boot-finder/`, `shared-selection/` |
| Otros archivos TS (hooks, utilidades, consultas) | `kebab-case.ts` | `use-reduced-motion.ts` exporta `useReducedMotion` |
| Tests | Unitarios junto al archivo (`.test.ts(x)`); recorridos en `apps/*/e2e/*.spec.ts`; base de datos en `supabase/tests/*.test.sql` | `ProductRow.test.tsx`, `gift-flow.spec.ts` |
| Tipos compartidos | Dominio en `packages/core/src/types/`; base de datos generados en `packages/db/src/database.types.ts`; locales en su propio archivo | `PriceStatus` en `packages/core/src/types/offer.ts` |
| Tablas y columnas | `snake_case`, inglés, tablas en plural | `offers.checked_at` |
| Textos visibles | `messages/{idioma}.json` o base de datos; nunca en el código | `"OfferRow": { "goToStore": "Ver en {store}" }` |
| URL públicas | castellano (03 §7.1), declaradas en `i18n/routing.ts` o en la base de datos | carpeta `search/` → `/buscar/` |
| Paquetes internos | `@repo/…` (sin la marca, por R-MARCA) | `@repo/ui/button` |
| Tokens CSS | En inglés (P1 = A), con los espacios de nombres de Tailwind v4 (`--color-`, `--radius-`…) para que generen clases; equivalencias castellano ↔ inglés en `06-design-system.md` (las añade design-system-agent) | `--color-surface-dark` (antes `--color-superficie-oscura`) → `bg-surface-dark` |
| Tipos de bloque, eventos de analítica, cookies propias | `snake_case` en inglés, sin la marca | bloque `product_carousel`, evento `outbound_click`, cookie `consent` |

La tabla completa de nombres de componentes (diseño en castellano → código en inglés) está en
`ARCHITECTURE.md` §3.1: 21 átomos, 16 moléculas, 22 organismos, 4 previstos y 6 plantillas.

---

## 4. Decisiones y alternativas descartadas

| # | Se eligió | Alternativa descartada | Motivo |
| --- | --- | --- | --- |
| 1 | pnpm con workspaces | npm, Yarn, Bun | Estricto con dependencias no declaradas, rápido, Vercel lo detecta solo |
| 2 | Sin Turborepo de momento | Turborepo desde el inicio | Dos apps y cinco paquetes no lo necesitan; Vercel ya omite despliegues sin cambios. Reconsiderar si la CI pasa de 10 minutos |
| 3 | Paquetes internos sin compilar (TypeScript directo + `transpilePackages`) | Compilar cada paquete a `dist/` | No se publican; compilar añade configuración sin beneficio |
| 4 | Cinco paquetes: `brand`, `ui`, `core`, `db`, `importer` (+ `config`) | Un único paquete `shared` | Separan cosas con reglas distintas: `ui` no puede tocar la base de datos; `core` no depende de nada; `importer` no debe llegar a la web pública |
| 5 | `brand` separado de `ui` | Marca dentro de los tokens de `ui` | R-MARCA exige un único sitio para nombre, dominio, logo y colores de marca; lo leen también metadatos, JSON-LD, correos y textos legales, no solo los estilos |
| 6 | Componentes en la app que los usa; a `@repo/ui` solo si los usan las dos | Todo el design system en `@repo/ui` | No mover a compartido lo que solo usa la web. Arrancan en `ui` los que el design system (06 §5.13) dice que usa el panel: controles de formulario, botones, iconos, foco, Drawer y Modal |
| 7 | Carpetas por nivel atómico (`atoms/`, `molecules/`, `organisms/`, `templates/`) | Por funcionalidad (`features/gifts/`…) | Diseño atómico pedido por el usuario; el inventario ya está clasificado así y casi todo se comparte entre plantillas. Reconsiderar si una funcionalidad acumula muchas piezas propias |
| 8 | Sin archivos barril; entradas declaradas en `exports` de cada paquete | `index.ts` que reexporta todo | Evita arrastrar JavaScript de cliente a páginas de servidor y las importaciones circulares |
| 9 | Tailwind CSS v4 limitado a tokens, **con presupuesto: ≤ 12 KB comprimido y ≤ 50 KB sin comprimir por página en la web** (panel ≤ 25 KB comprimido) | CSS Modules | Decisión del usuario, condicionada al peso. Referencia medida: el CSS del boceto de las 6 pantallas pesa 86 KB sin comprimir y 18 KB con gzip. **wpo-agent [architecture] lo verifica en el paso 10**; si no cumple, CSS Modules con los mismos tokens. **(1.4)** Verificado: la web completa quedaría en 8,4-10,5 KB gzip. Decisión del usuario (paso 10, pregunta 3 = A): **manda el límite comprimido (12 KB)**; los 50 KB sin comprimir son solo un aviso para revisar clases sobrantes. Tailwind se queda; lo comprueba `scripts/check-budgets.mjs` en la CI |
| 10 | Carpetas de rutas en inglés y URL en castellano declaradas en un solo archivo (`i18n/routing.ts`) | Carpetas con el nombre en castellano (`buscar/`) | Cumple "nombres de código en inglés" y permite traducir la URL por idioma sin mover carpetas |
| 11 | next-intl, castellano sin prefijo y `[locale]` en todas las páginas | Solución propia; añadir `[locale]` más adelante | Abrir catalán, gallego o euskera no mueve ninguna carpeta (decisión de idiomas de CLAUDE.md) |
| 12 | Un resolutor `[...path]` para todo el contenido editorial, con slugs por idioma en la base de datos | Una carpeta por hub (`botas-de-futbol/`…) | Los slugs son datos que se traducen; añadir un tipo de producto no debe exigir programar (R-MODELO) **(1.2)** Sustituida: tres resolutores (catálogo, contenido en `/guias/`, fichas); ver §11. |
| 13 | Ficha en ruta propia (`product/[slug]` → `/producto/{slug}/`) | Ficha dentro del resolutor editorial | Prefijo fijo traducible (`/ca/producte/`), datos y regeneración distintos al resto |
| 14 | Vistas compartidas: `/mi-lista/`, `/seleccion/?ids=`, `/encuentra-tu-bota/resultado/?…`, `/comparar/?ids=`, todas `noindex, follow` con imagen generada sin precios; `/mi-cuenta/` en fase 2 sin carpeta | Guardar la selección en la base de datos con un código corto | Fase 1 es sin cuenta (02 §9.1) y QA-18 pide los datos en la URL; no añade tablas ni datos personales |
| 15 | Precio válido como una función/vista SQL, umbrales en tabla de ajustes | Función TypeScript en `core` | Listas, filtros, orden, "desde" y JSON-LD son consultas: con la regla en TypeScript habría dos copias (QA-08 pide una sola) |
| 16 | Supabase CLI y migraciones SQL; tipos generados | ORM (Prisma, Drizzle) | Precio válido y permisos por fila son SQL igualmente; Supabase genera los tipos |
| 17 | La web solo con clave pública y permisos por fila; clave de servicio solo en panel e importador | Una sola app con todo | Menos superficie de ataque en la parte pública; lo revisa security-agent en el paso 13 |
| 18 | Pruebas unitarias junto al archivo; recorridos en `e2e/`; base de datos en `supabase/tests/` | Carpeta `__tests__/` | La prueba se mueve con su archivo y no se olvida |
| 19 | Nombres de sitemaps hijos en inglés (`sitemap-pages.xml`…) | Los de 03 §7.8 (`sitemap-paginas.xml`…) | El nombre del sitemap no afecta al SEO; mantiene la regla de nombres en inglés. El índice sigue en `/sitemap.xml` |
| 20 | Fotos de banco en `apps/web/src/assets/photos/` con `credits.json` | Subirlas a Supabase Storage | Son pocas y fijas; importadas con `next/image` dan tamaño y optimización sin configurar nada |
| 21 | Tipos de página, bloques, secciones con candado y comprobaciones en `packages/core/src/content/` (código) | Tabla en la base de datos | Un bloque nuevo exige siempre un componente que lo pinte; en código se versiona con él y lo comparten panel, web y agente |
| 22 | Adaptadores de bloque en `apps/web/src/components/blocks/`, sin estilos propios | Dentro de `templates/` u `organisms/` | No son piezas visuales nuevas, solo traducen datos a organismos existentes; si un adaptador necesita estilo, falta una variante del organismo |
| 23 | Vista previa servida por la web en modo borrador con token de un solo uso (`preview_tokens`) | Vista previa pintada por el panel; web con clave de servicio | No duplica componentes y la web sigue sin clave de servicio |
| 24 | Hoy en la raíz del panel; URL del panel = carpeta en inglés, sin traducir | Carpeta `today/` (09b §10.2); URL del panel en castellano | Privado, no indexado y solo en castellano: traducir sus URL no aporta; `/` no necesita redirección |
| 25 | Vercel Cron en el panel: una ruta por tarea (importar, publicar programadas, mantenimiento, resumen diario), un feed por ejecución cada 15 min | Un único cron para todo | Una tarea lenta no retrasa a las demás; cada una con su duración máxima (hasta 800 s en Pro) y su registro |
| 26 | GA4 cargado por nuestro código, modo de consentimiento (`advanced` / `basic`) en una variable de entorno | Google Tag Manager | Menos peso y ninguna etiqueta añadida fuera del repositorio sin revisar; si la revisión legal no admite el modo avanzado, se cambia la variable sin tocar código |
| 27 | Agente sin herramienta de aprobar ni publicar; cada sesión manual es una ejecución (`agent_runs`) que se deshace por lote | Permisos del agente comprobados solo con reglas | Lo que no existe no se puede saltar; cumple la regla de aprobación humana de CLAUDE.md |

---

## 5. ARCHITECTURE.md (contenido completo)

Guardado en la raíz: **`ARCHITECTURE.md`**. No se copia aquí entero para que no haya dos versiones
que se desincronicen. Contiene: tipo de proyecto y motivo (§1), árbol completo comentado (§2),
convenciones con ejemplo y tabla de nombres de componentes (§3), dónde va cada cosa: dependencias,
componentes, datos, panel y bloques, tareas programadas, analítica, agente y otros artefactos (§4),
decisiones y alternativas descartadas (§5) y las comprobaciones que dev-agent hace al montar el
esqueleto (§6).

---

## 6. Esquema de datos (R-MODELO, QA-04, QA-05, QA-08; 09b §10)

`docs/PENDIENTES.md` §9 encargaba a este paso el esquema genérico. Esto es el **esquema lógico**
(tablas, columnas clave y relaciones); los tipos exactos, índices y permisos por fila los escribe
dev-agent como migraciones en `supabase/migrations/`, con los índices de `10-wpo-architecture.md`
§2.3 (revisados por wpo-agent en el paso 10). Nombres en inglés (decisión del usuario).

Versión 1.1: incorpora los cambios de `09b-panel-ux.md` §10.1 (validados con las respuestas del
usuario). Lo nuevo o cambiado respecto a la 1.0 va marcado con **(1.1)**.

### 6.1 Catálogo

| Tabla | Columnas clave | Regla que cumple |
| --- | --- | --- |
| `product_types` | `id`, `parent_id`, `key` (`footwear.boots`), `size_kind` (`not_needed` / `by_age` / `must_know`), `comparable`, `icon` | Tipo como dato, con jerarquía (R-MODELO 1). Añadir un tipo = insertar filas |
| `product_type_translations` | `type_id`, `locale`, `name_singular`, `name_plural` | Textos fuera del código, por idioma |
| `attribute_definitions` | `id`, `type_id`, `key`, `value_kind` (`enum` / `number` / `boolean` / `text`), `unit`, `filterable`, `comparable`, `in_row`, `requires_source`, `filter_presentation`, `sort_order` | Contrato de datos del design system (06 §5.0); los hereda el tipo hijo. **(1.3)** También decide los **filtros por tipo** en los listados que mezclan tipos (`/nike/`, `/ofertas/`, `/mas-vendidos/`, búsqueda): primero el filtro "Categoría" (tipos de `product_types`); al elegir uno aparecen los atributos `filterable` de ese tipo y de sus padres (balones: talla, color, uso). Comunes siempre: precio, marca (salvo en la sección de una marca), modelo (`noindex`), disponibilidad |
| `attribute_options` (+ `_translations`) | `attribute_id`, `value`, `abbreviation`; por idioma: `label`, `help` | "Césped artificial (AG)" |
| `brands` | `id`, `name`, `slug`, **(1.2)** `same_as[]` (opcional: web oficial o Wikidata, con fuente), **(1.3)** `has_section` (boolean) | Marca de producto (no la nuestra). `same_as` alimenta `Brand.sameAs` del JSON-LD (03 §7.6). **(1.3)** Con `has_section`, la marca tiene sección propia en la raíz (`/{slug}/`, página de tipo `brand`) y su slug queda reservado en la raíz; una comprobación impide que coincida con un hub, una ruta fija o un slug reservado (03 §7.1) |
| **(1.3)** `product_models` | `id`, `brand_id`, `type_id`, `name` ("Predator", "Mercurial"), `slug` | Modelo comercial como dato controlado (no texto libre), para que el filtro "Modelo" y la consulta de la guía de modelo agrupen bien las versiones. Un modelo **no** es categoría ni tiene URL de catálogo (usuario, 06-12-2026): su búsqueda la cubre una guía con consulta (03 §3.2) |
| **(1.2)** `people` | `id`, `name`, `slug`, `same_as[]` (Wikipedia o Wikidata) | Jugadores y jugadoras de las páginas de jugador: `about` → `Person` del JSON-LD (03 §7.6). Sin fotos (no hay derechos). Qué bota lleva va en el texto con fuente fechada, no aquí |
| `products` | `id`, `type_id`, `brand_id`, `model` **(1.3)** → `model_id` (→ `product_models`, nullable si el feed no permite identificarlo), `version`, `status` (`draft` / `basic` / `published` / `retired`), `primary_category_id`, `size_kind` (si sobreescribe al tipo), `editorial_score` (nullable), `retired_at`, `successor_id`. **(1.1)** Sin `indexable`: se calcula en `page_indexability` (6.3) | Producto = modelo y versión (R-MODELO 2). Valoración solo editorial propia (R-MODELO 6). Retirada a 90 días con 301 al sucesor (02 E9). El texto propio de la ficha es una página de tipo `product` con revisiones (09b §5.3) |
| `product_attribute_values` | `product_id`, `attribute_id`, `value`, `source`, `confidence` | Sin fuente, el campo no existe para la interfaz si `requires_source` |
| `variants` | `id`, `product_id`, `size`, `color`, `gtin`, `asin`, `mpn`, **(1.1)** `sku` (nullable, referencia propia) | GTIN por talla y color (QA-04). `sku`: preparado para una tienda propia futura (09b §7) |
| `categories` | `id`, `parent_id`, `type_id` (nullable), `kind` (`hub` / `subcategory`), **(1.3)** `query_id` (nullable → `product_queries`) | Árbol estable; la categoría principal da miga y canonical (D3). Una marca (`/botas-de-futbol/nike/`) es una subcategoría. **(1.3)** Una subcategoría definida por datos (marca, ofertas `/botas-de-futbol/ofertas/`, superficie) se rellena sola con su consulta guardada; sin `query_id`, por `product_categories`. Las secciones transversales (`/nike/`, `/ofertas/`, `/mas-vendidos/`) **no** son categorías: son páginas (`pages.kind`) con su propia consulta |
| `product_categories` | `product_id`, `category_id` | Categorías secundarias |
| **(1.1)** `product_queries` | `id`, `name`, `type_id`, `filters` (JSON validado por `@repo/core/product-query`), `include_ids[]`, `exclude_ids[]`, `sort`, `max_items`, **(1.4)** `last_count`, `last_counted_at` | Consultas guardadas ("Selecciones", 09b §6.3). Solo cuentan productos con **precio válido** (usa la vista `offer_price_status`, a través de `product_price_summary`); Amazon sin cifra no entra en filtros de precio. **(1.4)** `last_count` es el número de productos guardado: lo leen `page_indexability`, sitemaps y panel (Páginas, Selecciones, Hoy) en vez de ejecutar cada consulta. Se recalcula (a) al guardar la consulta, (b) al acabar cada feed, solo las afectadas (mismo tipo o antepasado de un producto cuyo resumen cambió, y las que no tienen tipo), y (c) en la tarea horaria `price-thresholds`, todas. Solo el editor de la consulta la ejecuta en vivo |
| `collections` | `id`, `kind` (`rule` / `curated`), **(1.1)** `query_id` (sustituye a `rule` JSON; solo en las de reglas), `min_publish` (3), `min_index` (5), `below_threshold_since` | Por reglas y curadas (R-MODELO 4); histéresis de 30 días (QA-16). Una colección es una página cuyo listado principal es una consulta (por reglas) o una lista manual (curada) |
| `collection_items` | `collection_id`, `product_id`, `position`, `reason` | Solo curadas: "Nuestra selección", ideas seguras de regalo, "Si no sabes cuál elegir" |
| `gift_ideas` | `id`, `product_id` o `category_id`, `age_band`, `price_band`, `approved_by`, `approved_at` | Ruleta solo con más de 6 por edad y tramo (CLAUDE.md) |

### 6.2 Ofertas e importación

| Tabla | Columnas clave | Regla que cumple |
| --- | --- | --- |
| `stores` | `id`, `name`, `network`, `max_price_age_hours` (nullable), **(1.1)** `kind` (`affiliate` / `own`) | Umbral por tienda si un programa exige menos de 7 días (QA-25). `kind`: la salida a tienda, el precio válido y los datos estructurados leen el tipo de tienda; ninguna regla da por hecho que toda oferta es de afiliado (09b §7) |
| `feeds` | `id`, `store_id`, `network`, `url`, `etag`, `last_modified`, `last_imported_at`, `active` | "Descargar solo los que han cambiado". La tarea programada elige el siguiente feed por `last_imported_at` |
| `offers` | `id`, `product_id`, `variant_id` (nullable si el feed no trae talla), `store_id`, `feed_id`, `store_ref`, `price_cents` (nullable: Amazon sin API), `currency`, `affiliate_url`, `availability`, `checked_at`, `last_seen_at`, **(1.3)** `list_price_cents` (nullable: precio anterior que da la tienda en el feed) | R-MODELO 2; "no disponible" si desaparece del feed |
| **(1.3)** `offer_price_history` | `offer_id`, `price_cents`, `seen_at` (una fila por cambio de precio, no por importación) | Base de las ofertas comprobadas (03, pregunta T1, opciones B y C). Se empieza a guardar desde la primera importación aunque T1 no esté respondida: sin historial, las ofertas tardan 30 días en poder mostrarse |
| **(1.3)** vista `offer_deal_status` | `offer_id`, `is_deal`, `reference_price_cents`, `discount_pct` | **Única** regla de "oferta" (como `offer_price_status` para el precio válido): la usan `/ofertas/`, `/{hub}/ofertas/`, filtros y fichas. Solo ofertas con precio válido; Amazon sin API nunca. La regla exacta depende de la pregunta T1 de 03 |
| **(1.3)** `bestseller_rankings` | `id`, `source` (nombre y URL de la fuente), `type_id`, `product_id`, `position`, `captured_at` | `/mas-vendidos/` y `/guias/botas-de-futbol-mas-vendidas/`. Solo se rellena con una fuente válida (CLAUDE.md); fuente y fecha visibles en la página |
| `settings` | `key`, `value` | Umbrales del precio válido (24 h, 7 días), límite diario de publicación de fichas, umbral de pausa por alertas. **(1.1)** Del agente: límite semanal de páginas nuevas (10 al empezar, 09b P2), límite diario de publicaciones, pausa del agente, número de rechazos seguidos que lo pausa |
| vista `offer_price_status` | `offer_id`, `price_status` (`checked` / `may_have_changed` / `not_counted` / `no_price`) | **Única** regla de precio válido (QA-08): la usan listas, filtros, orden, "desde", asistente, tabla de ofertas, consultas guardadas y JSON-LD. **(1.4)** Listas, filtros, orden, "desde", consultas guardadas y sitemaps la leen a través de `product_price_summary`; la tabla de ofertas de la ficha, en vivo |
| **(1.4)** `product_price_summary` | `product_id` (clave), `from_price_cents` (nullable), `counted_offers`, `worst_status`, `is_deal`, `discount_pct`, `next_status_change_at`, `refreshed_at` | Copia por producto del resultado de las vistas `offer_price_status` y `offer_deal_status`; **no** es otra regla. La rellena solo la función SQL `refresh_product_price_summary(product_ids)`: al acabar cada feed (productos afectados), en la tarea horaria `price-thresholds` (los que tienen `next_status_change_at` ya pasado) y al cambiar en el panel algo que altera el precio válido (todos si cambian los umbrales). Índices: `(from_price_cents)`, `(is_deal, discount_pct DESC)`, `(next_status_change_at)` (10-wpo §2.3) |
| `import_runs` | `id`, `feed_id`, `started_at`, `finished_at`, **(1.1)** `status` (`running` / `done` / `failed` / `paused`), `stats` (JSON), `paused_reason` | Resumen diario y pausa automática. `status = running` impide que la tarea programada arranque otra importación a la vez; **(1.4)** también un índice único parcial `(feed_id) WHERE status = 'running'`. **(1.4)** Continuación: `paused` con `paused_reason = time_limit` = feed a medias que la siguiente ejecución continúa sola; `stats` guarda la fila por la que iba, el `ETag` y el inicio de la **primera** ejecución de la serie (el que cuenta para marcar desaparecidas). Cualquier otro `paused_reason` (alertas) espera a una persona |
| `match_candidates` | `id`, `import_run_id`, `raw` (JSON), `suggested_product_id`, `match_key` (`gtin` / `asin` / `mpn` / `store_ref`), `status` | Cruce en cascada; solo lo dudoso va a revisión (R-MODELO 3) |

### 6.3 Páginas, revisiones, SEO e idiomas

| Tabla | Columnas clave | Regla que cumple |
| --- | --- | --- |
| `pages` | `id`, `kind` (`home` / `hub` / `subcategory` / `collection` / `gift` / `player` / `guide` / `static` / `product`; **(1.3)** `brand`, `deals`, `bestsellers`), `entity_id`, `parent_page_id`, **(1.1)** `retired_at`, **(1.2)** `section` (generada desde `kind`: `catalog` = `hub`, `subcategory`, **(1.3)** `brand`, `deals`, `bestsellers`; `content` = `guide`, `collection`, `gift`, `player`; `product`; `static` = `home`, `static`), `about_person_id` → `people`, `about_brand_id` → `brands`, `about_product_id` → `products`, **(1.3)** `about_model_id` → `product_models` (nullable; como máximo uno) | Identificador común por página (03 §7.5). Los "posts" son `guide` (09b P5); no hay tipo `post` ni `blog`. Retirar = redirección o 410, nunca borrar (09b D-P14). **(1.2)** `section` decide la ruta (`/{categoria}/…`, `/guias/{slug}/`, `/producto/{slug}/`), el sitemap y el parámetro de analítica. `parent_page_id` es **obligatorio en contenido**: da la miga temática y el bloque automático de enlaces del padre (03 §7.1.2, §7.7); sin ciclos; en catálogo coincide con la categoría padre. `about_*` alimenta `about` del JSON-LD (jugador, marca, producto; en la guía de modelo, `about` → `Brand` de su marca). **(1.3)** `about_model_id` permite a cada ficha enlazar a la guía de su modelo ("Todas las versiones de…") |
| `page_translations` | `page_id`, `locale`, `path`, `canonical`, `date_modified`, **(1.2)** `date_published` (primera publicación; `datePublished` del JSON-LD), **(1.1)** `published_revision_id`, `index_override` (`none` / `force_noindex` / `indexable_by_text`), `override_reason`. **(1.1)** Ya no lleva `title`, `description`, `h1`, `commercial_title`, `body`, `review_status` ni `robots` | Fila por idioma; de aquí salen URL, hreflang y sitemap. `path` único por idioma. **(1.2)** Forma del `path` según `pages.section`: catálogo `{hub}/` o `{hub}/{filtro}/`, **(1.3)** o un segmento en la raíz para `brand` (`{brands.slug}/`), `deals` (`ofertas/`) y `bestsellers` (`mas-vendidos/`); contenido `{prefijo}/{slug}/` con el prefijo del idioma (`guias`, `guies`, `gidak`), slug único en contenido por idioma; fichas `{prefijo}/{slug}/` (`producto`…). Una comprobación en la base de datos impide un `path` que no case con su sección. Los textos viven en las revisiones; la indexación se calcula |
| **(1.1)** `content_revisions` | `id`, `page_translation_id`, `number`, `seo` (JSON: title, description, H1, título comercial, imagen para compartir, **(1.2)** nombre corto para la miga), `blocks` (JSON validado por `@repo/core/content`: tipo, orden, `enabled` en las secciones fijas, propiedades, `query_id`, motivos por producto), `status` (`draft` / `in_review` / `changes_requested` / `approved` / `published` / `superseded` / `discarded`), `author_kind` (`person` / `agent`), `author_id`, `reviewed_by`, `reviewed_at`, `publish_at`, `agent_run_id` | Como máximo una publicada y una en curso por página e idioma (09b §5.1); deshacer = restaurar una anterior. Una sección fija apagada se guarda con `enabled: false`; las que llevan candado no se pueden apagar (2.ª ronda, P3 = A: H1, aviso de afiliación, listado principal en hubs, subcategorías, colecciones y regalos, firma con fecha en guías y colecciones) |
| **(1.1)** `preview_tokens` | `token_hash`, `revision_id`, `created_by`, `expires_at`, `used_at` | Vista previa de una revisión sin publicar servida por la web sin clave de servicio (ARCHITECTURE.md §4.4) |
| **(1.1)** vista `page_indexability` | `page_id`, `locale`, `indexable`, `reason` | Indexación calculada con motivo (03 §7.3, 09b §5.2). Sustituye a `products.indexable` y al `robots` editable. Tiene en cuenta `index_override`. **(1.4)** El número de productos sale de `product_queries.last_count` (o del recuento directo en curadas y categorías sin consulta), nunca ejecutando la consulta |
| **(1.1)** `seo_keywords` | `id`, `locale`, `phrase`, `volume_range`, `source`, `source_date`, `intent`, `page_id`, `role` (`primary` / `secondary`), `status` (`proposed` / `assigned` / `waiting_products` / `discarded`), `reason`. Único (`locale`, `phrase`) | Registro de frases clave (03 §6). Una sola principal por frase e idioma: bloquea principales duplicadas. Regla del usuario (09b P2): el agente solo propone páginas con `volume_range` y `source` rellenos y sin choque con otra página |
| **(1.1)** `page_links` | `from_page_id`, `to_page_id`, `locale`, `anchor`, `kind` (`text` / `auto_block` / `nav`) | Se rellena al publicar. Huérfanas (< 3 enlaces entrantes), enlaces a páginas no indexables o retiradas, enlazado al publicar (09b §6.4) |
| `reserved_slugs` | `locale`, `scope` (hub o raíz), `slug` | 03 §7.1 + rutas fijas de la app (`buscar`, `comparar`, `producto`, `ir`, `encuentra-tu-bota`, `mi-lista`, `seleccion`, `mi-cuenta`) + **(1.1)** los de una tienda propia futura (`carrito`, `pedido`) + **(1.2)** `guias` (y su forma por idioma) en la raíz; bajo los hubs ya no se reservan `jugadores`, `mejores` ni `por-menos-de-*` (son contenido) + **(1.3)** en la raíz `ofertas`, `mas-vendidos`, `marcas` y los slugs de las marcas con sección; bajo los hubs, `ofertas`; ya no `mas-vendidas`, `baratas` ni los de modelo |
| `redirects` | `from_path`, `to_path`, `status_code` (301 / 308 / 410), `created_by`, **(1.1)** `source` (`manual` / `slug_change` / `retirement`) | Tabla editable en el panel (03 §7.9). Redirección automática al cambiar un slug o retirar una página. **(1.4)** La web la consulta solo cuando un resolutor no encuentra su página, antes del 404 (consulta cacheada con la etiqueta `redirects`); nunca en `proxy.ts` |
| `search_synonyms` | `locale`, `term`, `synonyms[]` | "bambas", "pelota", "canilleras"… (02 §3.5). Se edita en Ajustes |
| `navigation_items` | `locale`, `menu`, `label`, `page_id`, `position` | Menú y accesos como datos (QA-05). Se edita en Ajustes |

### 6.4 Equipo, revisión, agente y auditoría

| Tabla | Columnas clave | Regla que cumple |
| --- | --- | --- |
| `team_members` | `user_id` (Supabase Auth), `role` **(1.1)** (`admin` / `editor`), `active` | Panel multiusuario, cada persona con su cuenta (09b §3, P6 = A). No se puede desactivar ni degradar al último `admin` |
| `review_queue` | `id`, **(1.1)** `kind` cerrado (`page_revision` / `match_candidate` / `price_report` / `gift_idea` / `agent_proposal` / `import_alert`), `entity`, `entity_id`, `reason`, `status`, `assigned_to`, **(1.1)** `priority`, `due_at`, `created_by_kind` (`person` / `agent` / `importer` / `web`) | Una sola cola (pantalla Revisar, 09b D-P3). `due_at` para las fechas estacionales |
| **(1.1)** `review_comments` | `queue_item_id`, `author_id`, `text`, `created_at` | "Pedir cambios" con comentario obligatorio |
| **(1.1)** `agent_runs` | `id`, `kind` (`keywords` / `draft` / `refresh`), `trigger` (`manual` / `scheduled`; hoy solo `manual`, 09b P3 = B), `launched_by` (persona que abrió la sesión), `started_at`, `finished_at`, `stats` (JSON), `status`, `paused_reason` | Límites, pausa y deshacer por lote. `trigger` deja preparado el paso a tarea programada sin cambiar la tabla |
| `change_log` | `id`, `entity`, `entity_id`, `before` (JSON), `after` (JSON), `actor`, `created_at`, `undone_at`, **(1.1)** `actor_kind` (`person` / `agent` / `importer`), `batch_id` (una publicación, una importación o una ejecución del agente), `undo_of` | Registro de cada cambio con deshacer (CLAUDE.md), también por lote y deshacer de un deshacer |
| **(1.1)** `edit_locks` | `entity`, `entity_id`, `held_by`, `since`, `expires_at` | Aviso de edición simultánea (09b D-P10); los caducados los limpia la tarea de mantenimiento |
| `outbound_clicks` | `offer_id`, `page_path`, `created_at` | Clic de salida por `/ir/`, sin datos personales ni cookies. **(1.4)** Se escribe después de responder con la redirección (`after()`), para que el clic no espere. **(1.1)** El mismo clic se envía a GA4 como evento `outbound_click` para cruzarlo con el origen de la visita (ARCHITECTURE.md §4.6) |
| `page_feedback` | `page_path`, `helpful` (sí/no), `created_at` | "¿Te ha ayudado esta página?" (02 §9.1) |
| `price_reports` | `offer_id`, `created_at` | "¿El precio no coincide?" → cola de revisión (02 E8) |
| newsletter | según el proveedor que se elija (pendiente) | Doble confirmación (02 §9.1) |

Sin tabla, a propósito: el consentimiento de cookies (se guarda en la cookie `consent` del propio
navegador y **(1.4)** solo lo lee el navegador: ningún componente de servidor de la web pública la lee, para no dejar las páginas sin caché; si la revisión legal pide guardar prueba del consentimiento en el servidor, se añade
entonces) y la analítica (vive en GA4).

Sin cambios respecto a la 1.0 en el resto del catálogo, las ofertas y la importación salvo lo marcado.

---

## 7. Validación del paso

| Criterio | Resultado |
| --- | --- |
| Alguien nuevo ubica cualquier archivo nuevo leyendo solo `ARCHITECTURE.md` | Sí para web, panel (pantallas de 09b), paquetes, bloques, tareas programadas, analítica, base de datos y pruebas. El acceso del agente al panel (2.ª ronda, P2 = A) no se crea con el esqueleto. **(1.4)** También dónde va lo de rendimiento (`ARCHITECTURE.md` §4.9) |
| La estructura encaja con el tipo real (monorepo de dos apps) y no con una plantilla | Sí: dos apps, paquetes con reglas de dependencia, carpetas de rutas pensadas para URL traducibles y contenido desde base de datos |
| Cada decisión tiene motivo | Sí (§4 y `ARCHITECTURE.md` §5) |
| Ninguna carpeta "por si acaso" | Sí: `mi-cuenta` no se crea (fase 2); `packages/agent/` y `api/agent/` esperan a que se monte el agente; no hay carpeta de blog ni de tienda |
| No anticipa escala | Sí: sin Turborepo, sin compilar paquetes, componentes en la app salvo los compartidos |
| Respeta CLAUDE.md | Sí: claves en variables de entorno, marca en un único sitio, textos fuera del código, idiomas sin reestructurar, sin WordPress |

Lo que no se ha podido comprobar en este paso (lo hace dev-agent al montar el esqueleto,
`ARCHITECTURE.md` §6): versión de Node y de Next.js, `next/font` desde un paquete, `@source` de
Tailwind v4 sobre `packages/ui` y la regla de lint de solo tokens con Tailwind v4.

---

## 8. Aplazado (apuntado en `docs/PENDIENTES.md` §14)

- wpo-agent [architecture], paso 10: verificar el presupuesto de CSS de Tailwind (si no cumple, CSS
  Modules) y revisar índices y consultas del esquema de §6.
- wpo-agent, paso 10: cada cuánto se regeneran las páginas para que el aviso "puede haber cambiado"
  (24 h) no se quede atrás en una página en caché.
- design-system-agent: tabla de equivalencias castellano ↔ inglés de los tokens (respuesta A a la
  pregunta 1), usando los espacios de nombres de Tailwind v4, y nombre de código de cada componente.
- Equipo: elegir proveedor de correo para la newsletter (doble confirmación, baja en un clic).
- Equipo: contratar Vercel Pro antes de publicar (comprobado: el plan gratuito no admite uso
  comercial; las tareas programadas cada 15 min y los 800 s por ejecución también lo exigen).
- Revisión legal: modo de consentimiento avanzado de GA4 en España; si no se admite,
  `NEXT_PUBLIC_CONSENT_MODE=basic`. Y si hace falta guardar prueba del consentimiento en el servidor.
- security-agent, paso 13: rutas de tareas programadas, tokens de vista previa, cookie del panel
  limitada a su subdominio, política de seguridad de contenidos con los dominios de Google Analytics.
- wpo-agent, paso 10: peso y momento de carga de GA4 y del banner de cookies dentro del presupuesto.
- dev-agent: medir cuánto tarda en importarse el feed más grande; si pasa de 800 s, partirlo entre
  ejecuciones.
- Proveedor de correo: además de la newsletter, envía el resumen diario del panel.
- testing-agent, paso 12: la comprobación de marca (`scripts/check-brand.mjs`) busca "Cortita",
  "cortitayalpie" y "ALPIE" en todo salvo `packages/brand/` y `docs/`.

---

## 9. Preguntas para el usuario

**Pregunta 1. ¿Los nombres de los tokens de diseño también en inglés?**
Contexto: dijiste que los nombres de archivos, componentes y variables van en inglés. Los tokens
del design system (colores, tamaños, bordes: las "variables" de los estilos) están escritos en
castellano en el documento de diseño (`--color-texto`, `--color-superficie-oscura`, `--velo-foto`,
`--radio-boton`), y ese documento pide que se llamen igual en diseño y en código.
- **A) [recomendada]** En inglés también (`--color-text`, `--color-surface-dark`, `--photo-scrim`,
  `--radius-button`), con una tabla de equivalencias que design-system-agent añade al documento de
  diseño. Todo el código queda en un solo idioma.
- B) Los tokens se quedan en castellano como excepción, idénticos al documento de diseño; el resto
  del código, en inglés.
- C) Los tokens en inglés sin tabla de equivalencias (se actualiza el documento de diseño entero).

**Pregunta 2. ¿Dónde se ejecuta el importador de feeds cada día?**
Contexto: el importador descarga los feeds de las redes de afiliación (CSV/XML, pueden pesar mucho),
cruza productos y actualiza precios al menos una vez al día. CLAUDE.md deja abierto "cron de Vercel o
de Supabase". El código del importador va en un paquete propio y no cambia según la opción; solo
cambia quién lo lanza. Las funciones de Vercel tienen un tiempo máximo por ejecución que depende del
plan (hay que comprobarlo).
- **A) [recomendada]** Tarea programada de Vercel que llama al panel (no a la web pública, que así
  nunca tiene la clave de servicio), un feed por ejecución para no pasarse del tiempo máximo. Todo
  queda en Vercel y en TypeScript.
- B) Tarea programada de GitHub Actions que ejecuta el importador con Node: sin límite práctico de
  tiempo, pero las claves también tienen que estar en GitHub y es otro sitio que vigilar.
- C) Supabase (pg_cron + Edge Functions): corre junto a la base de datos, pero en otro entorno
  (Deno) que no comparte bien el código con el resto; habría que duplicar reglas.

**Pregunta 3. ¿En qué dirección vive el panel interno?**
Contexto: el panel es una aplicación aparte (decidido en el PRE), con su propio inicio de sesión, y
nunca se indexa. El dominio cortitayalpie.com aún no está comprado.
- **A) [recomendada]** En un subdominio, `panel.{dominio}`, cuando se compre el dominio; mientras
  tanto, en la dirección que da Vercel, con inicio de sesión obligatorio y `noindex`.
- B) Siempre en la dirección de Vercel (`….vercel.app`), sin usar el dominio de la marca.
- C) En un dominio aparte, sin relación con la marca.

**Pregunta 4. ¿Con qué se mide la web y cómo se piden las cookies?**
Contexto: la métrica principal de los tres primeros meses es "clics desde Google que acaban en una
tienda" (paso 5). Los clics a tienda se cuentan en nuestro servidor al pasar por `/ir/`, sin cookies.
Lo que falta es saber qué visitas llegaron desde Google para cruzarlo. QA pidió a este paso elegir
herramienta de analítica y gestor de consentimiento. Las capacidades y precios de cada herramienta
hay que comprobarlos en su web antes de contratar.
- **A) [recomendada]** Plausible (de pago, sin cookies, alojado en la UE): mide de dónde llega cada
  visita y los clics de salida como objetivo. Sin cookies de analítica, el banner solo haría falta si
  se añade alguna otra cookie no necesaria (a confirmar en la revisión legal).
- B) Vercel Web Analytics (sin cookies, incluido en Vercel con límites según el plan) más nuestro
  registro de clics de `/ir/`; la atribución "desde Google" sería menos directa.
- C) Google Analytics 4 con banner de consentimiento: gratuito y muy completo, pero solo mide a quien
  acepta cookies y obliga a un gestor de consentimiento.

**Pregunta 5. ¿Cuándo se hace la especificación del panel interno?**
Contexto: en el paso 5 decidiste que ux-agent hiciera una especificación corta del panel (pantallas,
roles, permisos, estados de revisión) antes de este paso. No se ha hecho. Sin ella, este paso deja
fijada la estructura del panel solo por carpetas, y el esquema de datos lleva roles y estados
genéricos. Lo que piden ya los documentos: cola de revisión, aprobación de textos, fichas a
indexables, campos SEO, redirecciones, sinónimos, ideas de regalo, registro de cambios con deshacer
y varias personas con su acceso.
- **A) [recomendada]** Ahora, antes del paso 10: es corta, y roles y estados afectan al esquema de
  datos que dev-agent escribirá en las migraciones.
- B) Más tarde, antes de que dev-agent empiece el panel; la web se programa primero.
- C) Que la haga architecture-agent ahora, dentro de este paso.

---

## Validación del usuario

Respuestas del usuario (06-12-2026):

| Pregunta | Respuesta literal | Decisión |
| --- | --- | --- |
| 1. Tokens en inglés | "a" | A: tokens en inglés con tabla de equivalencias castellano ↔ inglés en el documento de diseño (la añade design-system-agent). |
| 2. Importador diario | "de vercel y el plan gratuito no tengo ni idea de sus limitaciones si tu lo sabes adelante si no la b" | A: tarea programada de Vercel que llama al panel. Datos comprobados el 06-12-2026 en vercel.com: el plan gratuito (Hobby) solo se permite para uso personal o no comercial (Términos de servicio), así que esta web necesita el plan Pro de todos modos; en Hobby además las tareas programadas van como mucho una vez al día y cada ejecución dura como máximo 300 s; en Pro, hasta 800 s y cada minuto. Precio del plan Pro: comprobarlo en vercel.com antes de contratar (PENDIENTES §14). |
| 3. Dirección del panel | "a" | A: `panel.{dominio}` cuando se compre el dominio; mientras, la dirección de Vercel con inicio de sesión y `noindex`. |
| 4. Analítica | "c me da igual si son visitas anonimas que eso si permite sin cockies" | C: Google Analytics 4 con banner de consentimiento y modo de consentimiento avanzado. Matiz comprobado en la ayuda de Google: sin aceptar cookies, GA4 envía avisos sin cookies (con agente de usuario, resolución e IP) y Google *estima* esas visitas; no se ven una a una. Que esos avisos puedan enviarse sin consentimiento en España (AEPD) no está confirmado: decidirlo en la revisión legal (PENDIENTES §14). |
| 5. Especificación del panel | "a piensa, recomienda y decido. piensa que ha de ser escalable a tienda online…" (texto completo en 02-ux.md, anexo del panel) | A: ux-agent la hace ahora, antes del paso 10, incluyendo landings editables con bloques y consultas de productos, escalabilidad a tienda online y automatización de palabras clave, posts y landings. Propuesta con opciones; decide el usuario. |

---

## 10. Cambios de la versión 1.1 (integración de respuestas y del panel)

Qué se ha aplicado, y dónde, con las respuestas de arriba y las de `09b-panel-ux.md`:

| Origen | Qué cambia | Dónde |
| --- | --- | --- |
| Paso 9, P1 = A | Tokens en inglés con los espacios de nombres de Tailwind v4; tabla de equivalencias a cargo de design-system-agent | `ARCHITECTURE.md` §3; §3 de este informe |
| Paso 9, P2 = A | Vercel Cron en el panel: cuatro rutas (`import`, `publish-scheduled`, `maintenance`, `daily-summary`), un feed por ejecución cada 15 min, `CRON_SECRET`, plan Pro | `ARCHITECTURE.md` §2, §4.5, §5.5, §6; `import_runs.status` en §6.2 |
| Paso 9, P3 = A | Panel en `panel.{dominio}`; mientras, la dirección de Vercel; noindex por cabecera y `robots.ts`; cookie de sesión solo del subdominio | `ARCHITECTURE.md` §2, §4.4 |
| Paso 9, P4 = C | GA4 con banner y modo de consentimiento avanzado, conmutable a básico por variable de entorno tras la revisión legal; clics de `/ir/` en servidor y como evento | `ARCHITECTURE.md` §2, §4.6, §5.6; §6.4 |
| Paso 9, P5 = A y 09b validado | Pantallas del panel, roles `admin` / `editor`, revisiones, consultas guardadas, indexación calculada, registro de frases clave, enlaces, cola única, bloqueos de edición, preparación para tienda propia | `ARCHITECTURE.md` §2, §4.3, §4.4; §6 completo |
| 09b P1 = A, P2 = B, P3 = B | Agente sin herramienta de publicar; límite de 10 páginas nuevas por semana en ajustes; solo sesiones manuales (`agent_runs.trigger = manual`); `packages/agent/` cuando se monte | `ARCHITECTURE.md` §4.7; §6.2 y §6.4 |
| 09b P4 = A con secciones fijas activables | `enabled` en las secciones fijas del JSON de bloques; candados definidos en `@repo/core/content` | `ARCHITECTURE.md` §4.4; §6.3. Cuáles llevan candado: pregunta 3 de abajo |
| 09b P5 = A | Posts = guías (`kind = guide`, `/guias/{tema}/`); sin blog | `ARCHITECTURE.md` §4.3; §6.3 |
| 09b P7 | Nada de silbatos: `/material-de-arbitro/` sigue como en el plan SEO. Una marca es una subcategoría | §6.1 |

Diferencias con lo que proponía `09b-panel-ux.md` §10.2, y por qué:
- Hoy va en la raíz del panel (`/`), no en `today/`: es el inicio y así no hace falta redirigir.
- Se añade `settings/reserved-slugs/`, porque 09b §4 pone los slugs reservados en Ajustes.
- Los bloques se pintan desde `apps/web/src/components/blocks/` (09b lo dejaba a este paso).
- Vista previa con token de un solo uso en la tabla `preview_tokens` (09b decía "enlace secreto"
  sin concretar), para que la web siga sin clave de servicio.

---

## Preguntas (segunda ronda)

**Pregunta 1. ¿Con qué se hace el banner de cookies?**
Contexto: decidiste Google Analytics 4 con banner de consentimiento. Falta elegir **quién pinta el
banner y guarda la decisión de cada visitante**. El design system ya tiene diseñado el banner
(`CookieBanner`: "Aceptar" y "Rechazar" del mismo peso, usable con teclado, una sola capa abajo en
el móvil). La web solo usará cookies de Google Analytics (ni publicidad ni otras herramientas por
ahora). Los precios y condiciones de las herramientas comerciales hay que comprobarlos en su web.
- **A) [recomendada]** Banner propio con nuestro componente: guarda la decisión en una cookie propia
  y avisa a Google con su modo de consentimiento. Sin coste, sin scripts de terceros que pesen o
  rompan la accesibilidad, y con el diseño ya aprobado. El texto de `/cookies/` se mantiene a mano
  (con una sola herramienta, es corto). La revisión legal confirma si basta.
- B) Herramienta comercial de consentimiento (tipo Cookiebot o CookieYes): escanea las cookies,
  genera la política y guarda prueba de cada consentimiento. Cuesta dinero al mes, añade un script
  externo y su banner no sigue nuestro diseño ni lo controlamos en accesibilidad.
- C) Banner propio ahora y pasar a una herramienta comercial si algún día se añaden publicidad u
  otras herramientas con cookies.

**Pregunta 2. ¿Cómo trabaja el agente con el panel en las sesiones lanzadas a mano?**
Contexto: decidiste que, de momento, el agente de contenido funcione solo cuando alguien del equipo
abre una sesión de Claude Code (no como tarea automática), "con las mismas herramientas del panel".
Falta decidir cómo escribe esa sesión en el panel. El agente nunca puede aprobar ni publicar: sus
borradores van a la cola de revisión.
- **A) [recomendada]** El panel ofrece al agente un acceso propio y protegido (una entrada para
  herramientas de IA, tipo servidor MCP) con **solo** las acciones permitidas al agente: crear
  borradores, proponer palabras clave, mantener consultas. Quien abre la sesión se conecta con un
  código personal que se puede revocar. Es el mismo acceso que usará la tarea automática el día que
  llegue, así que no se rehace nada. La clave maestra de la base de datos nunca sale del panel.
- B) Scripts en el repositorio que la sesión ejecuta en el ordenador de quien la lanza, conectados
  directamente a la base de datos. Más rápido de montar, pero la clave maestra tiene que estar en
  ese ordenador y los límites del agente dependen de que nadie use el script de otra forma.
- C) El agente no escribe en el panel: genera archivos (textos y bloques) que una persona sube al
  panel a mano. Lo más seguro, pero cada página exige un paso manual más.

**Pregunta 3. ¿Qué secciones fijas de las plantillas no se pueden apagar?**
Contexto: dijiste que las secciones fijas de cada plantilla se puedan activar o desactivar. Algunas
son las que hacen que la página cumpla las reglas de SEO o legales; si se apagan, la página deja de
cumplirlas (por ejemplo, sin listado de productos una colección nunca llega a 5 productos y no se
indexa; sin aviso de afiliación se incumplen las condiciones de los programas). Las secciones con
candado se verían en el editor con un candado y el motivo.
- **A) [recomendada]** Con candado: el título de página (H1), el aviso de afiliación donde haya
  enlaces a tiendas, el listado principal en hubs, subcategorías, colecciones y regalos, y la firma
  con fecha en guías y colecciones. Se pueden apagar todas las demás (Respuesta corta, preguntas
  frecuentes, enlaces a otras páginas, Nuestra selección…), y el panel avisa si apagarlas hace que
  la página deje de ser indexable.
- B) Con candado solo el título (H1) y el aviso de afiliación. Todo lo demás se puede apagar; las
  páginas que se queden sin listado se publican como no indexables.
- C) Con candado todas las secciones fijas (como lo planteaba ux-agent al principio); solo se
  añaden y quitan los bloques opcionales.


### Respuestas a la segunda ronda (06-12-2026)

Usuario: "a" a las tres → 1 A (banner de cookies propio), 2 A (acceso propio y protegido del agente
en el panel, tipo servidor MCP, con código personal revocable), 3 A (candado en título/H1, aviso de
afiliación donde haya enlaces a tiendas, listado principal en hubs, subcategorías, colecciones y
regalos, y firma con fecha en guías y colecciones; el resto se puede apagar con aviso).

Abierto en la misma respuesta: el usuario pide separar **catálogo** (categorías y productos) de
**contenido** (publicaciones y landings) y pregunta si clasificar el contenido en carpetas es mejor
para SEO. Respuesta (tras ver que una carpeta común permite filtrar el contenido en Search
Console y Analytics por "la URL contiene", y que la carpeta no influye en el posicionamiento):
**catálogo** en `/{categoria}/…` y `/producto/{slug}/`; **todo el contenido** (guías, listas "las X
mejores", landings, regalos, páginas sobre una marca o un producto) en una sola carpeta, sin
subcarpetas: `/guias/{slug}/` ("me gusta más guías", 06-12-2026).

---

## 11. Cambios de la versión 1.2 (06-12-2026): URLs de catálogo y contenido, y datos estructurados

Aplica la decisión del usuario del 06-12-2026 (respuesta de arriba) y su petición de cerrar los datos
estructurados ("y los schemas, que no se olvide"). Detalle SEO en `03-seo-strategy.md` v2 (§7.1,
§7.1.2, §7.6, §7.8 y sección 12). No reabre ninguna otra decisión.

| Qué cambia | Dónde |
| --- | --- |
| Tres resolutores: `[...path]` (catálogo y servicio), `guides/[slug]` (contenido en `/guias/`), `product/[slug]` (fichas); prefijos por idioma en `i18n/routing.ts` | `ARCHITECTURE.md` §2 y §5.3 |
| `pages.section` (generada), `parent_page_id` obligatorio en contenido, `about_person_id` / `about_brand_id` / `about_product_id` | §6.3 |
| Tabla `people`; `brands.same_as[]` | §6.1 |
| `page_translations.date_published`; forma del `path` según la sección | §6.3 |
| Nombre corto para la miga en `content_revisions.seo` | §6.3 |
| Slugs reservados: `guias` en la raíz; fuera `jugadores`, `mejores`, `por-menos-de-*` bajo los hubs | §6.3; `ARCHITECTURE.md` §5.3 |
| JSON-LD en `apps/web/src/lib/seo/json-ld/` y migas en `lib/seo/breadcrumbs.ts` | `ARCHITECTURE.md` §2 y §4.3 |
| Sitemaps por sección (`sitemap-catalog.xml`, `sitemap-content.xml`, `sitemap-products-{n}.xml`) | `ARCHITECTURE.md` §5.3 |
| Parámetro `page_section` en GA4 | `ARCHITECTURE.md` §4.6 |

Sin decidir (preguntas U1-U6 al final de `03-seo-strategy.md`): si la página principal de regalos,
las de "baratas", "ofertas" y "más vendidas", las de línea y balón de competición, las de jugador y
el calendario de adviento son catálogo o contenido. No cambian el esquema: solo el `kind` (y con él
la `section`) de esas páginas.
**Respondidas el 06-12-2026**: lo que sí cambia el esquema está en §12 (versión 1.3).

---

## 12. Cambios de la versión 1.3 (06-12-2026): marcas, ofertas, más vendidos y modelos

Aplica las respuestas del usuario a las preguntas U1-U6 de `03-seo-strategy.md` (v2.1, §3.1.1, §7.1 y
§13). No reabre ninguna otra decisión.

| Qué cambia | Dónde |
| --- | --- |
| Secciones transversales del catálogo en la raíz: `/{marca}/` (`brand`), `/ofertas/` (`deals`), `/mas-vendidos/` (`bestsellers`); las resuelve `[...path]` (un segmento) | §6.3 `pages`; `ARCHITECTURE.md` §2 y §5.3 |
| Combinaciones con URL fija (`/botas-de-futbol/nike/`, `/botas-de-futbol/ofertas/`) como subcategorías definidas por consulta | §6.1 `categories.query_id` |
| Filtros propios de cada tipo al elegir categoría en listados que mezclan tipos | §6.1 `attribute_definitions`; `ARCHITECTURE.md` §4.3 |
| Modelo de producto como tabla (`product_models`, `products.model_id`); filtro "Modelo" no indexable; guía de modelo con `about_model_id` | §6.1, §6.3 |
| Ofertas: `offers.list_price_cents`, `offer_price_history`, vista `offer_deal_status` (regla exacta según la pregunta T1 de 03) | §6.2 |
| Más vendidos: `bestseller_rankings`, solo con fuente válida | §6.2 |
| Marcas con sección: `brands.has_section`; slugs de marca reservados en la raíz | §6.1, §6.3 |
| Slugs reservados: `ofertas`, `mas-vendidos`, `marcas` en la raíz; `ofertas` bajo los hubs | §6.3; `ARCHITECTURE.md` §5.3 |

---

## 13. Cambios de la versión 1.4 (06-12-2026): rendimiento (paso 10)

Aplica `10-wpo-architecture.md` (wpo-agent, modo [architecture]) y las respuestas del usuario a sus tres
preguntas: fotos **solo en WebP**; GA4 **tras la primera interacción y nunca antes de que la página haya
terminado de cargar**; **manda el límite de CSS comprimido (12 KB)**. No reabre ninguna otra decisión.
Integra también, en `ARCHITECTURE.md`, las respuestas ya dadas a la segunda ronda (banner propio,
acceso del agente tipo MCP, secciones con candado), que seguían marcadas como pendientes.

| Qué cambia | Dónde |
| --- | --- |
| `product_queries.last_count` y `last_counted_at`; cuándo se recalculan y quién los lee | §6.1; `ARCHITECTURE.md` §4.3 y §4.9 |
| Tabla `product_price_summary`, rellenada solo desde las vistas de precio válido y oferta (la regla sigue en un sitio) | §6.2; `ARCHITECTURE.md` §4.3 y §4.9 |
| Tarea programada horaria `api/cron/price-thresholds/` (umbrales de 24 h y 7 días, resumen, recuentos, revalidación) | `ARCHITECTURE.md` §2 y §4.5 |
| Etiquetas de caché como lista cerrada (`listing`, `product:{id}`, `page:{id}`, `query:{id}`, `sitemap`, `redirects`) | `ARCHITECTURE.md` §3 y §4.9 |
| Redirecciones buscadas por el resolutor que no encuentra su página, antes del 404 (`lib/data/find-redirect.ts`); `proxy.ts` sin base de datos | §6.3 `redirects`; `ARCHITECTURE.md` §2, §4.3 y §4.9 |
| `/ir/` redirige al momento y guarda el clic con `after()` | §6.4 `outbound_clicks`; `ARCHITECTURE.md` §2 y §4.9 |
| Consentimiento decidido solo en el navegador: banner en el HTML oculto por CSS, script en línea en el `<head>`, botones como isla de cliente; ninguna ruta pública lee cookies ni cabeceras en el servidor | §6.4; `ARCHITECTURE.md` §2, §4.6 y §4.9 |
| Carga de GA4: tras la primera interacción y nunca antes de terminar la carga (en modo básico, además, solo tras "Aceptar") | `ARCHITECTURE.md` §4.6 |
| Importador en flujo, por lotes de 500, con continuación entre ejecuciones (`paused_reason = time_limit`) e índice único de una ejecución a la vez | §6.2 `import_runs`; `ARCHITECTURE.md` §2, §4.5 y §4.9 |
| Región común en la UE para Supabase y las funciones de los dos proyectos de Vercel, fijada en el `vercel.json` de cada app | `ARCHITECTURE.md` §2 y §4.9 |
| Imágenes solo en WebP (`next.config.ts` de la web), caché de 31 días, anchos del diseño | `ARCHITECTURE.md` §2, §4.8 y §4.9 |
| Fuente variable, solo `latin`, un archivo | `ARCHITECTURE.md` §2 y §4.9 |
| Presupuesto de CSS: manda el comprimido (12 KB); 50 KB sin comprimir solo como aviso. Presupuesto de JS por página. `scripts/check-budgets.mjs` en la CI | §4 decisión 9; `ARCHITECTURE.md` §2, §4.9 y §5.2 |
| Comprobaciones nuevas al montar el esqueleto (forma de caché, rutas públicas estáticas, sin detección de idioma, 410 desde una página, región) | `ARCHITECTURE.md` §6 (11-15) |

Preguntas abiertas de la versión 1.4: ninguna.
