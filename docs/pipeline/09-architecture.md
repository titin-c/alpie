# Paso 9 · Arquitectura: estructura del proyecto

Versión 1.0 (06-12-2026). Autor: architecture-agent. Estado: **pendiente de validar por el usuario**.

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
| **Especificación del panel interno (ux-agent)** | **No existe** | El usuario decidió en el paso 5 (Q10) que ux-agent la hiciera antes de este paso; no se hizo. Supuesto: la estructura del panel queda fijada solo a nivel de carpetas, sin pantallas. Pregunta 5 |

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
│   │       │   ├── [locale]/   portada, [...path] (contenido editorial desde la base de datos), product/[slug],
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
│   └── panel/                  panel interno (Vercel 2): privado, con sesión, multiusuario
│       ├── messages/, e2e/, vercel.json (tareas programadas, si pregunta 2 = A)
│       └── src/
│           ├── app/            (auth)/login, (app)/{una carpeta por pantalla de la especificación}, api/cron/
│           ├── components/, lib/auth/, lib/data/, styles/, env.ts, proxy.ts
├── packages/
│   ├── brand/                  R-MARCA: brand.ts, brand.css (tokens --brand-*), fonts.ts
│   ├── ui/                     theme.css (@theme Tailwind), base.css, componentes que usan las dos apps
│   ├── core/                   reglas de negocio puras: publicación, cruce, slugs, categoría principal, indexación, tipos
│   ├── db/                     clientes de Supabase, consultas compartidas, database.types.ts (generado)
│   ├── importer/               importador de feeds (un adaptador por red)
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
| 9 | Tailwind CSS v4 limitado a tokens, **con presupuesto: ≤ 12 KB comprimido y ≤ 50 KB sin comprimir por página en la web** (panel ≤ 25 KB comprimido) | CSS Modules | Decisión del usuario, condicionada al peso. Referencia medida: el CSS del boceto de las 6 pantallas pesa 86 KB sin comprimir y 18 KB con gzip. **wpo-agent [architecture] lo verifica en el paso 10**; si no cumple, CSS Modules con los mismos tokens |
| 10 | Carpetas de rutas en inglés y URL en castellano declaradas en un solo archivo (`i18n/routing.ts`) | Carpetas con el nombre en castellano (`buscar/`) | Cumple "nombres de código en inglés" y permite traducir la URL por idioma sin mover carpetas |
| 11 | next-intl, castellano sin prefijo y `[locale]` en todas las páginas | Solución propia; añadir `[locale]` más adelante | Abrir catalán, gallego o euskera no mueve ninguna carpeta (decisión de idiomas de CLAUDE.md) |
| 12 | Un resolutor `[...path]` para todo el contenido editorial, con slugs por idioma en la base de datos | Una carpeta por hub (`botas-de-futbol/`…) | Los slugs son datos que se traducen; añadir un tipo de producto no debe exigir programar (R-MODELO) |
| 13 | Ficha en ruta propia (`product/[slug]` → `/producto/{slug}/`) | Ficha dentro del resolutor editorial | Prefijo fijo traducible (`/ca/producte/`), datos y regeneración distintos al resto |
| 14 | Vistas compartidas: `/mi-lista/`, `/seleccion/?ids=`, `/encuentra-tu-bota/resultado/?…`, `/comparar/?ids=`, todas `noindex, follow` con imagen generada sin precios; `/mi-cuenta/` en fase 2 sin carpeta | Guardar la selección en la base de datos con un código corto | Fase 1 es sin cuenta (02 §9.1) y QA-18 pide los datos en la URL; no añade tablas ni datos personales |
| 15 | Precio válido como una función/vista SQL, umbrales en tabla de ajustes | Función TypeScript en `core` | Listas, filtros, orden, "desde" y JSON-LD son consultas: con la regla en TypeScript habría dos copias (QA-08 pide una sola) |
| 16 | Supabase CLI y migraciones SQL; tipos generados | ORM (Prisma, Drizzle) | Precio válido y permisos por fila son SQL igualmente; Supabase genera los tipos |
| 17 | La web solo con clave pública y permisos por fila; clave de servicio solo en panel e importador | Una sola app con todo | Menos superficie de ataque en la parte pública; lo revisa security-agent en el paso 13 |
| 18 | Pruebas unitarias junto al archivo; recorridos en `e2e/`; base de datos en `supabase/tests/` | Carpeta `__tests__/` | La prueba se mueve con su archivo y no se olvida |
| 19 | Nombres de sitemaps hijos en inglés (`sitemap-pages.xml`…) | Los de 03 §7.8 (`sitemap-paginas.xml`…) | El nombre del sitemap no afecta al SEO; mantiene la regla de nombres en inglés. El índice sigue en `/sitemap.xml` |
| 20 | Fotos de banco en `apps/web/src/assets/photos/` con `credits.json` | Subirlas a Supabase Storage | Son pocas y fijas; importadas con `next/image` dan tamaño y optimización sin configurar nada |

---

## 5. ARCHITECTURE.md (contenido completo)

Guardado en la raíz: **`ARCHITECTURE.md`**. No se copia aquí entero para que no haya dos versiones
que se desincronicen. Contiene: tipo de proyecto y motivo (§1), árbol completo comentado (§2),
convenciones con ejemplo y tabla de nombres de componentes (§3), dónde va cada cosa: dependencias,
componentes, datos, panel y otros artefactos (§4), decisiones y alternativas descartadas (§5) y las
comprobaciones que dev-agent hace al montar el esqueleto (§6).

---

## 6. Esquema de datos (R-MODELO, QA-04, QA-05, QA-08)

`docs/PENDIENTES.md` §9 encargaba a este paso el esquema genérico. Esto es el **esquema lógico**
(tablas, columnas clave y relaciones); los tipos exactos, índices y permisos por fila los escribe
dev-agent como migraciones en `supabase/migrations/`, y wpo-agent revisa índices y consultas en el
paso 10. Nombres en inglés (decisión del usuario).

### 6.1 Catálogo

| Tabla | Columnas clave | Regla que cumple |
| --- | --- | --- |
| `product_types` | `id`, `parent_id`, `key` (`footwear.boots`), `size_kind` (`not_needed` / `by_age` / `must_know`), `comparable`, `icon` | Tipo como dato, con jerarquía (R-MODELO 1). Añadir un tipo = insertar filas |
| `product_type_translations` | `type_id`, `locale`, `name_singular`, `name_plural` | Textos fuera del código, por idioma |
| `attribute_definitions` | `id`, `type_id`, `key`, `value_kind` (`enum` / `number` / `boolean` / `text`), `unit`, `filterable`, `comparable`, `in_row`, `requires_source`, `filter_presentation`, `sort_order` | Contrato de datos del design system (06 §5.0); los hereda el tipo hijo |
| `attribute_options` (+ `_translations`) | `attribute_id`, `value`, `abbreviation`; por idioma: `label`, `help` | "Césped artificial (AG)" |
| `brands` | `id`, `name`, `slug` | Marca de producto (no la nuestra) |
| `products` | `id`, `type_id`, `brand_id`, `model`, `version`, `status` (`draft` / `basic` / `published` / `retired`), `indexable`, `primary_category_id`, `size_kind` (si sobreescribe al tipo), `editorial_score` (nullable), `retired_at`, `successor_id` | Producto = modelo y versión (R-MODELO 2). Valoración solo editorial propia (R-MODELO 6). Retirada a 90 días con 301 al sucesor (02 E9) |
| `product_attribute_values` | `product_id`, `attribute_id`, `value`, `source`, `confidence` | Sin fuente, el campo no existe para la interfaz si `requires_source` |
| `variants` | `id`, `product_id`, `size`, `color`, `gtin`, `asin`, `mpn` | GTIN por talla y color (QA-04) |
| `categories` | `id`, `parent_id`, `type_id` (nullable), `kind` (`hub` / `subcategory`) | Árbol estable; la categoría principal da miga y canonical (D3) |
| `product_categories` | `product_id`, `category_id` | Categorías secundarias |
| `collections` | `id`, `kind` (`rule` / `curated`), `rule` (JSON), `min_publish` (3), `min_index` (5), `below_threshold_since` | Por reglas y curadas (R-MODELO 4); histéresis de 30 días (QA-16) |
| `collection_items` | `collection_id`, `product_id`, `position`, `reason` | Curadas: "Nuestra selección", ideas seguras de regalo, "Si no sabes cuál elegir" |
| `gift_ideas` | `id`, `product_id` o `category_id`, `age_band`, `price_band`, `approved_by`, `approved_at` | Ruleta solo con más de 6 por edad y tramo (CLAUDE.md) |

### 6.2 Ofertas e importación

| Tabla | Columnas clave | Regla que cumple |
| --- | --- | --- |
| `stores` | `id`, `name`, `network`, `max_price_age_hours` (nullable) | Umbral por tienda si un programa exige menos de 7 días (QA-25) |
| `feeds` | `id`, `store_id`, `network`, `url`, `etag`, `last_modified`, `last_imported_at`, `active` | "Descargar solo los que han cambiado" |
| `offers` | `id`, `product_id`, `variant_id` (nullable si el feed no trae talla), `store_id`, `feed_id`, `store_ref`, `price_cents` (nullable: Amazon sin API), `currency`, `affiliate_url`, `availability`, `checked_at`, `last_seen_at` | R-MODELO 2; "no disponible" si desaparece del feed |
| `settings` | `key`, `value` | Umbrales del precio válido (24 h, 7 días), límite diario de publicación, umbral de pausa por alertas |
| vista `offer_price_status` | `offer_id`, `price_status` (`checked` / `may_have_changed` / `not_counted` / `no_price`) | **Única** regla de precio válido (QA-08): la usan listas, filtros, orden, "desde", asistente, tabla de ofertas y JSON-LD |
| `import_runs` | `id`, `feed_id`, `started_at`, `finished_at`, `stats` (JSON), `paused_reason` | Resumen diario y pausa automática |
| `match_candidates` | `id`, `import_run_id`, `raw` (JSON), `suggested_product_id`, `match_key` (`gtin` / `asin` / `mpn` / `store_ref`), `status` | Cruce en cascada; solo lo dudoso va a revisión (R-MODELO 3) |

### 6.3 Páginas, SEO e idiomas

| Tabla | Columnas clave | Regla que cumple |
| --- | --- | --- |
| `pages` | `id`, `kind` (`home` / `hub` / `subcategory` / `collection` / `gift` / `player` / `guide` / `static` / `product`), `entity_id`, `parent_page_id` | Identificador común por página (03 §7.5) |
| `page_translations` | `page_id`, `locale`, `path`, `title`, `description`, `h1`, `commercial_title`, `body`, `review_status`, `robots`, `canonical`, `reviewed_at`, `date_modified` | Fila por idioma; de aquí salen URL, hreflang y sitemap. `path` único por idioma |
| `reserved_slugs` | `locale`, `scope` (hub o raíz), `slug` | 03 §7.1 + rutas fijas de la app (`buscar`, `comparar`, `producto`, `ir`, `encuentra-tu-bota`, `mi-lista`, `seleccion`, `mi-cuenta`) |
| `redirects` | `from_path`, `to_path`, `status_code` (301 / 308 / 410), `created_by` | Tabla editable en el panel (03 §7.9) |
| `search_synonyms` | `locale`, `term`, `synonyms[]` | "bambas", "pelota", "canilleras"… (02 §3.5) |
| `navigation_items` | `locale`, `menu`, `label`, `page_id`, `position` | Menú y accesos como datos (QA-05) |

### 6.4 Equipo, auditoría y señales de la web

| Tabla | Columnas clave | Regla que cumple |
| --- | --- | --- |
| `team_members` | `user_id` (Supabase Auth), `role`, `active` | Panel multiusuario; roles exactos según la especificación (pregunta 5) |
| `review_queue` | `id`, `kind`, `entity`, `entity_id`, `reason`, `status`, `assigned_to` | Cola de revisión |
| `change_log` | `id`, `entity`, `entity_id`, `before` (JSON), `after` (JSON), `actor` (persona o `importer`/`agent`), `created_at`, `undone_at` | Registro de cada cambio con deshacer (CLAUDE.md) |
| `outbound_clicks` | `offer_id`, `page_path`, `created_at` | Clic de salida por `/ir/`, sin datos personales |
| `page_feedback` | `page_path`, `helpful` (sí/no), `created_at` | "¿Te ha ayudado esta página?" (02 §9.1) |
| `price_reports` | `offer_id`, `created_at` | "¿El precio no coincide?" → cola de revisión (02 E8) |
| newsletter | según el proveedor que se elija (pendiente) | Doble confirmación (02 §9.1) |

---

## 7. Validación del paso

| Criterio | Resultado |
| --- | --- |
| Alguien nuevo ubica cualquier archivo nuevo leyendo solo `ARCHITECTURE.md` | Sí para web, paquetes, base de datos y pruebas. **Parcial en el panel**: falta saber qué pantallas tiene (pregunta 5) |
| La estructura encaja con el tipo real (monorepo de dos apps) y no con una plantilla | Sí: dos apps, paquetes con reglas de dependencia, carpetas de rutas pensadas para URL traducibles y contenido desde base de datos |
| Cada decisión tiene motivo | Sí (§4 y `ARCHITECTURE.md` §5) |
| Ninguna carpeta "por si acaso" | Sí: `mi-cuenta`, `analytics/` y las pantallas del panel no se crean hasta que haga falta |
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
- design-system-agent: añadir la columna de nombre de código en inglés a los tokens y al inventario
  (según la respuesta a la pregunta 1).
- Equipo: elegir proveedor de correo para la newsletter (doble confirmación, baja en un clic).
- Equipo: plan de Vercel. Según las condiciones de Vercel, el plan gratuito (Hobby) es para uso
  personal no comercial; una web con ingresos de afiliación probablemente necesite el de pago.
  Comprobarlo antes de crear los proyectos (también afecta al tiempo máximo de las tareas
  programadas, pregunta 2).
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

(Pendiente.)

Respuestas del usuario (06-12-2026):

| Pregunta | Respuesta literal | Decisión |
| --- | --- | --- |
| 1. Tokens en inglés | "a" | A: tokens en inglés con tabla de equivalencias castellano ↔ inglés en el documento de diseño (la añade design-system-agent). |
| 2. Importador diario | "de vercel y el plan gratuito no tengo ni idea de sus limitaciones si tu lo sabes adelante si no la b" | A: tarea programada de Vercel que llama al panel. Datos comprobados el 06-12-2026 en vercel.com: el plan gratuito (Hobby) solo se permite para uso personal o no comercial (Términos de servicio), así que esta web necesita el plan Pro de todos modos; en Hobby además las tareas programadas van como mucho una vez al día y cada ejecución dura como máximo 300 s; en Pro, hasta 800 s y cada minuto. Precio del plan Pro: comprobarlo en vercel.com antes de contratar (PENDIENTES §14). |
| 3. Dirección del panel | "a" | A: `panel.{dominio}` cuando se compre el dominio; mientras, la dirección de Vercel con inicio de sesión y `noindex`. |
| 4. Analítica | "c me da igual si son visitas anonimas que eso si permite sin cockies" | C: Google Analytics 4 con banner de consentimiento y modo de consentimiento avanzado. Matiz comprobado en la ayuda de Google: sin aceptar cookies, GA4 envía avisos sin cookies (con agente de usuario, resolución e IP) y Google *estima* esas visitas; no se ven una a una. Que esos avisos puedan enviarse sin consentimiento en España (AEPD) no está confirmado: decidirlo en la revisión legal (PENDIENTES §14). |
| 5. Especificación del panel | "a piensa, recomienda y decido. piensa que ha de ser escalable a tienda online…" (texto completo en 02-ux.md, anexo del panel) | A: ux-agent la hace ahora, antes del paso 10, incluyendo landings editables con bloques y consultas de productos, escalabilidad a tienda online y automatización de palabras clave, posts y landings. Propuesta con opciones; decide el usuario. |
