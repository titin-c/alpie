# Paso 15: auditoría SEO de la web pública (seo-agent, modo [audit])

Fecha: 13-12-2026. Estrategia de referencia: `docs/pipeline/03-seo-strategy.md` (v2.1 + §14). Solo
informe: no se ha cambiado código ni otros documentos.

## Cómo se ha comprobado

- Compilación de producción en una copia aislada del repositorio (`main`, commit 66e0e4a) con
  `VERCEL_ENV=production` y `NEXT_PUBLIC_SITE_URL=https://cortitayalpie.com`, servida con `next start`
  en un puerto libre (3137). Se omitió `check-legal.mjs` (falla en producción mientras haya huecos
  legales; no afecta a lo que se audita). Servidores parados al acabar.
- Rastreo de la web compilada desde la portada siguiendo todos los enlaces internos, más URL de prueba
  (filtros, campañas, paginación, mayúsculas, rutas que faltan): **141 URL**. De cada una: código
  HTTP, `X-Robots-Tag`, `robots`, `canonical`, `hreflang`, `lang`, title, description, H1-H3, `alt`,
  Open Graph, JSON-LD y enlaces. Cruce automático de la principal de cada URL (tabla de 03 §3,
  normalizada sin tildes) contra title, description, H1, H2, H3, texto y JSON-LD de todas las demás.
- Lectura del código que decide la indexación cuando haya datos reales
  (`supabase/migrations/20261206000300_pages.sql`), de `robots.ts`, `proxy.ts`, `env.ts`,
  `lib/seo/*` y de los datos de ejemplo (`packages/db/src/queries/example-catalog-source.ts`).

Límites (dichos para no presentar una muestra como análisis completo):
- La web solo sirve **datos de ejemplo**: todas las páginas llevan `noindex` y los sitemaps salen
  vacíos, como debe ser. La indexación con datos reales se audita leyendo la vista SQL, no viéndola.
- Sin Search Console ni herramienta de posiciones (la web no está publicada): no hay canibalización
  medida, solo la que se ve en los textos.
- Sin revisión de la SERP (Google España exige JavaScript desde este entorno; pendiente Q10).
- La comprobación de acceso de rastreadores desde dos orígenes (sección H del agente) solo se puede
  hacer con la web publicada.

## 1. Estado general

**Aprobado con cambios; no lanzar hasta cerrar los 3 bloqueantes.** La base técnica es buena
(robots.txt, barras finales, paginación, canonical, noindex de servicio, JSON-LD, portada con su
palabra clave completa), pero la indexación real no sigue 03 §7.3, siguen sin corregir los H1 que
03 §14.9 marcó contra la regla "una URL = una palabra clave" y las plantillas de listado no llevan la
principal a H2, H3 ni preguntas.

## 2. Conclusiones

- La **portada** cumple la regla: "tiendas de fútbol online" está en title, description, H1, dos H2,
  un H3, texto, FAQPage y JSON-LD, y no aparece en title ni encabezados de ninguna otra página.
  "Material de fútbol" no está en ninguna página indexable salvo `/material-de-entrenamiento/` (que
  usa "material de entrenamiento"), pero sí en el title de `/para-mi/` (H5).
- Las **páginas de catálogo y contenido** tienen la principal en title, H1 y texto, pero casi nunca en
  H2 ni H3: los rótulos de plantilla son genéricos ("Todas las botas de esta página", "Preguntas
  frecuentes", "Qué mirar") y las preguntas no son H3. Se arregla una vez en las plantillas.
- **Canibalización entre páginas nuevas**: no hay dos URL con el mismo title ni la misma principal.
  El riesgo real está en los listados: con los datos de ejemplo, las tres listas "por menos de X €" y
  la de "baratas" muestran los mismos productos, y cinco páginas de regalos las mismas ideas. La regla
  de C1 ("destacado solo en el tramo más bajo") no está programada en ningún sitio.
- **Indexación**: con datos reales, la vista SQL indexaría páginas de entrada, legales y "más
  vendidos", y no aplica los umbrales de regalos, jugadores, ofertas ni fichas sin oferta (B1).
- **Robots.txt** cumple CLAUDE.md: búsqueda y respuesta de IA permitidos, entrenamiento bloqueado.

## 3. URL de 03 §7.1 y §3 (prioridad 1): estado en la web compilada

| URL (P1 en 03) | Estado | Nota |
| --- | --- | --- |
| `/`, 10 hubs (`/botas-de-futbol/` … `/material-de-arbitro/`) | Existen | Slug = principal. `/ropa-de-futbol/` es P2: no existe, correcto |
| Filtros fijos P1 (botas ×6, sala ×2, balones ×4, guantes ×1, espinilleras ×3, camisetas ×2, pizarras) | Existen | `/botas-de-futbol/cesped-natural/` y `/porterias-de-futbol/` incumplen la regla en el H1 (B2) |
| Listas `/guias/botas-de-futbol-baratas/`, `…-por-menos-de-30/50/100-euros/`, `/guias/mejores-botas-de-futbol/` | Existen | Solapamiento (A3) |
| `/guias/botas-de-jugadores/` | Existe | Sin ninguna página de jugador a la que enlazar (ya en PENDIENTES, ronda 6 f) |
| `/guias/botas-lamine-yamal/`, `-mbappe/`, `-bellingham/`, `-alexia-putellas/` | **No existen** (404) | Necesitan fuente con fecha (03 §7.3); ya en PENDIENTES |
| `/guias/botas-de-futbol-mas-vendidas/` | No existe | Correcto: solo con fuente válida |
| Balones oficiales (`/guias/balon-del-mundial/`, `-de-la-champions/`, `-de-la-liga/`) | Existen | `balon-de-la-liga` no dice "la Liga" en ningún sitio (M9) |
| 10 páginas de regalos P1 | Existen | Ideas repetidas con datos de ejemplo (A3) |
| Guías P1 (tallas ×4, tacos, primeras botas) | Existen | Tacos y talla de botas, contra la regla en el H1 (B2) |
| `/encuentra-tu-bota/`, `/comparar/`, `/buscar/` | Existen | Principal del asistente sin decidir (B2) |
| `/como-elegimos/`, `/afiliacion/`, `/autenticidad-camisetas/`, legales | Existen | — |
| **`/quienes-somos/`** | **No existe** (404) | 03 §3.11 la daba por P1 indexable y §14 le pasaba la marca (M6, pregunta 2) |
| `/para-ninos-y-ninas/`, `/para-regalar/`, `/para-mi/` | Existen, `noindex, follow` | Titles con palabras de otras páginas (H5) |

URL que 03 §14.9 marcaba como contrarias a la regla y que existen: ver B2 (corregida solo
`/guias/regalos-para-arbitros-de-futbol/`, H1 "Regalos para árbitros de fútbol").

## 4. Hallazgos

### Bloquean el lanzamiento

**B1. La indexación con datos reales no sigue 03 §7.3.**
- Dónde: vista `page_indexability`, `supabase/migrations/20261206000300_pages.sql:186-232` (su
  comentario ya la llama "versión mínima, provisional").
- Qué pasa: todo lo que no es ficha, hub, subcategoría ni colección cae en `else true` (indexable):
  - `static` agrupa páginas de entrada de la portada, legales, newsletter y cuenta: se indexarían
    (03 §7.3: `noindex, follow`, salvo `/afiliacion/`, `/como-elegimos/` y `/quienes-somos/`).
  - `bestsellers` (`/mas-vendidos/`): indexable; 03: nunca.
  - `gift`: sin umbral (03: ≥ 5 productos, 3-4 publicada en `noindex`).
  - `player`: sin exigir fuente con fecha y ≥ 3 productos.
  - `deals`: sin la regla de "ninguna oferta válida en 90 días → `noindex`".
  - `product`: no exige "al menos una oferta activa o el botón de Amazon".
  - `subcategory` usa ≥ 5; 03 §7.3 iguala el filtro fijo al hub (≥ 6). CLAUDE.md dice "colecciones 5+,
    hubs 6+ o texto propio": confirmar si el filtro fijo va con 5 o con 6 y dejarlo escrito.
- Arreglo: separar `static` en `entry`, `legal` y `service` (o una lista de rutas `noindex`) y una
  condición por fila de 03 §7.3, con un test SQL por fila (como `supabase/tests/04_deal_status.sql`).
  Repetir esta auditoría con datos reales antes de quitar el `noindex` de ejemplo.

**B2. Siguen sin corregir los H1 que 03 §14.9 señaló contra "una URL = una palabra clave".**
Regla del agente: un problema señalado en [strategy] que persiste en [audit] bloquea. Los textos
salen de los datos de ejemplo; en datos reales, de la revisión publicada de cada página.

| URL | Principal | H1 actual (archivo:línea) | H1 propuesto (03 §14.9) |
| --- | --- | --- | --- |
| `/botas-de-futbol/cesped-natural/` | botas FG | "Botas de fútbol para césped natural (FG)" (`example-catalog-source.ts:1202`) | Botas de fútbol FG para césped natural |
| `/porterias-de-futbol/` | mini porterías de fútbol | "Porterías de fútbol para casa y entrenar" (`:1706`) | Mini porterías de fútbol para casa y entrenar |
| `/material-de-arbitro/` | silbato de árbitro | "Material de árbitro de fútbol" (`:1724`) | Silbato de árbitro y material para arbitrar |
| `/guias/talla-de-botas-de-futbol/` | qué talla de botas de fútbol | "Cómo acertar con la talla de las botas" (`:2535`) | Qué talla de botas de fútbol elegir |
| `/guias/tacos-fg-ag-mg-tf/` | tacos FG, AG, MG y TF | "Tipos de tacos de las botas de fútbol" (`:2488`); tampoco en H2 ni en `Article.headline` | Tacos FG, AG, MG y TF: qué significa cada uno |
| `/guias/regalos-de-futbol-ninos-5-a-7-anos/` | … de 5, 6 y 7 años | "… de 5 a 7 años" (`:2222`) | Regalos de fútbol para niños de 5, 6 y 7 años |
| `/guias/regalos-de-futbol-ninos-8-a-10-anos/` | … de 8, 9 y 10 años | "… de 8 a 10 años" (`:2240`) | Regalos de fútbol para niños de 8, 9 y 10 años |
| `/encuentra-tu-bota/` | "qué botas de fútbol comprar" (sin volumen) | "¿Qué botas necesitas?" (`:3034`) | Decidir (pregunta 1) |

Arreglo: validar la lista (pregunta 1), aplicarla en los datos y en 03 §3, y hacer que el panel avise
si la principal no está en el H1 (03 §7.4, requisito 2).

**B3. Las plantillas no llevan la principal a H2, H3 ni preguntas frecuentes (regla del usuario del
08-12-2026).**
- Dónde: en 44 de las 56 páginas con principal, ningún H2 la contiene; en 47, ningún H3. Rótulos de
  plantilla: "Todas las {botas} de esta página" (`apps/web/messages/es.json:108`), "Preguntas
  frecuentes" (`:105`), "Qué mirar" (`:122`). Las preguntas solo son H3 en la portada:
  `apps/web/src/components/organisms/FaqSection.tsx:31` usa `span` si no se pasa `questionHeadings`. En regalos, la description
  tampoco lleva la principal (plantilla "Ideas de regalo de fútbol para {…}").
- Arreglo (una vez, en plantillas; sin repetir la palabra de forma forzada):
  - H2 del listado con el nombre de la página: "Todas las botas de fútbol para niños y niñas".
  - H2 de preguntas: "Preguntas frecuentes sobre {principal}" (como la portada).
  - Preguntas como H3 en todas las plantillas (`questionHeadings` siempre), y al menos una pregunta
    con la principal (regla de redacción en el panel).
  - "Qué mirar" → "Qué mirar en {nombre corto}" ("Qué mirar en unas botas para niños").
  - Description de regalos: empezar por la principal ("Regalos para entrenadores de fútbol: ideas
    por tramos de precio…").
  - El panel avisa si la principal falta en H2 o en las preguntas (como ya pide 03 §7.4 para el
    title).

### Alto

**A1. Sin protección contra una dirección equivocada en producción.** `apps/web/src/env.ts:4` usa
`http://localhost:3000` si falta `NEXT_PUBLIC_SITE_URL`. Una compilación de producción sin esa variable
publica canonical, `og:url`, sitemaps y la línea `Sitemap:` de robots.txt hacia localhost. Arreglo:
que la compilación falle si `VERCEL_ENV=production` y la dirección no es `https://` o contiene
`localhost` o `vercel.app` (como `check-legal.mjs`). Decidir también con o sin `www` y redirigir la
otra forma con 301/308.

**A2. Otros dominios del despliegue de producción se indexarían.** `apps/web/src/proxy.ts:26-28`
decide `noindex` solo por `VERCEL_ENV`; el despliegue de producción también responde en sus
direcciones `*.vercel.app`, que servirían las páginas sin `noindex` (03 §7.2, última fila: "noindex en
todo dominio que no sea el de producción"). Arreglo: `X-Robots-Tag: noindex` cuando el host de la
petición no es el de `NEXT_PUBLIC_SITE_URL` (o redirección 308 al dominio principal).

**A3. Listados casi iguales entre sí (canibalización C1 y C8).**
- Botas: `/guias/botas-de-futbol-por-menos-de-30-euros/`, `-50-` y `-100-` muestran los **mismos 10
  productos en el mismo orden**, y `/guias/botas-de-futbol-baratas/` 8 de esos 10. Causa en los datos
  de ejemplo: `withPriceTier(allBoots, euros).slice(0, 10)` (`packages/db/src/queries/example-catalog-source.ts:2695-2698`);
  en el código real no hay ninguna regla equivalente.
- Regalos: el hub, "8 a 10 años", "11 y 12 años", "niñas futboleras" y "baratos" muestran las mismas
  13 ideas con los mismos H2.
- Arreglo: programar la regla de C1 (un producto es destacado solo en el tramo más bajo que le toca;
  en los superiores, fuera del top) y una comprobación en el panel: si dos colecciones indexables
  comparten más de la mitad de su listado principal, la más genérica no se publica como indexable
  hasta diferenciarla (pregunta 4). Mismo control para las páginas de regalos por edad.

### Medio

**M1. El rótulo del menú lateral repite la principal del hub como H2 en cada página hija.**
`apps/web/src/components/molecules/Subcategories.tsx:56-60` pinta un H2 con el título de la sección: "Botas de fútbol" en las 12
páginas de botas (en el hub duplica el H1), "Balones de fútbol", "Espinilleras", "Entrenador y
árbitro"… Arreglo: rótulo como texto no encabezado (el `nav` puede seguir etiquetado por ese id) o
"Más botas de fútbol"; lo revisa accessibility-agent.

**M2. Titles de más de 60 caracteres en 49 de 68 páginas.** `withBrand()`
(`apps/web/src/lib/seo/metadata.ts:9`) añade " | Cortita y al pie" (18 caracteres) sin aplicar la regla
de 03 §7.4 (si pasa de 60, se quita el complemento tras los dos puntos, nunca la principal ni la
marca). Ejemplos: `/guias/tallas-de-balon-de-futbol/` 75, `/botas-de-futbol/pagina/2/` 80.
Arreglo: aplicar el recorte en `buildMetadata` y que el panel avise al guardar.

**M3. Sin imagen para compartir.** Ninguna página tiene `og:image` (03 §7.4: imagen generada
1200×630, sin precio), `twitter:card` es `summary_large_image` sin imagen y `Article` va sin `image`
(03 §7.6.2). Arreglo: plantilla con `next/og` por tipo de página; no está en PENDIENTES.

**M4. Enlazado interno por debajo del mínimo (03 §7.7).**
- `/guias/cuidar-botas-de-futbol/`: 2 enlaces internos (mínimo 3, §7.7.9).
- `/guias/talla-de-espinilleras/` y `/guias/talla-de-guantes-de-portero/`: 4, solo desde el índice y
  su hub; no están en el menú de su categoría (la de botas y la de balones sí).
- C3 sin aplicar: el hub de botas no tiene el bloque "¿Juegas en pista? Necesitas zapatillas de sala"
  ni enlace a `/zapatillas-futbol-sala/`, y "botas de fútbol sala" (rango 5.000, secundaria de
  `/zapatillas-futbol-sala/`) no aparece en ninguna página.
- Portada: no enlaza a las guías de talla (§7.7.8) y enlaza al hub de regalos con "Ver regalos".
- Arreglo: añadir las guías de talla y de cuidado al grupo "Guías" de su categoría en el menú y en la
  columna lateral; bloque de sala en el hub de botas con "zapatillas de fútbol sala" como texto del
  enlace; "Regalos de fútbol" como texto en la portada.

**M5. Etiquetas cortas del menú y de la columna lateral.** El mismo texto lleva a URL distintas:
"Mujer" a 3, "Niños y niñas" a 4, "Fútbol sala" a 1 de balones; los hubs se enlazan como "Ver todas
las botas". 03 §7.7.1 pide la principal "o etiqueta corta equivalente". Propuesta en la sección 6
(pendiente de 08-ui, ronda 5: "las confirma seo-agent antes del lanzamiento"; pregunta 3).

**M6. `/quienes-somos/` no existe.** 03 §3.11 la tenía como P1 indexable y §14 le pasó la marca para
que la portada no compitiera por ella. Hoy "Quiénes somos" es una sección de `/como-elegimos/`. No es
un error de canibalización (la marca no es principal de ninguna URL), pero el mapa no cuadra con la
web. Pregunta 2.

**M7. `/para-mi/` y `/para-regalar/` usan palabras de otras páginas en el title** (son `noindex`, pero
la regla es por URL y el usuario decidió P3 A):
- `/para-mi/`: "Material de fútbol para jugadores y jugadoras" (`example-catalog-source.ts:1833`);
  "material de fútbol" es solo de `/material-de-entrenamiento/` (03 §14.12, P3 A). Propuesta: "Para
  mí: botas, sala, guantes y camisetas de adulto".
- `/para-regalar/`: "Regalos de fútbol: ideas por edad y precio" (`:1823`), casi igual que el title
  fuera de temporada de `/guias/regalos-de-futbol/` ("Regalos de fútbol originales por edad y
  precio"). Propuesta: "Para regalar: ideas por edad y por persona".

**M8. Texto de hueco "Foto prevista: …" dentro de enlaces y del texto.** Aparece en 29 páginas y forma
parte del texto de enlaces a hubs y guías ("Foto prevista: botas golpeando el balón… Botas de
fútbol…"). Si se lanza sin esas fotos (faltan 6 categorías, PENDIENTES ronda 5 b), ese texto se publica.
Arreglo: en producción, el hueco sin texto (o fuera de los enlaces).

**M9. hreflang no preparado en el código.** Con un solo idioma es correcto no emitirlo (03 §7.5), pero
CLAUDE.md pide la web "preparada" y no existe ningún generador: `apps/web/src/i18n/routing.ts:15` tiene
`alternateLinks: false` y `lib/seo/` no tiene la pieza de hreflang que cita el árbol de carpetas de 09-architecture. Arreglo:
función que saque los `alternates.languages` (con `x-default`) de `page_translations` y que solo emita
idiomas publicados, con test; activarla al abrir `/ca/`.

### Bajo

- **L1. `/guias/balon-de-la-liga/`** dice siempre "LaLiga" y nunca "la Liga"; la búsqueda medida es
  "balón de la liga" (5.000). Title propuesto: "Balón de la Liga (LaLiga): versiones y precios"
  (`example-catalog-source.ts:2686-2691`).
- **L2. Filtros**: la URL con filtro (`/botas-de-futbol/?precio=30`) sirve el HTML estático con
  canonical a la URL limpia y, en producción, `X-Robots-Tag: noindex` (y con datos reales un meta
  `index`). 03 §7.2 pide no mezclar canonical con noindex. Las URL con filtro no se enlazan (los
  filtros son botones), así que el riesgo es bajo: aceptar la excepción y escribirla en 03 §7.2. No he
  encontrado el enlace "Ver la selección: Botas por menos de 30 €" que 03 §7.2 pide al elegir ese
  filtro.
- **L3. `/es/…` redirige con 307** (temporal) a la URL sin prefijo; mejor 308. Las mayúsculas
  (`/Botas-de-futbol/`) dan 404 en vez de redirigir (03 §7.1). Nadie enlaza esas formas.
- **L4. JSON-LD**:
  - guías de balón oficial con `WebPage` + `Article` en vez de `CollectionPage` + `ItemList` + `about`
    (03 §7.6.2; con datos de ejemplo no hay versiones que listar);
  - listas sin `datePublished`;
  - `Organization` sin `logo` ni `sameAs` (no hay perfiles ni archivo de logo: marca en texto);
  - fichas sin `gtin13` cuando hay un único GTIN (no se puede comprobar con ejemplo).
- **L5. Descriptions de más de 155 caracteres**: `/guias/regalos-de-futbol-baratos/` (172) y
  `/guias/calendarios-de-adviento-de-futbol/` (174), por la coletilla fija de la plantilla de regalos.
- **L6. Sitemap**: el de fichas se trocea a 50.000 URL (`lib/seo/sitemap.ts:13`) y 03 §7.8 dice
  10.000; la portada lleva `lastmod` = día de la compilación (debe ser su `dateModified` real).
- **L7. Vigilar con Search Console**: "Las 10 mejores botas de fútbol por menos de 30 €" contiene
  "mejores botas de fútbol" (principal de `/guias/mejores-botas-de-futbol/`). La plantilla está
  aprobada (03 §7.4); si alternan en la misma búsqueda, reenfocar la de precio.
- **L8. Textos de ejemplo** (respuestas "Respuesta aprobada por el equipo.", productos "Ejemplo …",
  precios 00,00 €) también en `FAQPage`: es lo esperado; ninguno debe llegar a producción.

### Conforme (comprobado en la web compilada)

- robots.txt de producción: `User-agent: *` con `Allow: /` y `Disallow` de `/buscar`, `/comparar`,
  `/ir/`, `/go/`, `/api/`; bloqueo total de GPTBot, ClaudeBot, Google-Extended, CCBot, anthropic-ai,
  Bytespider, meta-externalagent y Applebot-Extended; búsqueda y respuesta de IA (OAI-SearchBot,
  ChatGPT-User, PerplexityBot, Claude-SearchBot, Claude-User) permitidos por la regla general;
  `Sitemap:` absoluto. Fuera de producción, `Disallow: /`.
- Barra final: sin barra y con doble barra → 308 a la canónica. Paginación: `/pagina/2/` con canonical
  a sí misma, title " – página 2", enlace rastreable; `/pagina/1/` → 308; fuera de rango → 404.
- `noindex, follow` en buscador, comparador, resultado del asistente, legales y páginas de entrada;
  `/ir/` con `X-Robots-Tag: noindex, nofollow`; parámetros de filtro con `X-Robots-Tag`; `utm_*` con
  canonical limpio.
- Canonical absoluto a sí misma en todas las páginas; `<html lang="es-ES">`, `og:locale es_ES`,
  `og:site_name` = marca; `og:type` `article` en guías.
- Ningún enlace interno roto, con UTM, con `nofollow` ni sin barra final. Botones de tienda con
  `rel="sponsored nofollow"` en el componente (`OutboundLink.tsx`).
- JSON-LD con un `@graph` por página y el tipo de 03 §7.6.2 en portada, hubs, filtros, listas, regalos,
  guías, fichas e índice; migas temáticas en contenido; `Product` sin `offers` en ejemplo y sin
  `AggregateRating`.
- Sitemaps: índice + catálogo, contenido y fichas; solo URL indexables, sin páginas 2+ ni de entrada.
- Portada: la principal en todas las señales de 03 §14.3; fotos de fondo sin `alt` (P2 A).

## 5. Canibalización entre páginas nuevas

| Grupo | Qué se ha visto | Riesgo | Solución |
| --- | --- | --- | --- |
| Botas baratas y "por menos de X €" (C1) | Mismos productos en las 4 (ejemplo) | Alto | A3 y pregunta 4 |
| Listas de precio y "mejores" (C4) | "mejores botas de fútbol" en title/H1 de las listas | Bajo | L7: vigilar |
| Hub de regalos, edades, niñas, baratos (C7, C8) | Mismas ideas y mismos H2 (ejemplo) | Alto | A3 |
| Entradas de portada y hubs (C17) | Titles con "Regalos de fútbol" y "Material de fútbol" | Medio (son `noindex`) | M7 |
| Hub de botas y sala (C3) | Falta el bloque y "botas de fútbol sala" en ningún sitio | Medio | M4 |
| Guías de talla y filtros de talla (C10), tacos y superficies (C11) | Sin choque en title ni H1 | — | — |
| Regalo de entrenador y material (C9) | Sin "regalo" en material | — | — |
| Portada y el resto | "tiendas de fútbol online" solo en la portada (y en el texto de `/como-elegimos/` y `/afiliacion/`, sin título) | — | — |

## 6. Etiquetas del menú y de la columna lateral (propuesta definitiva)

Criterio: que cada enlace se entienda solo (sin depender del rótulo del grupo) y lleve la principal o
su forma corta, sin pasar de ~30 caracteres. Los botones de primer nivel (Regalos, Botas, Fútbol sala,
Balones, Guantes de portero, Espinilleras, Camisetas, Entrenador y árbitro, Guías) se quedan: no son
enlaces. Están en los datos del menú (`example-catalog-source.ts:540-720`; en real,
`navigation_items.label`), no en el código.

| Grupo | URL | Hoy | Propuesta |
| --- | --- | --- | --- |
| Regalos | `/guias/regalos-de-futbol/` | Ver todos los regalos | Todos los regalos de fútbol |
| Regalos | `…-ninos-5-a-7-anos/` · `-8-a-10-` · `-11-y-12-` | De 5 a 7 años · De 8 a 10 años · De 11 y 12 años | Niños de 5, 6 y 7 años · Niños de 8, 9 y 10 años · Niños de 11 y 12 años |
| Regalos | `…adolescentes-futboleros/` | Adolescentes | Adolescentes futboleros |
| Regalos | `…ninas-futboleras/` | Niñas futboleras | Sin cambio |
| Regalos | `…entrenadores-de-futbol/` · `…arbitros-de-futbol/` | Entrenadores · Árbitros | Entrenadores de fútbol · Árbitros de fútbol |
| Regalos | `…regalos-de-futbol-baratos/` | Regalos baratos | Regalos de fútbol baratos |
| Regalos | `…calendarios-de-adviento-de-futbol/` | Calendarios de adviento | Calendarios de adviento de fútbol |
| Botas | `/botas-de-futbol/` | Ver todas las botas | Todas las botas de fútbol |
| Botas | `ninos/` · `mujer/` | Niños y niñas · Mujer | Botas para niños y niñas · Botas de mujer |
| Botas | `cesped-natural/` · `cesped-artificial/` · `multitacos/` | Césped natural (FG) · Césped artificial · Multitacos | Botas FG (césped natural) · Botas de césped artificial · Botas multitacos |
| Botas | `sin-cordones/` | Sin cordones | Botas sin cordones |
| Botas | `…por-menos-de-30/50/100-euros/` | Por menos de 30 € (50, 100) | Botas por menos de 30 € (50, 100) |
| Botas | `…mejores-botas-de-futbol/` | Las mejores botas | Mejores botas de fútbol |
| Botas | `…tacos-fg-ag-mg-tf/` | Tipos de tacos | Tacos FG, AG, MG y TF |
| Botas | `…talla-de-botas-de-futbol/` | Talla de botas | Qué talla de botas elegir |
| Botas (nuevo) | `…cuidar-botas-de-futbol/` | — (no está) | Cómo cuidar las botas |
| Fútbol sala | `/zapatillas-futbol-sala/` | Ver todas las zapatillas | Todas las zapatillas de fútbol sala |
| Fútbol sala | `ninos/` · `mujer/` | Niños y niñas · Mujer | Zapatillas para niños y niñas · Zapatillas de mujer |
| Balones | `/balones-de-futbol/` | Ver todos los balones | Todos los balones de fútbol |
| Balones | `talla-3/` · `talla-4/` · `talla-5/` | Talla 3 · Talla 4 · Talla 5 | Balones talla 3 · Balones talla 4 · Balones talla 5 |
| Balones | `futbol-sala/` | Fútbol sala | Balones de fútbol sala |
| Balones | `…balon-de-la-liga/` | Balón de LaLiga | Balón de la Liga |
| Balones | `…tallas-de-balon-de-futbol/` | Talla de balón | Qué talla de balón usar |
| Guantes | `/guantes-de-portero/` · `ninos/` | Ver todos los guantes · Niños y niñas | Todos los guantes de portero · Guantes para niños |
| Guantes (nuevo) | `…talla-de-guantes-de-portero/` | — (no está) | Talla de guantes de portero |
| Espinilleras | `/espinilleras/` · `pequenas/` · `personalizadas/` · `ninos/` | Ver todas las espinilleras · Pequeñas · Personalizadas · Niños y niñas | Todas las espinilleras · Espinilleras pequeñas · Espinilleras personalizadas · Espinilleras para niños |
| Espinilleras (nuevo) | `…talla-de-espinilleras/` | — (no está) | Talla de espinilleras |
| Camisetas | `/camisetas-de-futbol/` · `mujer/` | Ver todas las camisetas · Mujer | Todas las camisetas de fútbol · Camisetas de mujer |
| Camisetas | `seleccion-espanola/` | Selección española | Sin cambio |
| Entrenador y árbitro | `/porterias-de-futbol/` · `/material-de-arbitro/` | Mini porterías · Material de árbitro | Sin cambio · Silbatos y material de árbitro |
| Entrenador y árbitro | `/material-de-entrenamiento/` · `pizarras-tacticas/` | Material de entrenamiento · Pizarras tácticas | Sin cambio |

Páginas de prioridad 2 al lanzar: enlazar las que estén publicadas e indexables (hoy solo
`/guias/cuidar-botas-de-futbol/`, en "Botas › Guías"); las que no existen, no.

## 7. Medición (al publicar)

- Search Console: propiedad de dominio; enviar `/sitemap.xml`; vigilar el informe de páginas
  indexadas por sitemap (catálogo, contenido, fichas) y que las `noindex` no aparezcan como indexadas.
- Búsquedas a seguir desde el primer día, etiquetadas por URL: "tiendas de fútbol online" (portada),
  las principales de B2 y las de los pares de la sección 5 (baratas / por menos de 30 €, mejores /
  por menos de X €, regalos de fútbol / regalos por edad).
- Indicador de canibalización: búsquedas con impresiones en dos URL propias (debe bajar).

## Para PENDIENTES

(El responsable de `docs/PENDIENTES.md` lo copia allí; seo-agent no toca ese archivo en esta tarea.)

1. dev-agent: rehacer `page_indexability` con una regla por fila de 03 §7.3 y tests (B1). Origen: 15-seo §B1.
2. Tras validar la pregunta 1: aplicar los H1 de B2 en datos, en 03 §3 y como aviso del panel. Origen: 15-seo §B2.
3. dev-agent: plantillas con la principal en H2, preguntas como H3 en todas las plantillas y aviso del
   panel (B3). Origen: 15-seo §B3.
4. dev-agent: fallo de compilación si la dirección de producción falta o es localhost/vercel.app;
   decidir `www` (A1). Origen: 15-seo §A1.
5. dev-agent: `noindex` por host distinto del de producción (A2). Origen: 15-seo §A2.
6. dev-agent + panel: regla de C1 y comprobación de solapamiento entre colecciones (A3). Origen: 15-seo §A3.
7. dev-agent: recorte automático del title (M2), imagen para compartir con `next/og` (M3), generador de
   hreflang desde `page_translations` (M9). Origen: 15-seo §M2, §M3, §M9.
8. Datos del menú: etiquetas de la sección 6 si se validan (pregunta 3); añadir las guías de talla y
   cuidado al menú; bloque de sala en el hub de botas; enlaces de la portada (M4). Origen: 15-seo §M4-M5.
9. Titles de `/para-mi/` y `/para-regalar/` (M7) y de `/guias/balon-de-la-liga/` (L1). Origen: 15-seo.
10. ui/dev: hueco de foto sin texto en producción (M8). Origen: 15-seo §M8.
11. seo-agent, al publicar: comprobar robots.txt y acceso de Googlebot, Bingbot, OAI-SearchBot,
    ChatGPT-User, PerplexityBot, Claude-SearchBot y Claude-User (200) y de GPTBot/ClaudeBot (bloqueados
    por robots) desde la red del equipo y desde una IP de nube (sección H del agente; 03 §7.8).
12. seo-agent: repetir esta auditoría con datos reales antes de quitar el `noindex` de ejemplo, y a los
    3 meses con Search Console (canibalización medida). Origen: 15-seo.
13. Bajos L2-L6 (filtros en 03 §7.2, 308 en `/es/`, mayúsculas, JSON-LD, descriptions, sitemap).

## Preguntas para el usuario

**1. ¿Cambiamos estos títulos principales (H1) para que lleven la palabra clave de su página?**
Tu regla: cada página tiene su palabra clave y debe estar en el título grande. En 7 páginas no está:
"Porterías de fútbol para casa y entrenar" (la búsqueda es "mini porterías de fútbol"), "Material de
árbitro de fútbol" ("silbato de árbitro"), "Tipos de tacos de las botas de fútbol" ("tacos FG, AG, MG y
TF"), "Cómo acertar con la talla de las botas" ("qué talla de botas de fútbol"), "Botas de fútbol para
césped natural (FG)" ("botas FG") y los regalos "de 5 a 7 años" y "de 8 a 10 años" (la búsqueda nombra
cada edad: "5, 6 y 7").
- **A) Sí, todos: "Mini porterías de fútbol para casa y entrenar", "Silbato de árbitro y material para
  arbitrar", "Tacos FG, AG, MG y TF: qué significa cada uno", "Qué talla de botas de fútbol elegir",
  "Botas de fútbol FG para césped natural", "…para niños de 5, 6 y 7 años" y "…de 8, 9 y 10 años"; y
  "Encuentra tu bota" se queda sin palabra clave propia (nadie la busca así medida) (recomendada).**
- B) Solo los cuatro primeros (los que no llevan la búsqueda en absoluto).
- C) Dejarlos como están.

**2. ¿Hace falta una página "Quiénes somos" aparte?**
El plan SEO la tenía como página propia para el nombre de la marca, pero en la web "Quiénes somos" es
una sección dentro de "Cómo elegimos". La portada ya sale cuando alguien busca la marca, porque el
nombre va en todos los títulos.
- **A) No: la marca no tiene página propia, "Quiénes somos" sigue dentro de "Cómo elegimos" y se
  corrige el plan (recomendada: menos páginas finas, mismo resultado).**
- B) Sí: crear `/quienes-somos/` con la marca como palabra clave.
- C) Poner la marca en el título de "Cómo elegimos" ("Cómo elegimos | Quiénes somos en …").

**3. ¿Usamos las etiquetas largas en el menú y en la columna lateral?**
Hoy muchas son muy cortas y repetidas: "Mujer" lleva a tres páginas distintas (botas, zapatillas,
camisetas) y "Niños y niñas" a cuatro. Proponemos que cada enlace se entienda solo: "Botas de mujer",
"Botas para niños y niñas", "Balones talla 4", "Espinilleras pequeñas", "Todas las botas de fútbol"…
(tabla completa en la sección 6). Ninguna pasa de unos 30 caracteres.
- **A) Sí, en el menú y en la columna lateral (recomendada).**
- B) Solo en la columna lateral de los listados; en el menú, las cortas.
- C) Dejar las cortas.

**4. Las listas de botas baratas se parecen demasiado. ¿Cómo las separamos?**
Hay cuatro páginas: "botas de fútbol baratas" y "por menos de 30, 50 y 100 €". Con los datos de prueba
salen los mismos 10 productos en las cuatro, y Google puede verlas como la misma página (pasa igual con
cinco páginas de regalos).
- **A) Regla automática: cada bota se destaca solo en el tramo más bajo que le toca, y si dos listas
  comparten más de la mitad de sus productos, la más genérica no se indexa hasta que se diferencie
  (recomendada).**
- B) Unir desde el principio "por menos de 30 €" con "baratas" (una página menos).
- C) Publicar las cuatro tal cual y decidir con los datos de Search Console a los 3 meses.


### Respuestas del usuario (13-12-2026)

Opción recomendada en las cuatro: **1 A** (todos los H1 propuestos; "Encuentra tu bota" sin palabra
clave propia), **2 A** (sin página "Quiénes somos"; 03 corregido), **3 A** (etiquetas largas en el menú y
en la columna lateral) y **4 A** (regla del tramo más bajo y, si dos listas comparten más de la mitad de
productos, la más genérica no se indexa). Aplicado en la ronda 8 (docs/pipeline/11-dev.md).
