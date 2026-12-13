# ALPIE: estrategia SEO (paso 3 del pipeline)

Fecha: **05-12-2026**. Autor: seo-agent, modo **[strategy]**. Estado: **aprobado** (validación al
final).
**Versión 2 (06-12-2026)**: catálogo y contenido separados en la URL (decisión del usuario) y datos
estructurados cerrados por tipo de página. Cambios en 3, 6 (C18), 7.1, 7.2, 7.3, 7.5, 7.6, 7.7, 7.8
y 8; tabla URL antigua → nueva en la sección 12; casos sin decidir en "Preguntas (URLs)", al final.
**Versión 2.1 (06-12-2026)**: respuestas U1-U6 aplicadas (secciones de catálogo por marca, ofertas y
más vendidos; modelos y balones oficiales como guías con consulta). Cambios en 3.1.1, 3, 4.1, 6
(C19-C21), 7.1-7.4, 7.6.2, 7.7, 7.8 y 12.3; **revisión de canibalización en la sección 13**; pregunta
T1 al final.
**12-12-2026**: palabra clave propia de la portada ("tiendas de fútbol online", pendiente de validar) y
revisión de la regla "una URL = una palabra clave principal" en todo el mapa: **sección 14**.
Entrada: `CLAUDE.md`, `docs/pipeline/01-research.md` (research v2 aprobado),
`docs/pipeline/02-ux.md` (UX v2 aprobado, decisiones finales al final del documento),
`docs/data/*.tsv` (Keyword Planner, España, español, nov-2025 a oct-2026) y respuestas del
usuario al PRE de este paso (dominio provisional `cortitayalpie.com`, marca ALPIE con eslogan
"Cortita y al pie", toda España sin SEO local).
Consumido por: ui-agent, architecture-agent, dev-agent, qa-agent; y por seo-agent [audit] en el
paso 15.

Regla aplicada: ningún volumen inventado. Cada cifra lleva su archivo de origen. Lo que no se ha
podido verificar está marcado **[PROVISIONAL]** o va a preguntas (sección 11).

---

## 0. Fuentes y cómo leer los volúmenes

| Código | Archivo / fuente | Contenido |
| --- | --- | --- |
| G | `keyword-planner-2026-12-05.tsv` | Genérica (botas, espinilleras, guantes, regalos, balón, sala) |
| INF | `keyword-planner-2026-12-05-120104.tsv` | Infantil (sin "niño/niña") |
| REG | `keyword-planner-2026-12-05-120135.tsv` | Regalos |
| ENT | `keyword-planner-2026-12-05-120203.tsv` | Entrenador y árbitro |
| ROPA | `keyword-planner-2026-12-05-120522.tsv` | Ropa y complementos (incluye camisetas) |
| PRE | `keyword-planner-2026-12-05-120603.tsv` | Precio y comparativas |
| JUG | `keyword-planner-2026-12-05-120635.tsv` | Jugadores y Mundial |
| MUJ | `keyword-planner-2026-12-05-121019.tsv` | Mujer |
| FE-BAL | `keyword-planner-2026-12-05-121453.tsv` | URL Fútbol Emotion, balones por tamaño |
| FE-N1/N2/N3 | `-121248` / `-121318` / `-121344` | URL Fútbol Emotion, botas de niño |
| FE-AG | `-121408` | URL Fútbol Emotion, botas niño césped artificial |
| FE-ESP | `-121429` | URL Fútbol Emotion, espinilleras de niño |
| AC | Autocompletar de Google (`suggestqueries`, hl=es, gl=es), consultado hoy 05-12-2026 | Existencia de la búsqueda, sin volumen |
| TR | Google Trends del research (sección 5.2) | Interés relativo y estacionalidad |

Lectura de los volúmenes:
- Keyword Planner da **rangos**, no cifras. Los archivos los exportan como 50 / 500 / 5.000 /
  50.000 / 500.000; en este documento se escriben como "rango 500", etc. (en Keyword Planner estos
  rangos corresponden normalmente a las franjas 10-100, 100-1.000, 1.000-10.000, 10.000-100.000).
  Las columnas de búsquedas mensuales vienen **vacías** en los 14 archivos (comprobado), así que
  la estacionalidad sale solo de Trends.
- **Tildes**: Keyword Planner agrupa la forma con y sin tilde (ejemplo: "botas de fútbol" y
  "botas de futbol" dan el mismo rango y la misma puja). El problema de la sección I del agente
  (contar solo la forma con tilde) no distorsiona estos datos.
- **"niño/niña"**: Google Ads retira esas palabras, pero **no siempre las escritas sin "ñ"**:
  "guantes portero nino" rango 5.000 (G) y "botas de futbol para ninos" rango 500 (FE-N2). Son
  la mejor medida disponible de la demanda infantil y se usan así en este documento.
- **Variantes agrupadas que inflan**: Keyword Planner a veces mete en el mismo grupo términos
  distintos. Caso claro: "bambas de futbol" (rango 50.000, puja 0,13-0,40 €) tiene exactamente
  el mismo rango y la misma puja que "botas de futbol"; su volumen propio **no se puede
  separar**. Igual con "nike phantom nike" o "adidas predator adidas". Se tratan como sinónimos,
  nunca como principal.
- "Competencia Alta" en Keyword Planner habla de **anuncios**, no de dificultad orgánica. La
  dificultad real (quién ocupa la primera página) **no se ha revisado**: Google España exige
  JavaScript y no hay herramienta de SERP (pendiente P5 del research). Por regla del agente,
  **todas las decisiones de este documento quedan provisionales hasta revisar la SERP**
  (pregunta Q10).

---

## MODO [strategy]

## 1. Estado general

**Aprobado con cambios.** El research y el UX dan una base sólida (nichos, colecciones,
categoría principal única, filtros no indexables, idiomas D19). Este paso fija slugs, asigna una
palabra clave principal por URL, cambia cuatro decisiones del mapa del UX por motivos de
canibalización o de contenido fino (sección 7.10) y detecta un **riesgo de marca** que conviene
resolver antes de comprar el dominio (sección 9).

## 2. Conclusiones

1. La demanda útil para el negocio está en **producto + modificador de público, superficie o
   precio**, con rangos 500-5.000 y búsquedas de familias: "botas de futbol sin cordones" (5.000),
   "botas de futbol cesped artificial" (5.000), "botas de futbol multitacos" (5.000), "botas de
   futbol baratas" (5.000), "guantes portero nino" (5.000), "espinilleras pequeñas" (5.000),
   "espinilleras personalizadas" (5.000), "balon talla 4/5/3" (500 cada una), "botas lamine
   yamal" / "botas mbappe" / "botas bellingham" (5.000). Son la base del lanzamiento.
2. Los términos de rango 50.000 ("botas de fútbol", "zapatillas fútbol sala", "balón de fútbol",
   "camisetas de fútbol", camisetas de club) son el techo de cada hub, pero con un dominio nuevo
   y sin autoridad son **objetivo a largo plazo**: los hubs se construyen para ellos y se
   posicionan a través de sus subpáginas.
3. Se descartan búsquedas grandes que no son del público o no son de compra: navegacionales de
   tiendas ("futbolemotion" 500.000, "real madrid oficial tienda" 50.000, "barça tienda oficial"
   5.000), ambiguas ("guantes" 50.000, "espinilleras" a secas comparte con kick boxing, MMA y
   hockey, "tarjeta amarilla" 5.000), de otro deporte ("botas de futbol americano") y de
   **réplicas** ("camisetas futbol replicas" 5.000), que chocan con "marca y confianza antes que
   volumen".
4. La demanda de **regalo** es pequeña por término (rango 500 el general, 50 los de ocasión) pero
   muy estacional (pico en diciembre, segundo en mayo según TR) y con poca competencia con
   criterio (research 8.2). Se cubre con menos páginas y más completas: regalos por tramo de edad
   y por receptor; el presupuesto pasa a filtro.
5. La marca es el punto débil: "alpie" en el autocompletar lleva a otras entidades (entre ellas
   "alpie calzado") y "cortita y al pie" ya tiene usos con tienda, camisetas, radio, podcast y
   fútbol 5. Hay mitigación técnica (sección 9), pero la decisión de dominio y la comprobación de
   marca registrada deben hacerse **antes de comprar** (Q1 y Q2).

---

## 3. Mapa de páginas (palabra clave principal por URL)

Mercado único: **España, castellano**. Leyenda de prioridad: **P1** lanzamiento (páginas
aprobadas en el UX + ampliación A4: balones, camisetas, botas por jugador), **P2** siguiente
tanda (cuando haya feeds y catálogo), **P3** más adelante o según Search Console.
Formato del title: plantilla de la sección 7.4; máximo ~60 caracteres incluido " | ALPIE".

**v2 (06-12-2026): catálogo y contenido separados en la URL** (decisión del usuario; detalle en 7.1,
cambios en la sección 12). Cómo leer las tablas:
- URL que empieza por `/{categoria}/` = **catálogo**: listados que salen solos de los productos (hub
  y sus filtros fijos: público, superficie, cierre, talla, marca…). `/producto/{slug}/` = ficha.
- URL que empieza por `/guias/` = **contenido**: todo lo que lleva texto o selección editorial y se
  hace en el panel con plantillas de bloques (guías, listas "las X mejores", "por menos de X €",
  landings, regalos, jugadores, páginas sobre una marca o un producto). Una sola carpeta, sin
  subcarpetas.
- **v2.1 (06-12-2026, respuestas U1-U6 del usuario)**: ya no queda ningún [PENDIENTE Un]. Nuevas
  **secciones transversales del catálogo** en la raíz: `/ofertas/`, `/mas-vendidos/` y una por marca
  (`/nike/`, `/adidas/`…), con filtro por categoría y, al elegir una, los filtros propios de ese tipo
  de producto. Las líneas de modelo (Predator, Mercurial…) y los balones oficiales pasan a **guías con
  consulta** en `/guias/` y sus versiones son fichas. Detalle en 7.1, tabla de cambios en 12.3 y
  revisión de canibalización en la sección 13.

### 3.1 Portada y páginas de entrada

| Prio | URL | Principal | Rango (archivo) | Secundarias | Intención | Title de ejemplo | H1 de ejemplo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | `/` | **Propuesta 12-12-2026 (pendiente de validar, sección 14): "tiendas de fútbol online"**. Antes: marca ("alpie", "cortita y al pie"), que pasa a `/quienes-somos/` y a todas las páginas vía el nombre del sitio | "tienda de futbol online" 50 (FE-N1, `-121248`); AC sí. Grupo "tienda(s) de fútbol" 5.000 (FE-N1, FE-ESP) | tiendas de fútbol 5.000; tienda de futbol 5.000; tienda futbol 500 (FE-ESP); tiendas de futbol en españa 50 (FE-ESP) | Comercial (comparar tiendas) | Tiendas de fútbol online: compara precios \| Cortita y al pie | Tiendas de fútbol online, comparadas con criterio (antetítulo SEO; título comercial "Fútbol sin rodeos.") |
| P1 | `/para-ninos-y-ninas/` | Ninguna (página de navegación) | - | - | Navegación | Fútbol para niños y niñas: qué necesitan | Para mi hijo o hija |
| P1 | `/para-regalar/` (nuevo slug, el UX no lo fijaba) | Ninguna (página de navegación; enlaza al hub de regalos) | - | - | Navegación | - | Para regalar |
| P1 | `/para-mi/` | Ninguna | - | - | Navegación | - | Para mí |

Las tres páginas de entrada llevan `noindex, follow` al lanzar: no responden a una búsqueda
propia y competirían con los hubs ("futbol para ninos" rango 500 en FE-ESP es ambigua: escuelas,
clases, juegos). Se reevalúa con Search Console.

### 3.1.1 Secciones transversales del catálogo: marcas, ofertas y más vendidos (v2.1, 06-12-2026)

Decisión del usuario (respuestas U3 y U4, 06-12-2026): ofertas, más vendidos y cada marca son
**secciones propias del catálogo**, en la raíz, que reúnen todos los tipos de producto. Arriba, filtro
"Categoría"; al elegir una, aparecen los filtros propios de ese tipo (balones: talla, color, uso;
botas: superficie, cierre, público…). Cuando una combinación sección × categoría tiene **búsqueda
medida (rango 500 o más) y 6 o más productos**, tiene **una sola URL** con forma `/{hub}/{marca}/` o
`/{hub}/ofertas/`, a la que se llega desde el hub y desde la sección (el filtro "Botas" de `/nike/`
es un enlace a `/botas-de-futbol/nike/`). Las demás combinaciones son parámetro `noindex` (7.2).

| Prio | URL | Principal | Rango (archivo) | Secundarias | Intención | Title de ejemplo | Indexación |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P2 | `/nike/` | nike fútbol **[PROVISIONAL: SERP sin revisar; puede ser navegacional hacia la web de Nike]** | 5.000 (FE-N1) | - ("botas nike" va a `/botas-de-futbol/nike/`) | Comercial (marca) / posible navegacional | Nike fútbol: botas, balones y guantes \| ALPIE | Indexable (reglas de catálogo, 7.3) |
| P2 | `/adidas/` | adidas fútbol [PROVISIONAL, igual] | 5.000 (G) | - | Ídem | adidas fútbol: botas, balones y guantes \| ALPIE | Ídem |
| P2 | `/puma/` | puma fútbol | 500 (FE-N1) | - | Ídem | - | Ídem |
| P2 | `/new-balance/` | new balance fútbol | 500 (FE-N1) | - | Ídem | - | Ídem |
| P2 | `/joma/` | joma fútbol | Sin dato ("joma futbol" no devuelve dato) | - | Ídem | - | Indexable si cumple 7.3; sin demanda medida, se revisa con Search Console |
| P2 | `/ofertas/` | outlet fútbol **[PROVISIONAL: "outlet de fútbol" puede ser navegacional hacia outlets de tiendas; "futbol emotion outlet" 500 está descartada]** | "outlet futbol" 500, "outlet de fútbol" 500 (FE-ESP) | ofertas de fútbol (sin dato) | Comercial (oferta) | Ofertas y outlet de fútbol con precio comprobado \| ALPIE | Indexable con texto propio aunque tenga pocos productos (temporada baja); sin ofertas válidas muestra "ahora no hay ofertas" y enlaza a las guías de "baratas", nunca 404 |
| P2 | `/mas-vendidos/` | Ninguna (navegación) | "botas de futbol mas vendidas" 50 (PRE) es la única medida y va a su guía (3.2) | - | Navegación | Lo más vendido en fútbol, por categoría \| ALPIE | **Solo se publica con fuente válida** (CLAUDE.md); `noindex, follow` |

Combinaciones con URL fija (las demás, parámetro `noindex`):

| Prio | URL | Llega desde | Principal | Rango (archivo) |
| --- | --- | --- | --- | --- |
| P2 | `/botas-de-futbol/nike/`, `/adidas/`, `/puma/`, `/new-balance/`, `/under-armour/`, `/joma/` | `/botas-de-futbol/` (filtro Marca) y `/{marca}/` (filtro Categoría) | botas de fútbol {marca} | Nike 50.000; adidas, puma, new balance, under armour 5.000; joma 500 (G) |
| P2 | `/zapatillas-futbol-sala/adidas/`, `/zapatillas-futbol-sala/joma/` | `/zapatillas-futbol-sala/` y `/{marca}/` | zapatillas fútbol sala {marca} | 5.000 cada una (G, FE-N1) |
| P2 | `/botas-de-futbol/ofertas/` | `/botas-de-futbol/` y `/ofertas/` | ofertas botas de fútbol | 500 (G, PRE) |
| P2 | `/zapatillas-futbol-sala/ofertas/` | `/zapatillas-futbol-sala/` y `/ofertas/` | zapatillas fútbol sala oferta | 500 (G, PRE); "zapatillas fútbol sala outlet" 500 (G, PRE) |
| P2 | `/guantes-de-portero/ofertas/` | `/guantes-de-portero/` y `/ofertas/` | ofertas guantes de portero | 500 (G, FE-N1) |
| P3 | `/zapatillas-futbol-sala/puma/`; `/balones-de-futbol/{adidas, nike, puma}/`; `/guantes-de-portero/{adidas, nike, puma}/`; `/espinilleras/{nike, adidas}/` | Hub y sección de marca | {tipo} {marca} | 500 cada una (G, FE-N1, FE-BAL, FE-ESP) |
| P3 | `/camisetas-de-futbol/ofertas/` | `/camisetas-de-futbol/` y `/ofertas/` | camisetas de fútbol ofertas | 500 (FE-ESP); "outlet camisetas futbol" 500 (ROPA). Solo con tiendas de producto legítimo (Q7, nunca réplicas) |

"Más vendidos" por categoría **no** tiene URL de catálogo: la búsqueda "botas de fútbol más
vendidas" (50, PRE) la cubre una guía con consulta, `/guias/botas-de-futbol-mas-vendidas/` (3.2),
con fuente y fecha visibles, y el filtro "Botas" de `/mas-vendidos/` enlaza a ella.

### 3.2 Botas de fútbol

| Prio | URL | Principal | Rango (archivo) | Secundarias / sinónimos | Intención | Title de ejemplo | H1 de ejemplo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | `/botas-de-futbol/` | botas de fútbol | 50.000 (G) | botas futbol 5.000 (G); tacos de futbol 5.000 (G); botas de tacos 500 (G); bambas de fútbol (sinónimo, volumen no separable) | Comercial (categoría) | Botas de fútbol: cuál elegir según campo y edad \| ALPIE | Botas de fútbol: elige por campo, edad y presupuesto |
| P1 | `/botas-de-futbol/ninos/` | botas de fútbol para niños | 500 como "botas de futbol para ninos" (FE-N2/N3/AG/ESP) | botas de futbol infantiles 50 (INF); botas de futbol junior 50 (G); botas de futbol nino 50 (FE-N2); botas de futbol con velcro 50 (INF); botas de futbol niña (AC; "botas de futbol chica" 50 G); botas de futbol talla 23-36 (50 cada una, FE-N2) | Comercial | Botas de fútbol para niños y niñas: cuál elegir \| ALPIE | Botas de fútbol para niños y niñas |
| P1 | `/botas-de-futbol/sin-cordones/` | botas de fútbol sin cordones | 5.000 (G, FE-N2) | botas futbol sin cordones 500 (G); botas sin cordones 500 (FE-N2); botas de futbol sin cordones niños (AC); adidas/nike/predator sin cordones 500 (G) | Comercial | Botas de fútbol sin cordones para niños y adultos \| ALPIE | Botas de fútbol sin cordones |
| P1 | `/botas-de-futbol/cesped-artificial/` | botas de fútbol césped artificial | 5.000 (G) | botas futbol cesped artificial 5.000 (G); botas de futbol ag 5.000 (G); botas cesped artificial 500 (G); botas de futbol para cesped artificial 500 (G); botas fútbol césped artificial ag 500 (G); botas de futbol tacos ag 500 (G) | Comercial | Botas de fútbol para césped artificial (AG) \| ALPIE | Botas de fútbol para césped artificial |
| P1 | `/botas-de-futbol/multitacos/` | botas multitacos | "botas de futbol multitacos" 5.000 (G) | multitacos 5.000 (G); botas multitaco 5.000 (G); zapatillas multitacos 5.000 (G); botas de futbol turf 500 (G); botas turf hombre 500 (G) | Comercial | Botas multitacos (turf): para qué campo sirven \| ALPIE | Botas de fútbol multitacos |
| P1 | `/botas-de-futbol/cesped-natural/` | botas FG | "botas fg" 500 (G) | botas de futbol fg 500 (G); botas de futbol cesped 500 (G); botas futbol cesped 500 (G); botas de futbol mg 500 (G) | Comercial | Botas FG para césped natural: cuáles elegir \| ALPIE | Botas de fútbol FG para césped natural (usuario, 13-12-2026, 15-seo B2) |
| P1 | `/botas-de-futbol/mujer/` | botas de fútbol mujer | 500 (G) | botas futbol mujer 500 (G); botas de futbol mujer cesped artificial / baratas (AC) | Comercial | Botas de fútbol de mujer: modelos y tallas \| ALPIE | Botas de fútbol de mujer |
| P1 | `/guias/botas-de-futbol-baratas/` (U2 = B: guía de tono desenfadado; usa "baratas" a propósito, sin disfrazarlo de "económicas") | botas de fútbol baratas | 5.000 (G, PRE) | botas futbol baratas 500 (G); botas de futbol economicas 50 (PRE); botas de futbol calidad precio 50 (PRE); botas de futbol baratas niño (AC); botas nike baratas 50 (FE-N1); botas adidas baratas 50 (PRE) | Comercial | Botas de fútbol baratas: las mejores por precio \| ALPIE | Botas de fútbol baratas (y que aguantan) |
| P1 | `/guias/botas-de-futbol-por-menos-de-30-euros/` | botas de fútbol por menos de 30 euros | 50 (PRE, FE-N2) | botas de futbol 30 euros 50 (FE-N2); "por menos de 20 €" (AC) | Comercial (lista) | Las {N} mejores botas de fútbol por menos de 30 € \| ALPIE | Las {N} mejores botas de fútbol por menos de 30 € |
| P1 | `/guias/botas-de-futbol-por-menos-de-50-euros/` | botas de fútbol por menos de 50 euros | 50 (G, PRE) | botas de futbol 50 euros / por 50 euros 50 (FE-N2); mejores botas por menos de 50 euros (AC) | Comercial (lista) | Las {N} mejores botas de fútbol por menos de 50 € \| ALPIE | Igual al title sin marca |
| P1 | `/guias/botas-de-futbol-por-menos-de-100-euros/` | botas de fútbol por menos de 100 euros | "botas de futbol 100 euros" 50 (FE-N2) | botas de futbol gama media 500 (G); mejores botas por menos de 100 euros (AC) | Comercial (lista) | Las {N} mejores botas de fútbol por menos de 100 € \| ALPIE | Igual al title sin marca |
| P1 | `/guias/mejores-botas-de-futbol/` | mejores botas de fútbol | 500 (G, PRE) | las mejores botas de futbol 500 (G); mejores botas de futbol para niños / multitaco / cesped artificial (AC); comparativa botas futbol 50 (PRE) | Comercial-investigación (ranking) | Mejores botas de fútbol {año}: selección por perfil \| ALPIE | Las mejores botas de fútbol de {año}, por perfil |
| P1 (solo con fuente válida) | `/guias/botas-de-futbol-mas-vendidas/` (guía con consulta: listado automático según la fuente, con fuente y fecha visibles; v2.1) | botas de fútbol más vendidas | 50 (PRE) | - | Comercial | Botas de fútbol más vendidas en {fuente} ({mes} {año}) \| ALPIE | Las botas de fútbol más vendidas (fuente y fecha) |
| P1 | `/guias/botas-de-jugadores/` | botas de jugadores (hub) | Sin dato propio; suma de las páginas de jugador | - | Comercial / fan | Botas de los jugadores: qué llevan y alternativas \| ALPIE | Botas de jugadores |
| P1 | `/guias/botas-lamine-yamal/` | botas lamine yamal | 5.000 (JUG) | botas lamine yamal niño / 2026 / f50 (AC) | Comercial / fan | Botas de Lamine Yamal: cuáles lleva y versión niño \| ALPIE | Botas de Lamine Yamal |
| P1 | `/guias/botas-mbappe/` | botas mbappe | 5.000 (G) | botas de mbappe 500; botas de futbol mbappe 500; botas kylian mbappé 500; botas nike mbappe 500 (G); botas mbappe niño (AC) | Comercial / fan | Botas de Mbappé: modelo actual y versión niño \| ALPIE | Botas de Mbappé |
| P1 | `/guias/botas-bellingham/` | botas bellingham | 5.000 (JUG) | bellingham botas 500; botas de bellingham 500 (JUG) | Comercial / fan | Botas de Bellingham: modelo y alternativas \| ALPIE | Botas de Bellingham |
| P2 | `/guias/botas-{messi, cristiano-ronaldo, vinicius, pedri, haaland, neymar, griezmann}/` | botas {jugador} | 500 cada una (G, JUG, PRE) | botas cr7 500; botas de futbol messi 500; botas vini jr 500… | Comercial / fan | Botas de {Jugador}: modelo y alternativas \| ALPIE | Botas de {Jugador} |
| P1 | `/guias/botas-alexia-putellas/` | botas alexia putellas | 500 (G, JUG) | - | Comercial / fan | Botas de Alexia Putellas: modelo y alternativas \| ALPIE | Botas de Alexia Putellas |
| P2 | `/botas-de-futbol/hombre/` | botas de fútbol hombre | 500 (G) | botas futbol hombre 500; botas cesped artificial hombre 500; botas multitaco hombre 500 (G) | Comercial | Botas de fútbol de hombre por campo y precio \| ALPIE | Botas de fútbol de hombre |
| P2 | `/botas-de-futbol/nike/` (y `/adidas/`, `/puma/`, `/new-balance/`, `/under-armour/`, `/joma/`). **Una sola URL**: se llega desde el filtro Marca de `/botas-de-futbol/` y desde el filtro Categoría de `/nike/` (3.1.1) | botas de fútbol nike | 50.000 (G); adidas 5.000, puma 5.000, new balance 5.000, under armour 5.000, joma 500 (G) | nike botas de futbol 50.000 (G); botas nike 5.000 (FE-AG); botas futbol nike 5.000 (G) | Comercial (marca) | Botas de fútbol Nike: Mercurial, Phantom y Tiempo \| ALPIE | Botas de fútbol Nike |
| P2 | `/guias/adidas-predator/` (v2.1: un modelo no es categoría; **guía con consulta**: qué versión elegir + listado automático de todas las versiones, que son fichas). Igual: `/guias/nike-mercurial/` ("botas nike mercurial" 5.000, FE-N1, G), `/guias/nike-phantom/` ("botas nike phantom" 5.000), `/guias/nike-tiempo/` ("nike tiempo" 5.000, FE-N1), `/guias/adidas-f50/` ("botas f50" 5.000, G), `/guias/adidas-copa/` ("adidas copa" 5.000, FE-N1), `/guias/puma-future/` ("puma future" 5.000, FE-N1) | botas adidas predator | 5.000 (G) | adidas predator 50.000 (FE-N1, posible agrupación y **ambigua**: "guantes adidas predator" 5.000, G); botas predator 5.000; botas de futbol predator 5.000; predator botas 5.000 (G); adidas predator ag / pro 5.000 (FE-N1, también las cubren las fichas) | Comercial (modelo) | adidas Predator: qué versión elegir y precios \| ALPIE | adidas Predator: versiones y para quién es cada una |
| P2 | `/botas-de-futbol/ofertas/` (catálogo; una sola URL, se llega desde `/botas-de-futbol/` y desde el filtro Categoría de `/ofertas/`) | ofertas botas de fútbol | 500 (G) | outlet botas de futbol 500; botas de futbol rebajas 500; botas de futbol black friday 500 (G); botas de futbol alta gama baratas 500 (PRE) | Comercial (oferta) | Ofertas de botas de fútbol con precio comprobado \| ALPIE | Ofertas de botas de fútbol |
| P3 | `/botas-de-futbol/tacos-aluminio/` | botas de tacos de aluminio | 500 (G) | botas aluminio 500 (FE-N1) | Comercial | - | - |
| P3 | `/guias/botas-de-futbol-para-porteros/` (sin atributo "para portero" con fuente es selección editorial; si al activarla existe ese atributo, pasa a `/botas-de-futbol/porteros/`) | botas de fútbol para porteros | 500 (FE-AG) | - | Comercial | - | - |
| P3 | `/botas-de-futbol/pie-ancho/` | botas de fútbol para pie ancho | 500 (FE-N2) | mejores botas para pie ancho (AC) | Comercial | Solo si hay datos de horma con fuente (regla del UX) | - |

`/botas-de-futbol/sala/` **no existe**: "botas de futbol sala" (5.000, G) va como secundaria
de `/zapatillas-futbol-sala/` (sección 6, caso C3).

### 3.3 Zapatillas de fútbol sala

| Prio | URL | Principal | Rango (archivo) | Secundarias / sinónimos | Intención | Title de ejemplo | H1 de ejemplo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | `/zapatillas-futbol-sala/` | zapatillas fútbol sala | 50.000 (G) | zapatillas de futbol sala 5.000; botas de futbol sala 5.000; botas futbol sala 5.000; zapatillas futsal 5.000; zapas de futbol sala 5.000; zapatos de futbol sala 5.000; bambas futbol sala 500; bambas de futbol sala 500; mejores zapatillas futbol sala 500 (G) | Comercial | Zapatillas de fútbol sala: cuáles elegir y precios \| ALPIE | Zapatillas de fútbol sala |
| P1 | `/zapatillas-futbol-sala/ninos/` | zapatillas fútbol sala niño | AC (KP: "zapatillas futbol sala infantil" 50, G/INF) | zapatillas futbol sala niño velcro (AC); zapatillas futbol sala velcro 500 (G); zapatillas futbol sala sin cordones 500 (G); botas de futbol sala junior 50 (G) | Comercial | Zapatillas de fútbol sala para niños y niñas \| ALPIE | Zapatillas de fútbol sala para niños y niñas |
| P1 | `/zapatillas-futbol-sala/mujer/` | zapatillas fútbol sala mujer | 500 (G) | - | Comercial | Zapatillas de fútbol sala de mujer \| ALPIE | Zapatillas de fútbol sala de mujer |
| P2 | `/zapatillas-futbol-sala/hombre/` | zapatillas fútbol sala hombre | 5.000 (G) | botas de futbol sala hombre 500; zapatillas futbol sala hombre baratas 500 (G) | Comercial | Zapatillas de fútbol sala de hombre \| ALPIE | Zapatillas de fútbol sala de hombre |
| P2 | `/guias/zapatillas-futbol-sala-baratas/` (guía desenfadada, U2) | zapatillas fútbol sala baratas | 500 (G) | zapatillas de futbol baratas 500 (FE-N1) ("zapatillas futbol sala hombre baratas" sigue en `/hombre/`). "Oferta" y "outlet" van a `/zapatillas-futbol-sala/ofertas/` (3.1.1) | Comercial | Zapatillas de fútbol sala baratas \| ALPIE | Zapatillas de fútbol sala baratas |

### 3.4 Balones

| Prio | URL | Principal | Rango (archivo) | Secundarias / sinónimos | Intención | Title de ejemplo | H1 de ejemplo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | `/balones-de-futbol/` | balón de fútbol | 50.000 (G) | pelota de futbol 50.000 (G); pelotas de futbol 50.000 (FE-BAL); balones de futbol 5.000 (FE-BAL); balon futbol 5.000; pelota futbol 5.000 (G) | Comercial | Balones de fútbol: qué pelota elegir por talla y uso \| ALPIE | Balones de fútbol |
| P1 | `/balones-de-futbol/talla-5/` | balón talla 5 | 500 (FE-BAL) | balon de futbol talla 5 500; balon futbol talla 5 500; talla balon futbol 11 500 (FE-BAL) | Comercial | Balón de fútbol talla 5: para quién es y cuál elegir \| ALPIE | Balones de fútbol talla 5 |
| P1 | `/balones-de-futbol/talla-4/` | balón talla 4 | 500 (INF, FE-BAL) | balon futbol talla 4 500; balon futbol 7 talla 500 (FE-BAL); balones talla 4 baratos 50 (INF) | Comercial | Balón de fútbol talla 4 (fútbol 7): cuál elegir \| ALPIE | Balones de fútbol talla 4 |
| P1 | `/balones-de-futbol/talla-3/` | balón talla 3 | 500 (FE-BAL) | balon futbol talla 3 500 (FE-BAL); balon de futbol para niños de 5 años (AC) | Comercial | Balón de fútbol talla 3 para los más pequeños \| ALPIE | Balones de fútbol talla 3 |
| P1 | `/balones-de-futbol/futbol-sala/` | balón fútbol sala | 5.000 (G) | balon de futbol sala 500; balon futsal 500; balones de futbol sala 500; talla balon futbol sala 500 (FE-BAL) | Comercial | Balones de fútbol sala: talla y modelos \| ALPIE | Balones de fútbol sala |
| P1 | `/guias/balon-del-mundial/` (v2.1: balón oficial = guía con consulta; cada versión, Pro, League, Club, mini…, es una ficha) | balón Mundial 2026 | 50.000 (JUG) | balon del mundial 5.000 (G); balon del mundial 2026 5.000 (G); pelota del mundial 5.000 (G); balon mundial 5.000 (PRE); balon oficial del mundial 500 (G) | Comercial / fan | Balón del Mundial 2026 (Trionda): versiones y precios \| ALPIE | Balón del Mundial 2026 |
| P1 | `/guias/balon-de-la-champions/` (guía con consulta, igual) | balón Champions | 5.000 (G) | balon de la champions 5.000; balon champions league 500 (G) | Comercial / fan | Balón de la Champions League: versiones y precios \| ALPIE | Balón de la Champions |
| P1 | `/guias/balon-de-la-liga/` (guía con consulta, igual) | balón de la Liga | 5.000 (G) | balon futbol liga 26 27 (AC) | Comercial / fan | Balón de LaLiga {temporada}: versiones y precios \| ALPIE | Balón de LaLiga |
| P2 | `/balones-de-futbol/personalizados/` | balón de fútbol personalizado | 500 (G) | balon personalizado 500; balon futbol personalizado 500 (G) | Comercial / regalo | Balones de fútbol personalizados \| ALPIE | Balones de fútbol personalizados |
| P2 | `/guias/balones-de-futbol-baratos/` (guía desenfadada, U2) | balones de fútbol baratos | 500 (G, PRE) | balones baratos de fútbol 500 (PRE) | Comercial | Balones de fútbol baratos que aguantan \| ALPIE | Balones de fútbol baratos |
| P3 | `/balones-de-futbol/real-madrid/` (y otros clubes) | balón del Real Madrid | 5.000 (G) | real madrid balon 5.000 (G) | Comercial / fan | - | - |

Aviso de la SERP de "pelota de futbol": el AC devuelve "dibujo", "png", "para colorear", "para
dibujar". Parte de su rango 50.000 no es de compra. Se usa como sinónimo en el hub, no como
página.

### 3.5 Guantes de portero

| Prio | URL | Principal | Rango (archivo) | Secundarias | Intención | Title de ejemplo | H1 de ejemplo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | `/guantes-de-portero/` | guantes de portero | 5.000 (G) | guantes portero 5.000 (G); guantes de futbol 500; guantes de portero de fútbol 500; mejores guantes de portero 500 (G, PRE); guantes de portero profesionales 500; guantes de portero fútbol sala 500 (G); guantes de arquero 500 (G, término latinoamericano) | Comercial | Guantes de portero: cómo elegirlos y precios \| ALPIE | Guantes de portero |
| P1 | `/guantes-de-portero/ninos/` | guantes de portero niño | "guantes portero nino" 5.000 (G) | guantes de portero infantil 50; guantes portero infantil 50 (G, INF); guantes de portero niño 4 / 5 / 8 años (AC) | Comercial | Guantes de portero para niños: talla y modelos \| ALPIE | Guantes de portero para niños |
| P2 | `/guias/guantes-de-portero-baratos/` (guía desenfadada, U2) | guantes de portero baratos | 500 (G, PRE) | guantes baratos de portero 500 (FE-N1). "Ofertas guantes de portero" va a `/guantes-de-portero/ofertas/` (3.1.1) | Comercial | Guantes de portero baratos \| ALPIE | Guantes de portero baratos |

### 3.6 Espinilleras

| Prio | URL | Principal | Rango (archivo) | Secundarias | Intención | Title de ejemplo | H1 de ejemplo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | `/espinilleras/` | espinilleras de fútbol | "espinilleras futbol" 5.000 (G) | espinilleras 5.000 (G, ambigua, ver 4); espinilleras de fútbol 500; canilleras 500 / canilleras de futbol 500 (G, término latinoamericano); espinilleras con tobillera 500; espinilleras con calcetin 500 (G) | Comercial | Espinilleras de fútbol: tipos, tallas y precios \| ALPIE | Espinilleras de fútbol |
| P1 | `/espinilleras/pequenas/` [PROVISIONAL] | espinilleras pequeñas | 5.000 (G, FE-ESP) | espinillera pequeña 5.000 (G); mini espinilleras 500; espinilleras mini 500; mini espinilleras futbol 500 (G) | Comercial | Espinilleras pequeñas y mini espinilleras de fútbol \| ALPIE | Espinilleras pequeñas y mini |
| P1 | `/espinilleras/personalizadas/` | espinilleras personalizadas | 5.000 (FE-ESP) | personalizar espinilleras 5.000 (G); espinilleras futbol personalizadas 500; espinillera personalizada 500 (G) | Comercial / regalo | Espinilleras personalizadas con foto y nombre \| ALPIE | Espinilleras personalizadas |
| P1 | `/espinilleras/ninos/` | espinilleras niño | AC ("espinilleras niño 5/6/7/8 años"); KP: espinilleras infantiles 50 (G) | espinilleras infantiles para futbol 50 (G); espinilleras niña (AC) | Comercial | Espinilleras de fútbol para niños: cuáles elegir \| ALPIE | Espinilleras de fútbol para niños |

### 3.7 Regalos

v2: todas las páginas de regalos son **contenido** (selección editorial de ideas, no un tipo de
producto) y viven en `/guias/` sin subcarpeta, también la página principal (U1 = A) y el calendario de
adviento (U6 = B, padre "Regalos de fútbol" en la miga).

| Prio | URL | Principal | Rango (archivo) | Secundarias | Intención | Title de ejemplo | H1 de ejemplo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | `/guias/regalos-de-futbol/` | regalos de fútbol | 500 (G, REG) | regalos futbol 500; regalos fútbol originales 500; cosas de futbol para regalar 500; regalos para futboleros 500; regalos para futbolistas 500 (G, REG); regalos navidad futbol (AC) | Comercial / regalo | Regalos de fútbol originales por edad y precio \| ALPIE. **Nov-ene:** Regalos de fútbol para Navidad y Reyes {año} \| ALPIE | Regalos de fútbol (en temporada: "…para Navidad y Reyes") |
| P1 | `/guias/regalos-de-futbol-ninos-5-a-7-anos/` | regalos de fútbol para niños de 5, 6 y 7 años | Sin dato KP (retirado por edad); AC: 5, 6 y 7 años | regalos futboleros para niños (AC) | Regalo | Regalos de fútbol para niños de 5, 6 y 7 años \| ALPIE | Regalos de fútbol para niños de 5, 6 y 7 años (usuario, 13-12-2026, 15-seo B2) |
| P1 | `/guias/regalos-de-futbol-ninos-8-a-10-anos/` | … de 8, 9 y 10 años | Sin dato KP; AC: 8, 9 y 10 | - | Regalo | Regalos de fútbol para niños de 8, 9 y 10 años \| ALPIE | Regalos de fútbol para niños de 8, 9 y 10 años (usuario, 13-12-2026, 15-seo B2) |
| P1 | `/guias/regalos-de-futbol-ninos-11-y-12-anos/` | … de 11 y 12 años | Sin dato KP; AC: 11 y 12 | regalos para niños de 11 / 10 años futboleros (AC research) | Regalo | Regalos de fútbol para niños de 11 y 12 años \| ALPIE | Regalos de fútbol para niños de 11 y 12 años |
| P1 | `/guias/regalos-para-adolescentes-futboleros/` | regalos para adolescentes futboleros | AC | - | Regalo | Regalos para adolescentes futboleros \| ALPIE | Regalos para adolescentes futboleros |
| P1 | `/guias/regalos-para-ninas-futboleras/` | regalos para niñas futboleras | "regalos para niñas futbolistas" 50 (G) | regalo para jugadora de futbol (AC) | Regalo | Regalos para niñas futboleras y jugadoras \| ALPIE | Regalos para niñas futboleras |
| P1 | `/guias/regalos-para-entrenadores-de-futbol/` | regalos para entrenadores de fútbol | 500 (G, REG) | regalo personalizado entrenador futbol 50; regalo original entrenadores de futbol 50 (REG); regalos para entrenadores de futbol de niños / sala (AC) | Regalo | Regalos para entrenadores de fútbol por precio \| ALPIE | Regalos para entrenadores de fútbol |
| P1 | `/guias/regalos-para-arbitros-de-futbol/` | regalo para un árbitro de fútbol | AC | - | Regalo | Regalos para un árbitro de fútbol \| ALPIE | Regalos para árbitros |
| P1 | `/guias/calendarios-de-adviento-de-futbol/` | calendario de adviento de fútbol | 500 (REG) | calendario adviento futbol 500; calendarios de adviento futbol 500 (REG); calendario de adviento futbol {año} / niños (AC) | Comercial (estacional) | Calendarios de adviento de fútbol {año} \| ALPIE | Calendarios de adviento de fútbol |
| P1 | `/guias/regalos-de-futbol-baratos/` (sustituye a las 5 páginas por presupuesto del UX) | regalos de fútbol baratos | 50 (G, REG) | regalo amigo invisible futbol 50; ideas amigo invisible futbol 50 (REG) | Regalo | Regalos de fútbol baratos: hasta 10, 20 y 40 € \| ALPIE | Regalos de fútbol baratos |
| P2 | `/guias/regalos-de-comunion-futboleros/` | regalo de comunión futbolero | "regalo comunion futbol" 50 (REG) | balones para regalar comunion 50 (REG); regalo comunion niño futbol (AC) | Regalo (estacional) | Regalos de comunión para niños futboleros \| ALPIE | Regalos de comunión para futboleros |
| P2 | `/guias/regalos-dia-del-padre-futbolero/` | regalo día del padre futbolero | "dia del padre futbolero" 50 (REG) | regalo dia del padre futbol (AC) | Regalo (estacional) | Regalos del Día del Padre para futboleros \| ALPIE | Regalos del Día del Padre futbolero |
| P2 | `/guias/regalos-para-hombres-futboleros/` | regalos para hombres futboleros | AC | regalo de futbol para mi novio 50; ideas regalos para mi novio futbolista 50 (G, REG); regalos para padres futboleros (AC) | Regalo | Regalos para hombres futboleros por precio \| ALPIE | Regalos para hombres futboleros |
| P2 | `/guias/regalos-{atletico-de-madrid, betis, barcelona}/` | regalos atlético de madrid | 500 cada uno (G, REG) | cosas del betis para regalar 500 (G) | Regalo / fan | Regalos del Atlético de Madrid \| ALPIE | Regalos del Atlético de Madrid |
| P3 | `/guias/regalos-de-futbol-para-mujer/` | regalos de fútbol para mujer | AC | - | Regalo | - | - |

### 3.8 Camisetas y ropa

| Prio | URL | Principal | Rango (archivo) | Secundarias | Intención | Title de ejemplo | H1 de ejemplo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | `/camisetas-de-futbol/` | camisetas de fútbol | 50.000 (ROPA) | camiseta de futbol 50.000; camisetas futbol 50.000; mejores camisetas de futbol 5.000 (ROPA) | Comercial | Camisetas de fútbol: versiones, tallas y precios \| ALPIE | Camisetas de fútbol |
| P1 | `/camisetas-de-futbol/mujer/` | camiseta fútbol mujer | 500 (ROPA, MUJ) | camisetas futbol femenino 500; camisetas mujer fútbol 500; camiseta barça femenino 500; camiseta real madrid femenino / chica 500; camiseta atletico de madrid mujer 500; camiseta betis mujer 500 (MUJ/ROPA) | Comercial | Camisetas de fútbol de mujer: clubes y selección \| ALPIE | Camisetas de fútbol de mujer |
| P1 | `/camisetas-de-futbol/seleccion-espanola/` | camiseta selección española | 50.000 (ROPA) | camiseta españa mundial 50.000 (JUG); camiseta de la selección española 5.000; equipacion seleccion española 5.000; nueva camiseta seleccion española 5.000 (ROPA); camiseta seleccion española femenina 500 (ROPA, MUJ); camiseta españa mundial mujer 500 (JUG) | Comercial / fan | Camiseta de la selección española: versiones y precios \| ALPIE | Camiseta de la selección española |
| P2 | `/guias/camiseta-{lamine-yamal, …}/` | camiseta lamine yamal | 5.000 (JUG) | camiseta mbappe 5.000; camiseta pedri españa 5.000; camiseta alexia putellas 500 (ROPA) | Comercial / fan | Camiseta de Lamine Yamal: versiones y tallas \| ALPIE | Camiseta de Lamine Yamal |
| P2 | `/camisetas-de-futbol/personalizadas/` | camisetas de fútbol personalizadas | 5.000 (ROPA) | camisetas futbol personalizadas 5.000 (ROPA) | Comercial | - | - |
| P3 [PROVISIONAL] | `/camisetas-de-futbol/retro/` | camisetas retro de fútbol | 50.000 (ROPA) | camiseta futbol vintage 5.000 (ROPA) | Comercial | Solo con tiendas que vendan retro con licencia (riesgo de réplicas, Q7) | - |
| P2 | `/ropa-de-futbol/` | ropa de fútbol | 500 (FE-ESP) | ropa futbol 500 (FE-ESP) | Comercial | Ropa de fútbol: medias, calcetines y más \| ALPIE | Ropa de fútbol |
| P2 | `/ropa-de-futbol/calcetines-antideslizantes/` | calcetines antideslizantes fútbol | 5.000 (ROPA) | calcetines grip futbol 500; calcetines de futbol antideslizantes 500; calcetines futbol 5.000 (ROPA) | Comercial | Calcetines antideslizantes de fútbol (grip) \| ALPIE | Calcetines antideslizantes de fútbol |
| P2 | `/ropa-de-futbol/medias/` | medias de fútbol | 500 (ROPA) | medias cortadas futbol 500; medias de futbol sin pie 500; calcetas de futbol 500 (ROPA) | Comercial | Medias de fútbol: enteras, cortadas y sin pie \| ALPIE | Medias de fútbol |
| P3 | `/ropa-de-futbol/bolsas-para-botas/` | bolsa para botas de fútbol | 500 (ROPA) | bolsa botas futbol 500 (ROPA) | Comercial | - | - |

### 3.9 Entrenador, árbitro y porterías (visibles por decisión del usuario)

| Prio | URL | Principal | Rango (archivo) | Secundarias | Intención | Title de ejemplo | H1 de ejemplo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | `/material-de-entrenamiento/` | material de entrenamiento de fútbol | 500 (ENT) | material entrenamiento futbol 500; materiales de fútbol 500 (ENT); kit entrenamiento fútbol niños (AC) | Comercial | Material de entrenamiento de fútbol para entrenadores \| ALPIE | Material de entrenamiento de fútbol |
| P1 | `/material-de-entrenamiento/pizarras-tacticas/` | pizarra de fútbol | "pizarra futbol" 500 (ENT) | pizarra tactica 500; pizarra entrenador futbol 500; pizarra magnetica futbol 500; pizarra futbol sala 500 (ENT); carpeta entrenador futbol 50 (ENT) | Comercial | Pizarras tácticas de fútbol para entrenadores \| ALPIE | Pizarras tácticas de fútbol |
| P2 | `/material-de-entrenamiento/conos/` | conos de fútbol | 500 (ENT) | conos futbol 500; conos de entrenamiento 500 (ENT) | Comercial | Conos de entrenamiento de fútbol \| ALPIE | Conos de entrenamiento de fútbol |
| P2 | `/material-de-entrenamiento/petos/` | petos de fútbol | 500 (ENT) | petos futbol 500; peto de fútbol 500 (ENT) | Comercial | Petos de fútbol para entrenar \| ALPIE | Petos de fútbol |
| P2 | `/material-de-entrenamiento/escaleras-de-agilidad/` | escalera de agilidad | 500 (ENT) | escalera de coordinacion 500 (ENT) | Comercial | Escaleras de agilidad para fútbol \| ALPIE | Escaleras de agilidad |
| P1 | `/porterias-de-futbol/` | mini porterías de fútbol | 500 (ENT) | mini porteria futbol 500; porteria plegable 500; porteria futbol plegable 500; miniporterias 500 (ENT); porterias futbol niños (AC) | Comercial / regalo | Mini porterías de fútbol y porterías plegables \| ALPIE | Mini porterías de fútbol para casa y entrenar (usuario, 13-12-2026, 15-seo B2) |
| P1 | `/material-de-arbitro/` | silbato de árbitro | "silbato arbitro" 500 (ENT) | silbato de arbitro 500; silbato arbitro profesional 500; pito de arbitro 500; silbatos fox 40 classic 500; tarjetas arbitro 500; tarjetas de arbitro 500 (ENT) | Comercial | Silbato de árbitro, tarjetas y material para arbitrar \| ALPIE | Silbato de árbitro y material para arbitrar (usuario, 13-12-2026, 15-seo B2) |

### 3.10 Guías (contenido informativo con salida al producto)

v2: siguen en `/guias/`; dos slugs cambian para llevar la búsqueda principal (`tacos-fg-ag-mg-tf`,
`camisetas-de-futbol-baratas-y-fiables`).

| Prio | URL | Principal | Rango (archivo) | Secundarias | Enlaza a | Title de ejemplo | H1 de ejemplo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | `/guias/tallas-de-balon-de-futbol/` | talla de balón de fútbol | "talla balones de futbol" 500 (FE-BAL) | tallas balones futbol 500; talla balon futbol 11 500; talla balon futbol sala 500 (FE-BAL); que talla de balon se usa en futbol 7 / 11 / sala (AC) | `/balones-de-futbol/talla-3/4/5/` | Qué talla de balón de fútbol usar según edad y categoría \| ALPIE | Qué talla de balón de fútbol necesitas |
| P1 | `/guias/talla-de-guantes-de-portero/` | talla de guantes de portero | 500 (G) | talla guantes portero 500 (G); talla de guantes de portero para niño de 5…14 años (AC) | `/guantes-de-portero/ninos/` | Talla de guantes de portero: cómo medir la mano \| ALPIE | Talla de guantes de portero |
| P1 | `/guias/talla-de-botas-de-futbol/` | qué talla de botas de fútbol | AC ("botas de futbol que talla escoger"); tallas sueltas 50 (FE-N2) | botas de futbol talla 39 500 (G) | `/botas-de-futbol/ninos/`, fichas | Qué talla de botas de fútbol elegir (niños y adultos) \| ALPIE | Qué talla de botas de fútbol elegir (usuario, 13-12-2026, 15-seo B2) |
| P1 | `/guias/tacos-fg-ag-mg-tf/` | tacos FG, AG, MG y TF | "tacos fg" 500; "suela fg" 500; "tacos mg" 500 (G, FE-N2) | diferencia entre botas ag y fg 50; diferencia tacos y multitacos 50; botas fg significado 50; botas multitaco para que sirven 50 (G, FE-N3, FE-AG) | Páginas de superficie | Tacos FG, AG, MG y TF: qué significa cada suela \| ALPIE | Tacos FG, AG, MG y TF: qué significa cada uno (usuario, 13-12-2026, 15-seo B2) |
| P1 | `/guias/talla-de-espinilleras/` | talla de espinilleras | AC ("como saber que talla de espinilleras usar") | - | `/espinilleras/ninos/` | Talla de espinilleras: cómo elegirla \| ALPIE | Qué talla de espinilleras necesitas |
| P1 | `/guias/primeras-botas-de-futbol/` | primeras botas de fútbol | Sin dato (guía pedida en CLAUDE.md) | botas de fútbol para niños de 3…6 años (AC) | `/botas-de-futbol/ninos/` | Primeras botas de fútbol: qué comprar y qué no \| ALPIE | Las primeras botas de fútbol |
| P2 | `/guias/medidas-porteria-de-futbol/` | cuánto mide una portería de fútbol | Sin dato KP; TR: búsqueda relacionada principal de "porteria de futbol" | medidas portería fútbol 7 / sala (research) | `/porterias-de-futbol/` | Medidas de una portería de fútbol (11, 7 y sala) \| ALPIE | Cuánto mide una portería de fútbol |
| P2 | `/guias/balones-de-los-mundiales/` | balones de todos los mundiales | 500 (G, FE-BAL) | balon mundial 2010 5.000; balon del mundial 1994 / 1998 / 2002 / 2006 / 2014 / 2018 / 2022 500 cada uno (G) | `/guias/balon-del-mundial/` | Los balones de todos los Mundiales, de 1970 a 2026 \| ALPIE | Balones de los Mundiales |
| P2 | `/guias/camisetas-de-futbol-baratas-y-fiables/` | camisetas de fútbol baratas y fiables | "camisetas de fútbol baratas páginas fiables" 5.000 (ROPA) | camisetas de fútbol oficiales baratas 500 (ROPA) | `/camisetas-de-futbol/` | Camisetas de fútbol baratas y fiables: cómo distinguirlas \| ALPIE | Cómo comprar camisetas de fútbol sin llevarte una falsa |
| P2 | `/guias/cuidar-botas-de-futbol/` | cómo cuidar las botas de fútbol | Sin dato (guía pedida en CLAUDE.md) | - | `/botas-de-futbol/` | - | - |

Las guías llevan el criterio "talla después": si la equivalencia edad-talla no tiene fuente
(P12 del research), la guía explica cómo medir y remite a la tabla de la marca, sin inventar.

### 3.11 Fichas y páginas de servicio

| Tipo | URL | Principal | Ejemplo de title | Ejemplo de H1 | Indexación |
| --- | --- | --- | --- | --- | --- |
| Ficha de producto | `/producto/{marca}-{modelo}-{version}-{suela}-{publico}/` p. ej. `/producto/adidas-predator-club-fg-mg-nino/` | Nombre comercial exacto del modelo y versión ("adidas predator club niño", "joma top flex" 5.000 G) | adidas Predator Club FG/MG niño: precios y análisis \| ALPIE | adidas Predator Club FG/MG (niño) | Reglas 7.3 |
| Asistente | `/encuentra-tu-bota/` | qué botas de fútbol comprar (sin dato) | Encuentra tu bota de fútbol en 4 preguntas \| ALPIE | ¿Qué botas necesitas? | Indexable |
| Resultado | `/encuentra-tu-bota/resultado?…` | - | - | - | noindex, follow |
| Comparador | `/comparar?ids=…` | - | - | - | noindex + Disallow |
| Búsqueda | `/buscar?q=…` | - | - | - | noindex + Disallow |
| Más vendidos (sección de catálogo, v2.1) | `/mas-vendidos/` | - | Lo más vendido en fútbol, por categoría \| ALPIE | - | Solo con fuente válida; noindex, follow (las guías que enlaza sí se indexan). Ver 3.1.1 |
| Cómo elegimos | `/como-elegimos/` | - | Cómo elegimos y cómo nos financiamos \| ALPIE | Cómo elegimos lo que recomendamos | Indexable (confianza) |
| Quiénes somos | **Sin página propia** (usuario, 13-12-2026, 15-seo pregunta 2 A): es una sección de `/como-elegimos/`; la marca no es principal de ninguna URL y la portada sale por el nombre del sitio | - | - | - | - |
| Legales | `/aviso-legal/`, `/privacidad/`, `/cookies/`, `/afiliacion/`, `/autenticidad-camisetas/` | - | - | - | `/afiliacion/` indexable; resto noindex, follow |
| Newsletter / cuenta | `/newsletter/`, `/mi-alpie/` | - | - | - | noindex |

---

## 4. Calificación de candidatas

Filtro aplicado en orden: quién busca → intención → ambigüedad → SERP (no revisada: provisional)
→ encaje → valor (puja) → viabilidad → volumen. "Público" = familias de fútbol base, jugadores y
jugadoras amateur, quien regala.

### 4.1 Asignadas (resumen; el detalle de páginas está en la sección 3)

| Palabra clave | Rango (archivo) | Quién busca | Intención | ¿Ambigua? | SERP | Decisión | Motivo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| botas de fútbol | 50.000 (G) | Todo el público | Comercial | No | No revisada | Principal hub | Techo de la categoría; viable a largo plazo |
| botas de futbol sin cordones | 5.000 (G) | Familias (AC: "niños") y adultos | Comercial | No | No revisada | Principal | Cierre es criterio de compra infantil (UX Persona 1) |
| botas de futbol cesped artificial | 5.000 (G) | Familias y amateur | Comercial | No | No revisada | Principal | Superficie habitual; criterio técnico que ALPIE explica |
| botas de futbol multitacos / zapatillas multitacos | 5.000 (G) | Familias y amateur | Comercial | No | No revisada | Principal + secundaria | Mismo producto (TF) |
| botas de futbol baratas | 5.000 (G) | Familias | Comercial | No | No revisada | Principal | Lo más vendido es gama de entrada (research 4.1) |
| botas de futbol por menos de 30/50/100 euros | 50 (PRE) | Familias | Comercial | No | No revisada | Principal de lista | Pocas búsquedas medidas pero AC completo y competidores sin actualizar (research 3) |
| botas de futbol para ninos | 500 (FE-N2) | Familias | Comercial | No | No revisada | Principal | Proxy de "botas de fútbol niño" retirado por Google Ads |
| guantes portero nino | 5.000 (G) | Familias | Comercial | No | No revisada | Principal | Lo más vendido en Amazon es infantil (research 4.5) |
| espinilleras pequeñas | 5.000 (G) | Mezcla: niños y tendencia "mini" de adultos | Comercial | **Sí** | No revisada | Principal **[PROVISIONAL]** | Ver canibalización C6 |
| espinilleras personalizadas | 5.000 (FE-ESP) | Familias y regalo | Comercial | No | No revisada | Principal | Nº 1 en Amazon (research 4.4) |
| balón de fútbol / pelota de futbol | 50.000 (G) | Todo el público + no comercial (dibujos) | Mixta | Pelota sí | No revisada | Principal hub / secundaria | Pelota con ruido; misma página |
| balon talla 3/4/5 | 500 (FE-BAL) | Familias y entrenadores | Comercial | No | No revisada | Principal | Duda real de talla (research 1) |
| balon mundial 2026 | 50.000 (JUG) | Fans y regalo | Comercial | No | No revisada | Principal | Evento pasado: URL sin año (riesgo R5) |
| botas lamine yamal / mbappe / bellingham | 5.000 (JUG, G) | Fans, muchos niños (AC "niño") | Comercial | No | No revisada | Principal | Alternativas por presupuesto y para niño (research 8.2) |
| regalos de fútbol | 500 (G) | Quien regala | Regalo | No | No revisada | Principal | Pico diciembre y mayo (TR) |
| regalos para entrenadores de futbol | 500 (G) | Familias, equipo | Regalo | No | No revisada | Principal | Nicho visible por decisión del usuario |
| calendario de adviento de fútbol | 500 (REG) | Familias | Comercial | No | No revisada | Principal | Muy estacional (noviembre) |
| camiseta futbol mujer / femenino | 500 (ROPA, MUJ) | Jugadoras y aficionadas | Comercial | No | No revisada | Principal | Público femenino de la marca |
| camiseta seleccion española / españa mundial | 50.000 (ROPA, JUG) | Fans y regalo | Comercial | No | No revisada | Principal | Viabilidad baja (tiendas oficiales), pero página necesaria del hub |
| material de entrenamiento de futbol | 500 (ENT) | Entrenadores | Comercial | No | No revisada | Principal | Ventas demostradas (research 4.6-4.7) |
| silbato arbitro | 500 (ENT) | Árbitros y regalo | Comercial | No | No revisada | Principal | Página única de árbitro |
| talla de guantes de portero | 500 (G) | Familias | Informativa con salida | No | No revisada | Principal de guía | Lleva a guantes niño |
| tallas balones futbol | 500 (FE-BAL) | Familias, entrenadores | Informativa con salida | No | No revisada | Principal de guía | Lleva a balón por talla |
| tacos fg / suela fg | 500 (G) | Familias y amateur | Informativa con salida | No | No revisada | Principal de guía | Explicar siglas es estándar esperado (research 8.1) |
| camisetas de fútbol baratas páginas fiables | 5.000 (ROPA) | Fans que temen falsificaciones | Informativa con salida | No | No revisada | Atracción (guía) | Encaja con "confianza"; no promete réplicas |
| zapatillas futbol sala hombre / botas de futbol hombre | 5.000 / 500 (G) | Amateur adulto | Comercial | No | No revisada | Principal P2 | Persona secundaria (Dani); Q6 |
| botas de futbol nike / adidas / puma | 50.000 / 5.000 (G) | Todo el público | Comercial (marca) | No | No revisada | Principal P2 (`/botas-de-futbol/{marca}/`) | Página con criterio por línea y gama; necesita catálogo |
| nike fútbol / adidas fútbol | 5.000 (FE-N1, G) | Mezcla: compradores y quien busca la web de la marca | Comercial / navegacional | **Sí** (puede ser navegacional) | No revisada | Principal P2 de la sección de marca `/{marca}/` **[PROVISIONAL]** | Si la SERP la da a la web oficial, la sección se queda como navegación (sigue indexable, sin expectativas de posición) |
| ofertas botas de futbol / outlet / rebajas / black friday | 500 (G, PRE) | Familias y amateur | Comercial (oferta) | No | No revisada | Principal y secundarias P2 de `/botas-de-futbol/ofertas/` | Depende de tener precio anterior con fuente (pregunta T1) |
| botas adidas predator / botas nike mercurial / botas nike phantom / botas f50 | 5.000 (G, FE-N1) | Amateur y familias | Comercial (modelo) | No ("adidas predator" sola, sí: también guantes) | No revisada | Principal P2 de guía con consulta `/guias/{marca}-{modelo}/` (v2.1) | Explicar Club/League/Pro/Elite es valor de ALPIE; un modelo no es categoría (usuario) |

### 4.2 Seguimiento (sin página por ahora)

| Palabra clave | Rango (archivo) | Motivo |
| --- | --- | --- |
| camiseta real madrid / del barcelona / atletico de madrid / betis / deportivo | 50.000 (ROPA) | SERP previsiblemente de tiendas oficiales; requiere programas de afiliación de clubes (no hay ninguno identificado, research P4). Reabrir con feeds |
| camisetas futbol baratas | 50.000 (ROPA) | Intención mezclada con réplicas (AC: "envío rápido", "originales"); Q7 |
| camisetas retro futbol | 50.000 (ROPA) | Mercado con muchas réplicas; P3 solo con tiendas con licencia |
| equipaciones de futbol | 5.000 (ROPA) | Mezcla de equipaciones para equipos (pedido de club) y de clubes; sin oferta identificada |
| bambas de fútbol | 50.000 (G, agrupada con botas) | Volumen propio no medible; Search Console dirá cuánto pesa |
| botas de futbol decathlon / sprinter botas de futbol | 5.000 (G) | Navegacional hacia tienda; útil si Decathlon o Sprinter entran como programa de afiliación (se cubriría en fichas y en "Dónde comprar") |
| balon del real madrid | 5.000 (G) | Fan de club; P3 |
| botas de futbol gama alta / gama alta baratas | 500 (G, PRE) | Necesita histórico de precios y precio original en el feed |

### 4.3 Descartadas (para que nadie las vuelva a proponer)

| Palabra clave | Rango (archivo) | Motivo |
| --- | --- | --- |
| futbolemotions / fútbolemotion / futbol emotion tienda / telefono | 500.000 / 5.000 (FE-N1, FE-BAL) | Navegacional hacia un competidor |
| real madrid oficial tienda / barça tienda oficial | 50.000 / 5.000 (ROPA) | Navegacional hacia tienda oficial |
| guantes | 50.000 (G) | Ambigua (guantes de invierno, gimnasio, moto) |
| guantes térmicos mujer / malla nike mujer | 5.000 (G, MUJ) | No es fútbol |
| espinilleras kick boxing / mma / boxeo / hockey / desbrozadora | 5.000-500 (G) | Otro deporte u otro uso |
| tarjeta amarilla / amarilla tarjeta | 5.000 (ENT) | Informativa o de noticias, sin compra |
| camisetas futbol replicas / replicas camisetas futbol | 5.000 (ROPA) | Producto falsificado o no autorizado: contrario a "marca y confianza" y a las normas habituales de las redes de afiliación |
| camisetas de futbol y baloncesto / camisetas nfl / futbol americano | 5.000-500 (ROPA, G) | Otro deporte o tiendas de réplicas |
| seleccion de futbol belgica / seleccion femenina alemana | 50.000 / 500 (ROPA) | Informativa (noticias), sin compra |
| balon de futbol para colorear / fotos / dibujo | 500 (G, FE-BAL) | Sin intención de compra |
| botas de futbol mas caras del mundo | 500 (G) | Curiosidad, público equivocado |
| botas de futbol cerca de mi / tenerife | 500 (FE-N3, FE-AG) | Local; el proyecto no hace SEO local |
| botas de futbol americano | 500 (G) | Otro deporte |
| futbol para ninos | 500 (FE-ESP) | Ambigua (escuelas, clases, juegos) |
| canilleras / guantes de arquero como principal | 500 (G) | Vocabulario latinoamericano: solo sinónimo |
| regalos cristiano ronaldo / cr7 regalos | 500 / 50 (G, REG) | Fan de jugador sin producto propio claro; puede volver en P3 |

---

## 5. Contenido

### 5.1 Qué texto lleva cada tipo de página

Regla común: el texto es **propio** (nunca la descripción del feed como texto principal), dice
el criterio en lenguaje de campo y se apoya en datos con fuente. Los textos en nombre de la marca
necesitan aprobación humana (CLAUDE.md); los agentes pueden redactar borradores.

| Tipo | Arriba (visible sin desplazar) | Cuerpo | Abajo | Extensión orientativa |
| --- | --- | --- | --- | --- |
| Hub de categoría (botas, sala, balones, guantes, espinilleras, camisetas) | H1 + respuesta "cortita y al pie" de 2-3 líneas: qué mirar primero (campo, edad, presupuesto) | "Nuestra selección" (3-5 productos con motivo de una línea), listado filtrable, bloques de acceso a subcategorías y colecciones | Guía corta por criterio (superficie, cierre, talla), FAQ de 4-6 preguntas reales del AC, enlaces a guías, fecha de actualización | 500-900 palabras propias fuera del listado |
| Subcategoría estable (niños, sin cordones, césped artificial, mujer, talla 4…) | H1 + 2-3 líneas de para quién es y qué la distingue | Selección con motivo, listado filtrado | "Qué mirar" (3-5 puntos), FAQ 3-4, enlaces laterales (por edad ↔ presupuesto ↔ superficie ↔ guía) | 300-600 palabras |
| Colección "por menos de X €" / "mejores" / "más vendidas" | Criterio de selección en 2-3 líneas + fecha y hora de actualización + aviso de afiliación | Lista numerada: etiqueta de motivo, para quién sí / no, precio desde con fecha, nº de tiendas | Cómo elegimos esta lista, alternativas si un producto supera el umbral, enlace al hub | 300-700 palabras; cada producto con 40-80 palabras propias |
| Landing de regalo | H1 + frase de criterio para quien no sabe de fútbol | Tramos de precio (filtro), ideas por tipo con etiqueta de talla ("Sin talla"…) | "Si no sabes su talla", enlaces a otras edades y receptores | 400-800 palabras |
| Página de jugador | Qué bota lleva **con fuente y fecha** (anuncio de la marca o del club) | Versión de la misma línea por presupuesto (Club, League, Elite…), versión niño | Historial de modelos (opcional), enlace a la línea de modelo y a la camiseta | 300-600 palabras |
| Guía | Respuesta directa en 1-3 frases | Tabla (tallas, medidas, siglas) con fuente | Productos relacionados y CTA a la categoría | 600-1.500 palabras |
| Ficha | Veredicto propio, para quién sí / no | Tabla de ofertas, atributos con fuente, talla | Otras versiones, alternativas más baratas, "También está en" | Indexable solo con texto propio (7.3) |

### 5.2 Contenido de atracción (temas pilar y piezas)

| Tema pilar (página que recibe) | Piezas | Palabra clave de la pieza | Enlace a la comercial con texto |
| --- | --- | --- | --- |
| Botas (`/botas-de-futbol/`) | Tipos de tacos; talla de botas; primeras botas; cuidar botas; botas para pie ancho (si hay datos) | tacos fg (500), botas de futbol que talla escoger (AC) | "botas de fútbol para césped artificial", "botas multitacos", "botas de fútbol para niños" |
| Balones (`/balones-de-futbol/`) | Tallas de balón; balones de los Mundiales | talla balones de futbol (500); balones de todos los mundiales (500) | "balón talla 4", "balón del Mundial 2026" |
| Porteros (`/guantes-de-portero/`) | Talla de guantes; cómo cuidar los guantes (AC research: spray, pegamento en aumento, TR), en `/guias/cuidar-guantes-de-portero/` (slug provisional, sin volumen medido) | talla de guantes de portero (500) | "guantes de portero para niños" |
| Camisetas (`/camisetas-de-futbol/`) | Camisetas originales y fiables; diferencias entre versión jugador y aficionado [PROVISIONAL] | camisetas de fútbol baratas páginas fiables (5.000) | "camiseta de la selección española", "camisetas de fútbol de mujer" |
| Regalos (`/guias/regalos-de-futbol/`) | Las landings por edad y receptor son el contenido; no hacen falta artículos aparte | - | - |
| Entrenador (`/material-de-entrenamiento/`) | Material básico para entrenar a un equipo de fútbol base [PROVISIONAL, sin volumen], en `/guias/material-para-entrenar-futbol-infantil/` | material para entrenar futbol infantil 50 (ENT) | "pizarras tácticas", "conos de entrenamiento" |

Regla para cada pieza nueva: comprobar en el registro de frases clave (hoja del mapa, sección
7.8) que el tema no existe; si existe, actualizar. Nunca dos URL con la misma principal.

### 5.3 Calendario estacional

Base: picos de Trends (research 5.2). Un dominio nuevo tarda semanas en indexarse y posicionar:
se publica o se actualiza **al menos 6-8 semanas antes del pico**. Las URL estacionales **no
llevan año** y **no se borran** fuera de temporada (siguen publicadas y enlazadas, con texto
"vuelve en…"), para acumular autoridad año a año.

| Fecha límite (publicar o actualizar) | Páginas | Pico que cubre | Nota |
| --- | --- | --- | --- |
| **Al lanzar (diciembre 2026)** | Hub de regalos (title de Navidad y Reyes), regalos por edad, entrenador, calendario de adviento, guantes niño, espinilleras, balones | Navidad y Reyes 2026 (TR: pico en diciembre de guantes, espinilleras, balón, sala y regalos) | Para esta campaña es tarde en orgánico; se publica igual para que estén indexadas en 2027 |
| 15-01-2027 | `/ofertas/` y `/botas-de-futbol/ofertas/` (si hay precio anterior con fuente, pregunta T1) | Rebajas de enero ("botas de futbol rebajas" 500, G) | P2 |
| 01-02-2027 | `/guias/regalos-dia-del-padre-futbolero/` | Día del Padre (19 de marzo en la mayor parte de España) | Bloque de temporada de portada en marzo (UX) |
| 01-03-2027 | `/guias/regalos-de-comunion-futboleros/` | Comuniones abril-junio; pico de "regalos de futbol" en mayo (TR; atribución a comuniones sin confirmar, P6) | Bloque de portada abril-mayo |
| 15-04-2027 | `/guias/regalos-para-entrenadores-de-futbol/` (versión fin de temporada), pizarras tácticas | Fin de temporada (TR: "pizarra tactica futbol" pico mayo-junio) | Regalo colectivo de familias (UX Escenario 2b) |
| 15-04-2027 [PROVISIONAL] | `/camisetas-de-futbol/seleccion-espanola/` (sección femenina) y `/camisetas-de-futbol/mujer/` | Mundial femenino 2027 (Brasil, junio-julio de 2027: **verificar fechas**) | TR: camisetas con pico junio-julio |
| 01-06-2027 | `/camisetas-de-futbol/`, `/guias/balon-de-la-liga/` | Nuevas equipaciones y balón de la temporada 27/28 (TR: camisetas jun-jul) | Actualizar temporada en title |
| **01-07-2027** | Botas (hub, niños, sin cordones, césped artificial, multitacos, baratas, por menos de X €), espinilleras, guantes, guías de talla | Vuelta a los entrenamientos: pico de botas en agosto-septiembre (TR) | El refresco más importante del año en botas |
| 15-09-2027 | Hub de regalos, regalos por edad, calendario de adviento | Calendario de adviento (pico noviembre) y Navidad | El adviento empieza el 1 de diciembre: la búsqueda sube en octubre-noviembre |
| 15-10-2027 | `/ofertas/` y `/botas-de-futbol/ofertas/` con bloque Black Friday | Black Friday ("botas de futbol black friday" 500, G) | Misma URL todos los años |
| Mundial 2026 | `/guias/balon-del-mundial/` y `/camisetas-de-futbol/seleccion-espanola/` | El evento ya pasó (junio-julio de 2026); la demanda de 2025-2026 está inflada por él | URL sin año para reutilizar en Eurocopa 2028 y Mundial 2030 (España es coanfitriona) |

---

## 6. Canibalización (riesgos y cómo se resuelven)

| # | Choque | Riesgo | Resolución |
| --- | --- | --- | --- |
| C1 | "botas de fútbol baratas" vs "por menos de 30 / 50 / 100 €" | Cuatro listas de botas baratas con productos solapados (lo que cuesta menos de 30 € también cuesta menos de 50 €) | La página de "botas de fútbol baratas" (`/guias/botas-de-futbol-baratas/`, U2 = B) es el hub de precio: explica tramos y enlaza a las tres listas. Cada lista tiene su principal y **no usa "baratas" en title ni H1**. Contenido diferenciado por tramo: ≤30 € gama de entrada e infantil; ≤50 € gamas "Club/Play" de adulto; ≤100 € gama media ("botas de futbol gama media" 500 va a ≤100). Regla de selección: un producto aparece como **destacado** solo en el tramo más bajo que le corresponde; en los superiores puede salir en el listado, no en el top. Si Search Console muestra a la de baratas y a la de ≤30 € alternándose en la misma búsqueda, se fusiona ≤30 en la de baratas con 301 |
| C2 | "balón" vs "pelota" | Dos páginas para el mismo producto | Una sola: `/balones-de-futbol/`. "Pelota" en description, en un H2 ("¿Balón o pelota?") y en el texto. No se crea `/pelotas/` |
| C3 | "zapatillas fútbol sala" vs "bambas" vs "botas de fútbol sala" | El hub de botas podría competir por "botas de fútbol sala" | Todo a `/zapatillas-futbol-sala/`. El hub de botas no incluye sala en su listado ni en su title; tiene un bloque "¿Juegas en pista? Necesitas zapatillas de sala" con enlace. "Bambas de fútbol" sale en el texto de los dos hubs (AC: completa con sala y con botas) y no es principal de ninguno |
| C4 | `/botas-de-futbol/` vs `/guias/mejores-botas-de-futbol/` | El hub con "Nuestra selección" podría competir por "mejores botas" | El hub apunta a la categoría ("botas de fútbol") y **no usa "mejores"** en title ni H1; su bloque se llama "Nuestra selección". El ranking editorial va en `/mejores/` |
| C5 | Niños vs sin cordones vs ≤30 € | Mucha oferta infantil en las tres | `/ninos/` principal "botas de fútbol para niños" con velcro como secundaria; "sin cordones niño" va a `/sin-cordones/` (que tiene sección niño y adulto); `/guias/botas-de-futbol-por-menos-de-30-euros/` no menciona niños en title. Enlaces cruzados con texto exacto de la principal de cada una |
| C6 | "espinilleras pequeñas" vs espinilleras de niño | "Pequeñas" puede ser talla infantil o la tendencia "mini" (adultos). Amazon las separa (research 4.4) | **[PROVISIONAL]** hasta revisar la SERP (Q10). Si la SERP muestra mini espinilleras: `/pequenas/` = mini y `/ninos/` = talla infantil, con enlace mutuo. Si muestra espinilleras infantiles: `/pequenas/` se fusiona en `/ninos/` (301) y "mini" queda como sección de `/espinilleras/` |
| C7 | Hub de regalos vs Navidad vs "futboleros/futbolistas" | Tres páginas para la misma búsqueda de diciembre | Una sola: `/guias/regalos-de-futbol/` con title de temporada en noviembre-enero. No se crea `/regalos/navidad/` (cambio respecto al UX). "Regalos para futboleros" y "para futbolistas" son secundarias del hub |
| C8 | Regalos por presupuesto (5 URL del UX) | Páginas casi iguales a las de edad, sin búsqueda medida ("regalos de futbol baratos" 50) | Los tramos son **filtro** dentro de cada landing (noindex). Una sola página indexable `/guias/regalos-de-futbol-baratos/` |
| C9 | Regalo de entrenador vs material de entrenamiento | Mismos productos (pizarras, conos) | Intenciones distintas (regalar vs equipar). La de regalo prioriza "detalle" y personalizados y enlaza a la de material; la de material no usa "regalo" en title |
| C10 | Guías de talla vs subcategorías por talla | "talla balón" informativa vs "balón talla 4" comercial | La guía responde "qué talla según edad y categoría" y enlaza a cada página; las páginas de talla no explican la tabla completa (resumen + enlace) |
| C11 | Guía de tacos vs páginas de superficie | "botas fg" vs "tacos fg" | Comercial ("botas fg", "botas multitacos", "botas ag") → subcategorías. Informativa ("tacos fg", "suela fg", "diferencia ag y fg", "para qué sirven multitacos") → guía |
| C12 | Balón del Mundial vs guía de balones de los Mundiales | "balón del mundial" | Comercial (2026 y versiones a la venta) → `/balon-del-mundial/`. Histórica ("balón mundial 2010", "todos los mundiales") → guía |
| C13 | Jugador vs modelo vs ficha | "botas mbappe" vs "botas nike mercurial" vs "nike mercurial vapor 16 elite fg" | Jugador → `/guias/botas-{jugador}/` (U5 = A); modelo → guía con consulta `/guias/{marca}-{modelo}/` (v2.1); versión exacta → ficha. Cada nivel enlaza al siguiente. Detalle en la sección 13 |
| C14 | Selección española vs camisetas de mujer | "camiseta selección española femenina" | Va a `/seleccion-espanola/` (sección femenina). `/camisetas-de-futbol/mujer/` la enlaza y apunta a "camiseta fútbol mujer" y clubes femeninos |
| C15 | Mujer vs hub (sala y botas) | La subcategoría incluye unisex adulto (regla del UX) | Title y H1 con "mujer"; selección y texto propios (horma, tallas pequeñas de adulto) |
| C16 | Fichas de versiones (niño / adulto, FG / TF / sala) | Títulos casi iguales | Una ficha por versión con EAN distinto; el title incluye suela y público; bloque "Otras versiones". Tallas y colores nunca son URL |
| C17 | Páginas de entrada de portada vs hubs | `/para-ninos-y-ninas/` vs `/botas-de-futbol/ninos/` | Páginas de entrada en noindex, follow |
| C18 (v2) | **Catálogo vs contenido con la misma búsqueda** (p. ej. `/botas-de-futbol/nike/` frente a `/nike/` o a una guía sobre Nike; `/botas-de-futbol/?precio=30` frente a `/guias/botas-de-futbol-por-menos-de-30-euros/`) | Desde la v2 el contenido vive en `/guias/` y el catálogo en `/{categoria}/`: dos URL pueden tratar el mismo tema sin que la carpeta lo delate | Regla de qué gana (sección 7.1.1): **gana el catálogo** cuando la búsqueda pide comprar un conjunto definido por atributos (tipo + público, superficie, marca, talla, línea); **gana el contenido** cuando pide criterio, orden o selección ("mejores", "las X mejores", "por menos de X €", "regalos…", "botas de {jugador}", "cómo/qué/cuál"). La que pierde apunta a otra búsqueda (p. ej. la guía de Nike a "nike mercurial o phantom" o "qué botas nike elegir") y enlaza a la ganadora con su principal como texto. El filtro equivalente del catálogo se queda como parámetro `noindex` con el enlace rastreable a la página de contenido (7.2). El registro de frases clave lo bloquea igual que entre dos páginas del mismo tipo. En auditoría: si alternan en Search Console, primero reenfocar la que pierde; si las dos muestran el mismo conjunto de productos, fusionar en la que gana (301) |
| C19 (v2.1) | **Sección de marca vs filtro de marca de un hub** (`/nike/` vs `/botas-de-futbol/nike/`) y sección × categoría en general | Dos URL con el mismo listado de botas Nike; reparten enlaces y rastreo | Una sola URL por combinación con búsqueda: `/botas-de-futbol/nike/`. El filtro "Botas" de `/nike/` es un enlace a ella; `/nike/?categoria=botas` y `/botas-de-futbol/?marca=nike` no se generan y, si se piden, llevan canonical a la URL fija. `/nike/` apunta a "nike fútbol" y no usa "botas" al principio del title ni en el H1. Sección 13 |
| C20 (v2.1) | **Ofertas vs baratas** (`/botas-de-futbol/ofertas/` vs `/guias/botas-de-futbol-baratas/` y listas por precio) | Las dos hablan de pagar poco | Búsquedas distintas: "ofertas / outlet / rebajas / black friday" = bajada de precio ahora (catálogo, automático, con fecha); "baratas" y "por menos de X €" = precio bajo todo el año con criterio "que aguanten" (contenido). Ninguna usa la palabra de la otra en title ni H1; se enlazan entre sí. Sección 13 |
| C21 (v2.1) | **Guía de modelo vs fichas de sus versiones vs filtro "Modelo"** | La guía y la ficha de la versión más vendida compiten por "adidas predator" | Guía = "botas {marca} {modelo}" (todas las versiones); ficha = nombre exacto con versión, suela y público; filtro `?modelo=` siempre `noindex`. Sección 13 |

Registro de frases clave: hoja de cálculo (o tabla `seo_keywords` en Supabase) con una fila por
URL y mercado: principal, secundarias, rango, archivo, fecha. El panel interno debe **bloquear**
guardar una principal que ya use otra URL del mismo idioma.

---

## 7. Implementación (requisitos para ux, ui, architecture y dev)

### 7.1 Patrón de URL definitivo (v2, 06-12-2026: catálogo y contenido separados)

Decisión del usuario (06-12-2026, no se reabre): **catálogo** en `/{categoria}/…` y
`/producto/{slug}/`; **todo el contenido** en una sola carpeta sin subcarpetas, `/guias/{slug}/`.
Motivo aceptado: la carpeta no influye en el posicionamiento, pero una carpeta común permite filtrar
el contenido en Search Console y Analytics con "la URL contiene /guias/"; sin subcarpetas, la URL no
cambia si una página cambia de tipo o de tema.

| Regla | Valor |
| --- | --- |
| Idioma | Castellano en la raíz, sin prefijo. Otros idiomas: `/ca/`, `/gl/`, `/eu/` (D19) |
| Formato del slug | Minúsculas, guiones, sin tildes ni ñ (`ninos`, `pequenas`, `espanola`), sin palabras vacías salvo si forman parte del término (`botas-de-futbol`, `por-menos-de-30-euros`) |
| Barra final | Siempre (`/botas-de-futbol/`). La versión sin barra, en mayúsculas o con dobles barras redirige con **308/301** a la canónica. En Next.js: `trailingSlash: true` |
| **Catálogo, nivel 1 (hub)** | Slug = palabra clave principal: `/botas-de-futbol/`, `/zapatillas-futbol-sala/`, `/balones-de-futbol/`, `/guantes-de-portero/`, `/espinilleras/`, `/camisetas-de-futbol/`, `/ropa-de-futbol/`, `/material-de-entrenamiento/`, `/porterias-de-futbol/`, `/material-de-arbitro/`. Un hub = un tipo de producto (o grupo de tipos) del modelo de datos |
| **Catálogo, nivel 2 (filtro fijo)** | Slug = solo el modificador: `/botas-de-futbol/ninos/`, `/botas-de-futbol/cesped-artificial/`, `/botas-de-futbol/nike/`, `/balones-de-futbol/talla-4/`. Es un filtro de atributos **con nombre y URL fija**, elegido en este plan (tiene principal en el registro de frases clave). Cualquier otra combinación de filtros es parámetro `noindex` (7.2), nunca una URL nueva |
| **Catálogo, secciones transversales (v2.1)** | En la raíz, 1 segmento: `/ofertas/`, `/mas-vendidos/` y una por marca con el slug de la marca (`/nike/`, `/adidas/`, `/new-balance/`; `brands.slug`). Reúnen todos los tipos de producto: filtro "Categoría" y, al elegir una, los filtros propios de ese tipo. **No tienen segundo nivel propio**: la combinación con una categoría que merece URL (búsqueda medida de rango 500 o más y 6 o más productos) vive bajo el hub, `/botas-de-futbol/nike/` o `/botas-de-futbol/ofertas/`, y la sección enlaza ahí (nunca `/nike/botas-de-futbol/`). Las demás combinaciones, parámetro `noindex` (7.2) |
| **Modelo de producto (v2.1)** | Un modelo (adidas Predator, Nike Mercurial) o un balón oficial **no es categoría** (usuario): cada versión es una ficha; la búsqueda del modelo la cubre una **guía con consulta** `/guias/{marca}-{modelo}/` o `/guias/balon-de-la-champions/`. "Modelo" es un filtro del catálogo que nunca se indexa |
| Catálogo, profundidad | 2 segmentos como máximo (`/hub/filtro/`). No hay nivel 3: combinaciones como "niños + césped artificial" son filtros con parámetro |
| **Fichas** | `/producto/{slug}/`, **una sola URL** por producto, independiente de categorías y colecciones (D3). Slug `{marca}-{modelo}-{version}-{suela}-{publico}`; estable: si cambia el nombre, el slug antiguo redirige con 301 |
| **Contenido** | `/guias/{slug}/` para **todos** los tipos de contenido: guía, lista ("las X mejores", "por menos de X €"), landing, regalos, jugador, página sobre una marca o un producto. Sin subcarpetas (nada de `/guias/regalos/…`). Índice de todo el contenido en `/guias/` |
| Slug de contenido | Lleva la **búsqueda principal** de la página (`/guias/regalos-para-entrenadores-de-futbol/`, `/guias/botas-lamine-yamal/`, `/guias/tacos-fg-ag-mg-tf/`), sin palabras de relleno ni el tipo de página (`lista-`, `landing-`), sin fechas, años, temporadas ni números que caduquen (`las-10-mejores-…`, `-2026`). Los números que **son** la búsqueda y no caducan se quedan: tramos de edad (`ninos-8-a-10-anos`), umbrales de precio que forman parte de la búsqueda medida (`por-menos-de-30-euros`) y siglas (`fg`) |
| Slug único | En contenido el slug es único dentro de `/guias/` por idioma (todos los tipos comparten carpeta); el panel no deja guardar uno repetido |
| Estabilidad | Cambiar el tipo de una página de contenido (p. ej. de guía a lista) o su tema padre **no cambia su URL**. Cambiar un slug crea un 301 automático (tabla de redirecciones) |
| Fechas en la URL | Nunca (ni año ni temporada). El año va en title y texto |
| Mayúsculas de marca | En la URL nunca; en title y H1 sí ("adidas" en minúscula como escribe la marca, "Nike", "Puma") |
| Páginas de servicio | En la raíz, fuera de las dos carpetas: `/encuentra-tu-bota/`, `/como-elegimos/`, `/quienes-somos/`, legales, `/buscar`, `/comparar`, `/ir/`, entradas de portada. No son catálogo ni contenido a efectos de filtros |

**Slugs reservados** (tabla `reserved_slugs`; el panel no deja crear una página con ellos):
- En la raíz: `guias`, `producto`, los hubs, las rutas fijas de la app (`buscar`, `comparar`, `ir`,
  `encuentra-tu-bota`, `mi-lista`, `seleccion`, `mi-cuenta`, `api`, `carrito`, `pedido`), las páginas
  de servicio y legales (`como-elegimos`, `quienes-somos`, `aviso-legal`, `privacidad`, `cookies`,
  `afiliacion`, `autenticidad-camisetas`, `newsletter`), las secciones transversales (`ofertas`,
  `mas-vendidos`, `marcas` por si se crea un índice de marcas) y las entradas de portada
  (`para-ninos-y-ninas`, `para-regalar`, `para-mi`). Cada uno con su versión por idioma.
- **Slugs de marca** (v2.1): cada `brands.slug` con sección propia ocupa la raíz. El panel no deja crear
  una marca cuyo slug coincida con un hub, una ruta fija o un slug reservado, ni un hub o página de
  raíz con el slug de una marca existente (comprobación en los dos sentidos).
- Bajo cada hub: los segmentos de sus filtros fijos (`ninos`, `mujer`, `hombre`, superficies,
  tallas, marcas) y `ofertas`. **Ya no** se reservan bajo los hubs `jugadores`, `mejores`,
  `por-menos-de-*`, los de regalos, `baratas`, `mas-vendidas` ni los de modelo (`adidas-predator`…):
  son contenido y viven en `/guias/` (v2.1).

#### 7.1.1 ¿Catálogo o contenido? Regla para páginas nuevas

| Pregunta | Si la respuesta es sí | Ejemplos |
| --- | --- | --- |
| ¿El listado sale **entero** de un filtro de atributos o datos con fuente (tipo, público, superficie, cierre, talla, marca, oferta), sin selección, orden ni texto que no se derive de esos datos? | **Catálogo** (`/{hub}/{filtro}/` o sección transversal), con texto de hub o subcategoría (5.1) | `/botas-de-futbol/multitacos/`, `/balones-de-futbol/talla-4/`, `/botas-de-futbol/nike/`, `/nike/`, `/ofertas/` |
| ¿Es un modelo concreto (todas las versiones de un producto) o un balón oficial? | **Contenido**: guía con consulta (`/guias/{marca}-{modelo}/`); las versiones, fichas (v2.1) | `/guias/adidas-predator/`, `/guias/balon-del-mundial/` |
| ¿Es una búsqueda concreta ("botas de fútbol más vendidas") que ninguna URL de catálogo cubre? | **Contenido**: guía con consulta en `/guias/` (v2.1) | `/guias/botas-de-futbol-mas-vendidas/` |
| ¿Hay selección o ranking editorial, motivo por producto, ideas que no son un tipo de producto, una persona o un tema? | **Contenido** (`/guias/{slug}/`) | "Las mejores botas…", regalos por edad, "Botas de Lamine Yamal", tallas de balón |
| ¿Las dos cosas a la vez (p. ej. un conjunto por atributo y además un ranking)? | Dos páginas con **búsquedas distintas**: la de compra del conjunto en catálogo y la de criterio en contenido (C18) | `/botas-de-futbol/` ("botas de fútbol") y `/guias/mejores-botas-de-futbol/` ("mejores botas de fútbol") |
| ¿No encaja en ninguna? | Pregunta al usuario antes de crearla (como U1-U6) | — |

#### 7.1.2 Migas de pan (ya no coinciden con la URL en el contenido)

- **Catálogo y fichas**: la miga sigue la jerarquía de categorías. Hub y filtro: `Inicio › Botas de
  fútbol › Para niños` (coincide con la URL). Secciones transversales (v2.1): `Inicio › Nike`,
  `Inicio › Ofertas`, `Inicio › Más vendidos`. Combinación con URL fija: miga del hub, aunque se llegue
  desde la sección (`/botas-de-futbol/nike/` → `Inicio › Botas de fútbol › Nike`; `/botas-de-futbol/ofertas/`
  → `Inicio › Botas de fútbol › Ofertas`): una URL, una miga. Ficha: `Inicio › {hub} › {categoría principal} ›
  {producto}` por su **categoría principal** (D3), aunque su URL sea `/producto/…`.
- **Contenido**: la miga es **temática**, no la de la URL. Se construye con la cadena de "página
  padre" (`pages.parent_page_id`) que se elige en el panel al crear la página:
  `Inicio › {padre del padre} › {padre} › {nombre corto de la página}`.
  - Padre por defecto según el tipo: listas y guías de un producto → el hub o filtro fijo del que
    tratan (`Inicio › Botas de fútbol › Por menos de 30 €`); regalos → la página de regalos
    (`Inicio › Regalos de fútbol › Para niños de 8 a 10 años`); jugadores → el índice de jugadores
    (`Inicio › Botas de fútbol › Botas de jugadores › Lamine Yamal`); página sobre una marca o guía
    de modelo → el filtro de esa marca en su hub (`Inicio › Botas de fútbol › adidas › Predator`;
    `Inicio › Botas de fútbol › Nike › Mercurial o Phantom`); balón oficial → el hub de balones
    (`Inicio › Balones de fútbol › Balón del Mundial`); "más vendidas" → su hub (`Inicio › Botas de
    fútbol › Más vendidas`); sin tema de catálogo → el índice de contenido (`Inicio › Guías ›
    Medidas de una portería`).
  - "Guías" no aparece en la miga salvo en ese último caso: el padre temático ya sitúa la página.
  - Como máximo 4 niveles con Inicio. El padre debe estar publicado e indexable; si no, se salta al
    siguiente de la cadena. El panel no deja crear ciclos.
  - El texto de cada miga es el "nombre corto" de la página (campo de su revisión, traducible), no
    el H1 entero.
- La miga visible y el `BreadcrumbList` salen de la misma función (7.6). Que la miga no coincida con
  la URL es correcto: lo que se marca es el recorrido de navegación, no la ruta **[por comprobar en
  la documentación vigente de Google sobre migas al implementar; no se ha podido abrir desde este
  entorno]**.

### 7.2 Filtros, parámetros y paginación

| Caso | Ejemplo | Tratamiento |
| --- | --- | --- |
| Filtros | `?publico=nina&superficie=ag&cierre=velcro&precio=30&marca=adidas&talla=33` | `noindex, follow`; los controles de filtro son botones o casillas que actualizan la URL por JavaScript (**no** enlaces `<a href>` rastreables), para que Google no rastree combinaciones. Sin `rel=canonical` hacia otra URL (no mezclar señales con noindex) |
| Filtro que coincide con una página de contenido o un filtro fijo | `/botas-de-futbol/?precio=30`, `/botas-de-futbol/?publico=nino` | Se muestra el enlace rastreable a la URL indexable: "Ver la selección: Botas por menos de 30 €" → `/guias/botas-de-futbol-por-menos-de-30-euros/` (UX 3.4; C18) o "Botas para niños" → `/botas-de-futbol/ninos/` |
| **Equivalente exacto de una URL fija** (v2.1) | `/nike/?categoria=botas`, `/botas-de-futbol/?marca=nike`, `/ofertas/?categoria=botas` | La interfaz **no los genera**: el control de categoría de la sección o el de marca del hub es un enlace `<a href>` rastreable directo a la URL fija (`/botas-de-futbol/nike/`, `/botas-de-futbol/ofertas/`). Si alguien pide la URL con parámetro (enlace antiguo o externo), se sirve con `canonical` a la URL fija y **sin** `noindex` (es un duplicado técnico: mismo listado). Decisión del usuario, segunda vuelta |
| Refinamientos de una URL fija | `/botas-de-futbol/nike/?superficie=ag`, `/ofertas/?categoria=balones&talla=4` | Regla general de filtros (fila "Filtros"): `noindex, follow`, sin canonical a otra URL. No es el mismo listado: un canonical hacia la URL fija sería una señal falsa que Google suele ignorar |
| Filtro por categoría en secciones transversales (v2.1) | `/nike/?categoria=balones` (sin URL fija) | Parámetro `noindex, follow`. Al elegir categoría aparecen los filtros de ese tipo (`attribute_definitions.filterable` del tipo y sus padres); los filtros comunes (precio, marca fuera de la sección de marca, disponibilidad) están siempre |
| Modelo (v2.1) | `?modelo=predator` en hubs, secciones y ofertas | Siempre `noindex, follow`. Junto al filtro, enlace rastreable a la guía del modelo si existe ("Todas las versiones de adidas Predator" → `/guias/adidas-predator/`) |
| Orden | `?orden=precio`, `?orden=mas-vendidos` | Igual que filtros |
| Paginación (cambio del 07-12-2026 por decisión del usuario: ruta en vez de `?pagina=2`) | `/{categoria}/pagina/2/`, `/botas-de-futbol/ninos/pagina/2/`, `/nike/pagina/2/` | Una página estática por tanda. Indexable, `canonical` a sí misma (no a la página 1), enlaces `<a href>` rastreables a las páginas ("Página 1 · Página 2", incluidas anterior y siguiente), title con " – página 2", fuera del sitemap. 24 productos por página. `/pagina/1/` redirige (308) a la URL sin número; un número fuera de rango o mal escrito da 404. `pagina` es slug reservado en cualquier nivel (`reserved_slugs`, ámbito `*`) |
| Campañas | `?utm_*`, `?ref=` | Canonical a la URL limpia; nunca en enlaces internos |
| Búsqueda interna | `/buscar?q=` | `noindex` + `Disallow` en robots.txt |
| Comparador y resultado del asistente | `/comparar?ids=`, `/encuentra-tu-bota/resultado` | `noindex`; comparador también `Disallow` |
| Enlaces de salida a tienda | `/ir/{oferta}` (redirección interna recomendada) o enlace directo | `rel="sponsored nofollow"`, pestaña nueva avisada (D8); `/ir/` con `Disallow` y `X-Robots-Tag: noindex` |
| Previews de Vercel | `*.vercel.app` y ramas | `X-Robots-Tag: noindex` en todo dominio que no sea el de producción |

### 7.3 Indexación: qué se indexa y qué no

| Tipo | Indexable si… | Si no cumple |
| --- | --- | --- |
| **Catálogo, secciones de marca** (`/nike/`) y combinaciones con URL fija (`/botas-de-futbol/nike/`, `/botas-de-futbol/ofertas/`) (v2.1) | Como hub y filtro fijo (fila siguiente) | Como hub y filtro fijo |
| **`/ofertas/` y `/{hub}/ofertas/`** (v2.1) | Texto propio y al menos 1 oferta válida en algún momento de los últimos 30 días | Sin ofertas válidas: sigue publicada e indexable con "ahora no hay ofertas comprobadas" y enlaces a las guías de "baratas"; si pasa más de 90 días sin ninguna, `noindex, follow` hasta que vuelva. Nunca 404 (Black Friday y rebajas vuelven cada año a la misma URL) |
| **`/mas-vendidos/`** (v2.1) | Nunca (navegación) | Solo se publica con fuente válida (CLAUDE.md) |
| **Guía con consulta de un modelo o balón oficial** (`/guias/adidas-predator/`, `/guias/balon-del-mundial/`) (v2.1) | Como guía: siempre que tenga texto propio. Su listado no tiene umbral (un modelo puede tener 3 versiones) | Si no queda ninguna versión con oferta, la guía sigue indexable con "sin ofertas ahora" (el modelo se sigue buscando) |
| **Catálogo**: hub y filtro fijo | Siempre que tenga texto propio (5.1) y ≥ 6 productos activos | Con menos: se mantiene publicada e indexable si el texto aporta (criterio y guía); si queda en 0 productos más de 30 días, `noindex, follow` hasta que vuelva |
| **Contenido con listado principal** (listas "las X mejores" y "por menos de X €", regalos, landings, "más vendidas" con fuente) | ≥ **5** productos que cumplen la regla + criterio visible + fecha | Publicable con 3-4 (mínimo del UX, E11) pero `noindex, follow`. Con < 3, no se publica (UX). Si una colección publicada baja de 3 durante más de 30 días: `noindex`, nunca 404 |
| Estacionales (todas son contenido: regalos de Navidad, comunión, Día del Padre, calendario de adviento) | Todo el año (URL estable) | Fuera de temporada, texto "vuelve en…" y selección del año anterior **sin precio caducado**; nunca se borran |
| Página de jugador | Fuente fechada de qué bota lleva + ≥ 3 productos (versión adulto, niño o alternativa) | `noindex` hasta tener fuente |
| Ficha | Texto propio (veredicto, para quién sí/no, mínimo ~80 palabras) **y** al menos una oferta activa o el botón de Amazon | Las "fichas básicas" que publica el importador sin texto propio van en `noindex, follow` hasta que se completen. Evita cientos de páginas iguales a las de otros afiliados con la misma descripción del feed |
| Ficha sin ofertas (E6b, E9) | Sigue indexable hasta 90 días (decisión del UX) | A los 90 días: 301 al sucesor si existe; si no, a su categoría principal |
| Contenido sin listado principal (guías, páginas sobre una marca o un producto), cómo elegimos, quiénes somos, afiliación | Siempre | - |
| Índice de contenido `/guias/` | Siempre (como antes, sin principal propia); paginado como los listados (7.2) | - |
| Entrada de portada, más vendidos (índice), legales salvo afiliación, newsletter, cuenta | Nunca (`noindex, follow`) | - |
| Idiomas distintos del castellano | Solo páginas traducidas y revisadas | Ver 7.5 |

En código (ronda 8, 13-12-2026): la vista `page_indexability`
(`supabase/migrations/20261213000200_indexability.sql`) aplica una regla por fila de esta tabla, con
motivo, y `packages/core/src/indexing/indexability.ts` la misma para el panel. El filtro fijo
(subcategoría) va con el hub (≥ 6), como dice esta tabla; las colecciones con ≥ 5 (CLAUDE.md). Las
páginas fijas llevan un papel (`static_role`): solo `about` (cómo elegimos, afiliación) e `index`
(`/guias/`) se indexan. Solapamiento entre listas (C1/C8, 15-seo A3, usuario 13-12-2026): si dos listas
comparten más de la mitad de su listado principal, la más genérica sale del índice hasta diferenciarla
(`packages/core/src/indexing/listing-overlap.ts`).

Los umbrales dependen del **tipo de página**, no de la carpeta: mover una lista a `/guias/` no cambia
su umbral (sigue siendo ≥ 5 para indexar y ≥ 3 para publicar).

`canonical` absoluto y a sí misma en toda página indexable; nunca hacia otra página salvo
duplicados técnicos (mayúsculas, parámetros de campaña).

### 7.4 Metadatos: plantillas

Límites: title ≤ 60 caracteres (incluido " | ALPIE"); description 120-155. Si el title generado
supera el límite, se quita primero el complemento (después de los dos puntos), nunca la
palabra clave ni la marca. Todos los campos son **editables en el panel** con la plantilla como
valor por defecto.

| Tipo | Title | Meta description |
| --- | --- | --- |
| Portada (propuesta 12-12-2026, sección 14; sustituye a "ALPIE, cortita y al pie: material de fútbol con criterio") | `Tiendas de fútbol online: compara precios \| {marca}` (principal delante, marca al final, como el resto) | Comparamos botas, balones, guantes y regalos en varias tiendas de fútbol online, con la fecha de cada precio. Consejo breve para familias y jugadores. |
| Hub | `{Principal}: {complemento} \| ALPIE` | `{Qué resuelve en 1 frase}. {Nº} modelos de {Nº tiendas} tiendas con precio comprobado y consejos para acertar.` |
| Subcategoría | `{Principal}: {para quién / qué mirar} \| ALPIE` | `{Criterio corto}. Te explicamos qué mirar y comparamos precios en varias tiendas.` |
| Lista de precio | `Las {N} mejores {producto} por menos de {X} € \| ALPIE` ({N} = recuento real, E11) | `Selección actualizada el {dd/mm/aaaa}: {N} {producto} por menos de {X} € con el motivo de cada una y el precio por tienda.` |
| Ranking | `Mejores {producto} {año}: {criterio} \| ALPIE` (el año solo si la lista se ha revisado ese año) | igual al anterior |
| Más vendidas | `{Producto} más vendidas en {fuente} ({mes} {año}) \| ALPIE` | Indica fuente y fecha |
| Sección de marca (v2.1) | `{Marca} fútbol: {tipos con más productos} \| ALPIE` (sin "botas" al principio: C19) | `Todo lo de fútbol de {Marca} que comparamos: {tipos}. Precio en varias tiendas, con fecha.` |
| Ofertas (v2.1) | `Ofertas de {producto} con precio comprobado \| ALPIE`; en `/ofertas/`: `Ofertas y outlet de fútbol con precio comprobado \| ALPIE`. En temporada, "Black Friday" o "rebajas" en el complemento | `Bajadas de precio de {producto} comprobadas el {dd/mm/aaaa}, con el precio anterior según la tienda.` (sin cifras) |
| Guía de modelo (v2.1) | `{Marca} {Modelo}: qué versión elegir \| ALPIE` | `Todas las versiones de {Marca} {Modelo} (de Club a Elite), para quién es cada una y su precio en varias tiendas.` |
| Regalo | `Regalos de fútbol para {receptor/edad} \| ALPIE` | `Ideas de regalo de fútbol para {…} por tramos de precio, con aviso de talla. Sin saber de fútbol, aciertas.` |
| Jugador | `Botas de {Jugador}: {qué lleva / versión niño} \| ALPIE` | `Qué botas lleva {Jugador} según {fuente}, la versión más barata de la misma línea y la de niño.` |
| Guía | `{Pregunta o tema}: {respuesta corta} \| ALPIE` | Responde en una frase y anuncia la tabla |
| Ficha | `{Marca} {Modelo} {versión}: precios y análisis \| ALPIE` | `{Veredicto en 1 frase}. Compara el precio en {Nº} tiendas, con fecha y hora de comprobación.` |

Reglas:
- **Nunca precio en title ni description** (caducaría en la SERP antes que el feed; regla de
  coincidencia de precio de CLAUDE.md).
- "Mejores" o "las N mejores" solo en páginas que de verdad ordenan con criterio editorial.
- Un único H1 por página, que contiene la principal. H2 con secundarias cuando son naturales.
- `<html lang="es-ES">` (y `ca-ES`, `gl-ES`, `eu-ES` en cada idioma).
- Imágenes con `alt` descriptivo (marca, modelo, versión), sin relleno de palabras clave.

**Open Graph y redes**: `og:site_name = ALPIE`, `og:type` (`website` en listados, `article` en
guías, `product` en fichas), `og:title`, `og:description`, `og:url` = canonical, `og:locale =
es_ES` (+ `og:locale:alternate` cuando haya idiomas), `twitter:card = summary_large_image`.
`og:image` **generada por ALPIE** (plantilla con logo, título y color de categoría, 1200×630,
p. ej. con `next/og`), nunca la foto del feed ni de Amazon (sus condiciones de uso no cubren
compartirlas como imagen de la web) y nunca con precio.

Requisitos para dev-agent (metadatos):
1. Campos SEO por página en la base de datos: title, description, H1, slug, principal,
   secundarias, robots (index/noindex), canonical opcional, imagen OG, fecha de revisión.
2. Generación por plantilla + edición manual en el panel; el panel avisa si el title pasa de 60
   o la description de 155, y bloquea principales duplicadas (6).
3. `dateModified` real: cambia cuando cambia la selección o el texto, no en cada importación de
   precios.

### 7.5 Multi-idioma (listo para ampliar)

| Tema | Decisión |
| --- | --- |
| Estructura | Raíz = castellano; `/ca/`, `/gl/`, `/eu/` del mismo dominio (D19) |
| Slugs | **Traducidos** en categorías, filtros fijos y contenido (`/ca/botes-de-futbol/gespa-artificial/`, `/ca/pilotes-de-futbol/`). En fichas se traduce el prefijo y se mantiene el slug del producto (`/ca/producte/adidas-predator-club-fg-mg-nino/` → el sufijo de público sí se traduce si el equipo lo prefiere; decidirlo una vez) |
| Prefijos de carpeta por idioma (v2) | Contenido: `/guias/` (es), `/ca/guies/`, `/gl/guias/`, `/eu/gidak/`. Fichas: `/producto/` (es), `/ca/producte/`, `/gl/produto/`, `/eu/produktua/`. **[por comprobar]** las formas gallega y vasca con revisión nativa antes de abrir cada idioma (la catalana `producte` ya estaba en el plan). Se declaran una vez en `apps/web/src/i18n/routing.ts`. El slug de cada página de contenido también se traduce (`/guias/regalos-para-entrenadores-de-futbol/` ↔ `/ca/guies/regals-per-a-entrenadors-de-futbol/`, ejemplo sin medir: el slug catalán lleva la búsqueda medida en catalán) |
| Filtrar el contenido con varios idiomas | Con un solo idioma basta "la URL contiene `/guias/`". Con varios, expresión regular en Search Console y Analytics: `/(guias\|guies\|gidak)/` (gallego comparte `guias`). Alternativa más simple: el informe por "agrupación de contenido" de Analytics con el tipo de sección (`content` / `catalog` / `product`), que la web envía en cada página vista (ARCHITECTURE.md §4.6) |
| hreflang entre catálogo y contenido | Siempre entre la **misma página** en otro idioma (mismo `page_id`), nunca entre una página de catálogo y una de contenido. Una página de contenido traducida puede tener un slug que no se parece al castellano: el enlace sale de la tabla de traducciones, no de la URL |
| Modelo de datos | Cada página tiene un identificador común y una fila por idioma (slug, title, description, H1, textos, estado de revisión). El mapa hreflang se genera de esa tabla |
| hreflang | En el `<head>` de cada versión: todas las versiones existentes **incluida ella misma**, recíprocas, con `es-ES`, `ca-ES`, `gl-ES`, `eu-ES` y `x-default` → versión en castellano. Mientras solo exista castellano, no hace falta hreflang (se puede emitir `es-ES` + `x-default` a sí misma sin efecto negativo). Una sola fuente de hreflang (HTML **o** sitemap, no las dos con datos distintos); recomendación: HTML |
| Si falta la traducción | La página **no existe** en ese idioma (404 normal si alguien escribe la URL): no se sirve castellano bajo `/ca/`, no se emite hreflang hacia ella, y el selector de idioma en esa página lleva a la portada del idioma o se oculta (selector solo con idiomas completos, D19) |
| Publicación | Por bloques completos (UX: "no ofrecer catalán a medias"): por ejemplo, primero catalán con regalos, camisetas y balones de club (research 6: la demanda en catalán está en clubes, "samarreta del barça", "pilota… del barça"), después el resto |
| Traducción | Localización, no traducción literal: vocabulario medido en cada idioma (`botes`, `pilota`, `canyelleres`, `guants de porter`, `samarreta`). Traducción automática permitida como borrador; publicación con revisión humana (textos en nombre de la marca, CLAUDE.md) |
| Palabras clave por idioma | Lista propia por idioma medida en su Google (Keyword Planner con idioma catalán; para gallego y euskera, comprobar si Keyword Planner los ofrece; si no, Search Console tras publicar). Nunca reutilizar los rangos del castellano |
| Sitemaps | Uno por sección (catálogo, contenido, productos) e idioma dentro del índice (7.8) |
| Datos estructurados | `inLanguage` en WebPage y Article; Organization única para todos los idiomas |

### 7.6 Datos estructurados (JSON-LD, generado en servidor) — v2, cerrado el 06-12-2026

Lo pidió el usuario con la separación catálogo / contenido ("y los schemas, que no se olvide"). Se
genera en servidor (`apps/web/src/lib/seo/json-ld/`, ARCHITECTURE.md §4.3), un constructor por tipo
de página, con un solo `<script type="application/ld+json">` por página que contiene un `@graph`.

**Fuente oficial**: la documentación de datos estructurados de Google Search Central y schema.org
**no se ha podido abrir desde este entorno** (sin acceso de red a developers.google.com). Todo lo
que depende de cómo Google usa hoy un tipo (qué resultados enriquecidos da, qué campos exige) va
marcado **[por comprobar]** y se verifica antes de implementar (dev-agent) y en el QA del paso 15.

#### 7.6.1 Reglas comunes (todas las páginas)

1. **Una sola fuente por dato**: el JSON-LD se construye en el mismo render y con los **mismos
   datos** que la parte visible (misma revisión publicada, misma consulta de productos, misma vista de
   precio). Nunca hay campos aparte "para SEO" que puedan decir otra cosa que la página. Si un dato no
   se ve en la página, no va en el JSON-LD.
2. **Marca**: nombre, logo, URL, perfiles (`sameAs`) y firma salen de `@repo/brand` (R-MARCA), nunca
   escritos en plantillas. Nombre del sitio: "Cortita y al pie" (Q1 = C; donde este documento dice
   "ALPIE" en datos estructurados, léase "Cortita y al pie").
3. **Autor**: la firma visible es "Equipo Cortita y al pie" (CLAUDE.md, Q9). En `Article`, `author`
   = la `Organization` del sitio (referencia por `@id`), igual que `publisher`. Nunca personas ni
   número de personas. **[por comprobar]** si Google pide que `author.name` coincida literalmente con
   la firma visible ("Equipo …") o le basta con la organización; si lo pide, `author` pasa a
   `Organization` con `name` = firma completa y `url` = `/quienes-somos/`.
4. **Precio válido** (CLAUDE.md, vista `offer_price_status`): en `offers` entran solo las ofertas en
   estado `checked` (≤ 24 h) o `may_have_changed` (> 24 h y ≤ 7 días; visibles con "puede haber
   cambiado"). `not_counted` (> 7 días) y `no_price` (Amazon sin API) **no entran** ni en precios ni
   en `offerCount`. Si no queda ninguna, el `Product` va **sin `offers`**. `priceValidUntil` no se
   inventa: se omite. El JSON-LD se regenera con cada importación (revalidación, 7.9).
5. **Nada de `AggregateRating`** al lanzar (no hay opiniones de usuarios). Nunca copiar valoraciones
   ni número de reseñas de Amazon o de tiendas. `Review` solo con puntuación editorial propia visible
   y criterio publicado (fase 3: opiniones propias con el aviso Ómnibus, UX 9.3).
6. **Migas**: `BreadcrumbList` en todas las páginas salvo la portada, generado por la misma función
   que la miga visible (7.1.2). En catálogo y fichas sigue las categorías; en contenido, la cadena de
   página padre, **aunque no coincida con la URL `/guias/…`**. Cada `ListItem` lleva `position`,
   `name` (nombre corto visible) e `item` (URL canónica del padre); el último puede ir sin `item`.
7. **FAQPage** solo con preguntas y respuestas visibles en la página (bloque `FaqSection`). Desde 2023
   Google limita el resultado enriquecido de FAQ a webs oficiales y de salud **[por comprobar que
   sigue igual]**: no dará fragmento, se mantiene porque describe el contenido.
8. **Página web** de cada URL: un nodo `WebPage` (o su subtipo de la tabla) con `@id` = URL canónica +
   `#webpage`, `url`, `name` (title), `inLanguage`, `isPartOf` → `WebSite` (`@id`), `breadcrumb` →
   `BreadcrumbList`. `WebSite` y `Organization` se describen completos en la portada; en el resto, solo
   por `@id`.
9. **Sin precio** en title, description ni `name`; **sin fotos de jugadores**; `image` de páginas =
   la imagen para compartir generada (sin precios); `image` de productos = URL del feed o de Amazon
   tal como se muestra.
10. Páginas `noindex` (fichas básicas, filtros, entradas de portada, vistas compartidas): llevan el
    mismo JSON-LD que tendrían indexadas (no estorba y evita dos caminos de código); comparador,
    búsqueda y resultado del asistente no llevan.

#### 7.6.2 Tabla por tipo de página

| Sección | Tipo de página (`pages.kind`) | Ejemplo de URL | Tipos schema.org | Campos y de dónde salen (base de datos) | Restricciones |
| --- | --- | --- | --- | --- | --- |
| Raíz | Portada (`home`) | `/` | `WebSite` + `Organization` + `WebPage` | `@repo/brand`: `name` "Cortita y al pie", `alternateName` (["cortitayalpie.com"], ampliable desde brand), `url` (`NEXT_PUBLIC_SITE_URL`), `logo` (≥ 112×112 **[por comprobar]**), `sameAs` (perfiles reales), `email` o `contactPoint`. `inLanguage` del idioma. `SearchAction` hacia `/buscar?q={search_term_string}` opcional | `name` del WebSite = title de portada = `og:site_name` (sección 9). Google retiró el cuadro de búsqueda en resultados en 2024 **[por comprobar]**: no aporta, no molesta |
| Catálogo | Hub (`hub`) | `/botas-de-futbol/` | `CollectionPage` + `ItemList` + `BreadcrumbList` (+ `FAQPage` si hay preguntas visibles) | Revisión publicada (`content_revisions.seo`): `name`, `description`. Listado principal (`product_queries` vía `run-product-query`): `ItemList.itemListElement` = `ListItem` con `position`, `url` de la ficha y `name` del producto, en el orden visible de **esa página** del listado; `numberOfItems` = los productos de esa página. Miga: `Inicio › Hub` | Sin `Product` completo dentro del listado. **P2 [por comprobar]**: carruseles de producto en el Espacio Económico Europeo con `ItemList` + `Product` completo (estaban en beta); probar primero en listas de contenido |
| Catálogo | Filtro fijo (`subcategory`) | `/botas-de-futbol/ninos/`, `/botas-de-futbol/nike/`, `/botas-de-futbol/ofertas/` | Igual que hub | Igual que hub. Filtro de marca: `about` → `Brand` (`brands.name`, `brands.same_as` si lo hay) | Miga: `Inicio › Hub › Filtro` (coincide con la URL), también cuando se llega desde `/nike/` u `/ofertas/`. En ofertas, `ItemList` sin precios ni descuentos (como en todos los listados): el precio anterior y el actual solo en la ficha (`offers`) |
| Catálogo | Sección de marca (`brand`, v2.1) | `/nike/` | `CollectionPage` + `ItemList` + `BreadcrumbList` + `about` → `Brand` | Como hub; `about` desde `brands` (`name`, `same_as`). Miga `Inicio › Nike` | `ItemList` = productos de la página visible, de todos los tipos |
| Catálogo | Ofertas, más vendidos (`deals`, `bestsellers`, v2.1) | `/ofertas/`, `/mas-vendidos/` | `CollectionPage` + `ItemList` + `BreadcrumbList` | Como hub. En más vendidos, la fuente y la fecha van visibles en la página (no hay propiedad schema para ellas) | Nada de `Offer` con "precio anterior" en el listado. `/mas-vendidos/` es `noindex` pero lleva el mismo JSON-LD (regla 10) |
| Producto | Ficha (`product`) | `/producto/adidas-predator-club-fg-mg-nino/` | `Product` (+ `AggregateOffer` u `Offer`) + `WebPage` (`ItemPage`) + `BreadcrumbList` | `products` + `brands`: `name` (marca + modelo + versión), `brand` → `Brand`; `image` (de la oferta mostrada: feed o Amazon); `description` = veredicto **propio** de la revisión publicada (nunca la del feed); `url`; `offers` desde `offers` + `offer_price_status` (regla 4): `AggregateOffer` con `lowPrice`, `highPrice`, `offerCount`, `priceCurrency: EUR`, `availability`; `Offer` con `price`, `priceCurrency`, `availability` si solo hay una oferta con precio (sin `url` hacia `/ir/`, que está bloqueada en robots.txt). Miga por `products.primary_category_id` | **GTIN** (cambio v2): el GTIN es **por variante** (talla y color, QA-04) y una ficha tiene muchas. No se elige uno al azar: `gtin13` solo si el producto tiene un único GTIN; si tiene varios, al lanzar **sin GTIN** en el `Product`. **P2 [por comprobar]**: marcado de variantes de Google (`ProductGroup` + `hasVariant` + `variesBy`, un `Product` con `gtin13` y su oferta por variante); comprobar si sirve para fragmentos de producto y no solo para fichas de comercio. `Review` solo si se ve `products.editorial_score` con criterio publicado; `author` = Organization. Nunca `AggregateRating` |
| Contenido | Guía (`guide`) | `/guias/tacos-fg-ag-mg-tf/` | `Article` + `WebPage` + `BreadcrumbList` (+ `FAQPage`) | Revisión publicada: `headline` = H1, `description`; `author` y `publisher` = Organization (regla 3); `datePublished` = `page_translations.date_published` (nuevo v2); `dateModified` = `page_translations.date_modified` (cambia con el texto o la selección, no con los precios); `image` = imagen para compartir; `inLanguage`. Miga temática (7.1.2) | `Article` porque la guía lleva firma y fecha visibles (bloque con candado). `BlogPosting` no: no hay blog |
| Contenido | Guía con consulta de un modelo o balón oficial (`collection` con `about`, v2.1) | `/guias/adidas-predator/`, `/guias/balon-del-mundial/` | `CollectionPage` + `ItemList` + `Article` + `BreadcrumbList` (+ `FAQPage`) | `ItemList` = versiones (fichas) de la consulta guardada (marca + modelo), en el orden visible; `about` → `Brand` de la marca del modelo (`pages.about_brand_id`); el nombre del modelo va en `headline` y `name`. `Article` con firma y fecha como en las guías. Miga `Inicio › Botas de fútbol › adidas › Predator` | Sin `Product` del modelo: no es un producto que se compre (cada versión lo es, en su ficha). Sin precios en `ItemList` |
| Contenido | Guía sobre una marca o un producto (`guide` con `about`) | `/guias/nike-mercurial-o-phantom/` (ejemplo de forma, sin medir) | Como guía + `about` | `about` → `Brand` (`pages.about_brand_id` → `brands`) o → el `Product` de su ficha por `@id` (`pages.about_product_id` → URL de la ficha + `#product`), sin repetir ofertas aquí | Las ofertas solo en la ficha (una sola fuente). Canibalización con el filtro de marca: C18 |
| Contenido | Lista "las X mejores", "por menos de X €" (`collection`) | `/guias/botas-de-futbol-por-menos-de-30-euros/` | `CollectionPage` + `ItemList` + `Article` + `BreadcrumbList` (+ `FAQPage`) | `ItemList` del listado principal (consulta guardada o lista curada `collection_items`), en el orden visible del ranking; `numberOfItems` real (E11; el {N} del title sale del mismo recuento). `Article` como en guía: firma y fecha con candado. Miga temática (`Inicio › Botas de fútbol › Por menos de 30 €`) | Mismo **[por comprobar]** de carruseles que en hub (P2). "Mejores" solo si de verdad hay orden editorial (7.4) |
| Contenido | Landing (`collection` sin ranking: selección temática o estacional) | `/guias/calendarios-de-adviento-de-futbol/` (U6 = B) | `CollectionPage` + `ItemList` + `BreadcrumbList` (+ `FAQPage`); `Article` solo si muestra firma y fecha | Como lista | Fuera de temporada, selección sin precio caducado (7.3): en `ItemList` no hay precios, así que no cambia nada |
| Contenido | Regalos (`gift`) | `/guias/regalos-de-futbol-ninos-8-a-10-anos/` | `CollectionPage` + `ItemList` + `BreadcrumbList` (+ `FAQPage`) | `ItemList` del listado principal (productos); las ideas de regalo que son una categoría y no un producto (`gift_ideas.category_id`) no entran en `ItemList` (no son producto). Miga `Inicio › Regalos de fútbol › Para niños de 8 a 10 años` | Sin `Article`: la plantilla de regalo no lleva firma (09b §6.2). El título de temporada (Navidad) cambia `name`, nunca la URL |
| Contenido | Jugador (`player`) | `/guias/botas-lamine-yamal/` | `CollectionPage` + `ItemList` + `BreadcrumbList` + `about` → `Person` | `about.Person`: `name` y `sameAs` (Wikipedia o Wikidata) de la tabla nueva `people` (`pages.about_person_id`). La fuente fechada de "qué bota lleva" va **visible** en la página (no hay propiedad schema para ella) | Sin `image` del jugador (no hay derechos). Sin `Article` salvo que la plantilla muestre firma y fecha (hoy no) |
| Contenido | Índice de contenido | `/guias/` | `CollectionPage` + `BreadcrumbList` | Revisión publicada | Sin `ItemList` de productos |
| Raíz | Cómo elegimos, quiénes somos | `/como-elegimos/` | `AboutPage` + referencia a `Organization` | Revisión publicada | No revelar cuántas personas forman el equipo (CLAUDE.md) |
| Raíz | Asistente, afiliación | `/encuentra-tu-bota/`, `/afiliacion/` | `WebPage` + `BreadcrumbList` | Revisión publicada | — |

Validación: Rich Results Test y Schema Markup Validator en el QA del paso 15; informes de
"Fragmentos de producto" y "Rutas de exploración" en Search Console tras publicar. Comprobación
automática (testing-agent, paso 12): para una muestra de cada tipo, el precio, el número de
productos y las migas del JSON-LD coinciden con lo visible.

### 7.7 Enlazado interno

1. **Menú** (UX 3.4, ampliado en v2.1): Regalos · Botas · Sala · Balones · Porteros · Espinilleras ·
   Entrenador y árbitro · Más (porterías, ropa, camisetas) · **Marcas** (desplegable con las marcas
   que tienen sección: `/nike/`, `/adidas/`…) · **Ofertas** (`/ofertas/`) · Guías. "Más vendidos"
   (`/mas-vendidos/`) entra en el menú solo cuando se publique con fuente válida. Enlaces a los hubs
   del catálogo con su principal como texto o etiqueta corta equivalente ("Botas" →
   `/botas-de-futbol/`). "Regalos" → `/guias/regalos-de-futbol/` (U1 = A). "Guías" → `/guias/`
   (índice de todo el contenido, agrupado por tema). La URL no cambia nada del menú: el menú enlaza
   igual a catálogo y a contenido. Cómo caben 11 entradas en la cabecera lo decide ux/ui (pendiente).
   Dentro del desplegable de cada hub (si lo hay), sus marcas con URL fija y "Ofertas de {hub}".
2. **Hub → hijos**: cada hub enlaza a todos sus filtros fijos indexables y a las páginas de
   **contenido** cuyo padre temático es ese hub o uno de sus filtros (7.1.2), con el texto de su
   principal ("Botas para césped artificial", "Las mejores botas por menos de 30 €"). Es el bloque
   automático "Enlaces a otras páginas" (09b §6.4): con la separación, se rellena por la cadena de
   página padre, no por la carpeta de la URL.
3. **Hijos → hub y laterales**: miga de pan temática (7.1.2) + bloque lateral fijo (UX 3.4): por
   edad ↔ por presupuesto ↔ por superficie ↔ guía de talla ↔ regalos de esa edad, mezclando
   catálogo y contenido.
4. **Ficha → listas**: bloque "**También está en**" con los filtros fijos y las páginas de
   contenido cuyo **listado principal** la incluye (texto = principal de cada una), "Otras
   versiones" y "Alternativas más baratas".
5. **Contenido ↔ catálogo**: cada página de contenido enlaza en el primer párrafo útil a la página
   de catálogo de su tema con la principal de esta como texto; cada hub o filtro enlaza a sus guías
   ("¿Qué talla de balón necesita?"). Regla de C18: la página que pierde una búsqueda enlaza a la
   que gana.
6. **Regalos ↔ producto**: las páginas de regalo enlazan a fichas y al filtro de catálogo útil
   (espinilleras personalizadas, balón talla 4…), y los filtros regalables enlazan a la página de
   regalo de su edad.
7. **Jugador → modelo → fichas**: la página del jugador enlaza a la guía de su modelo
   (`/guias/nike-mercurial/`, v2.1) y a las fichas adulto / niño; la guía de modelo enlaza a cada
   ficha de versión y a `/botas-de-futbol/{marca}/`; cada ficha enlaza a su guía de modelo ("Todas
   las versiones de adidas Predator") y en "También está en" a `/botas-de-futbol/{marca}/`.
8. **Portada**: enlaces a los hubs, a 4-6 páginas de temporada (bloque estacional del UX, casi
   siempre contenido) y a guías de talla. Nada de nubes de enlaces en el pie.
9. **Sin huérfanas**: toda URL indexable recibe al menos 3 enlaces internos rastreables; el QA del
   paso 15 lo comprueba con un rastreo. En contenido cuenta especialmente: `/guias/` no tiene
   jerarquía de carpetas que la enlace sola; los enlaces le llegan del índice `/guias/`, de su padre
   temático y de los bloques automáticos.
10. Enlaces internos sin UTM, sin `nofollow`, siempre a la URL canónica con barra final.
11. Enlaces a tienda: `rel="sponsored nofollow"`; nunca cuentan como enlazado interno.
12. **Secciones transversales ↔ hubs** (v2.1): en `/nike/` y `/ofertas/` el filtro "Categoría" es una
   enlace `<a href>` rastreable cuando la categoría tiene URL fija (`/botas-de-futbol/nike/`,
   `/botas-de-futbol/ofertas/`); si no la tiene, es un botón que aplica el parámetro (no un enlace, 7.2). En cada hub, el filtro Marca
   enlaza igual a `/{hub}/{marca}/` cuando existe, y un bloque "Ofertas de {hub}" enlaza a
   `/{hub}/ofertas/`. `/botas-de-futbol/nike/` enlaza a `/nike/` ("Todo Nike de fútbol") y a las guías
   de modelo de esa marca. `/botas-de-futbol/ofertas/` enlaza a `/guias/botas-de-futbol-baratas/` y a
   las listas "por menos de X €", y estas, a la de ofertas (C20).
13. **Más vendidos**: el filtro "Botas" de `/mas-vendidos/` enlaza a `/guias/botas-de-futbol-mas-vendidas/`
   cuando existe; esa guía enlaza a `/botas-de-futbol/` y a `/guias/mejores-botas-de-futbol/`
   ("si buscas criterio y no popularidad").

### 7.8 Sitemap y robots

**Sitemaps** (generados desde la base de datos en cada publicación o importación), **uno por
sección** para ver la indexación de cada una por separado en Search Console:
- `/sitemap.xml` (índice) →
  - `sitemap-catalog.xml`: portada, hubs, filtros fijos (también `/{hub}/{marca}/` y `/{hub}/ofertas/`),
    secciones de marca y `/ofertas/` cuando son indexables (v2.1; `/mas-vendidos/` no, es `noindex`)
    y páginas de servicio indexables (cómo
    elegimos, quiénes somos, afiliación, asistente; son pocas y no justifican un archivo propio).
  - `sitemap-content.xml`: todo `/guias/` (índice incluido; también las guías con consulta de modelo,
    balón oficial y "más vendidas").
  - `sitemap-products-{n}.xml`: fichas indexables, troceado cada 10.000 URL.
  - Al abrir un idioma, los mismos tres por idioma (`sitemap-content-ca.xml`…).
  (Nombres en inglés como en ARCHITECTURE.md §5.3; el nombre de un sitemap no influye en el SEO.)
- Solo URL **indexables y canónicas**, con `<lastmod>` = `dateModified` real (7.4). Sin páginas
  2+, sin filtros, sin noindex.
- Enviar en Search Console y Bing Webmaster Tools.

**robots.txt** (producción):
```
User-agent: *
Disallow: /buscar
Disallow: /comparar
Disallow: /ir/
Disallow: /api/
Disallow: /mi-alpie/
Disallow: /panel/

Sitemap: https://{dominio}/sitemap.xml
```
- Rastreadores de IA (Q13 y CLAUDE.md): permitir los de búsqueda y respuesta (OAI-SearchBot,
  ChatGPT-User, PerplexityBot, Claude-SearchBot, Claude-User…) y bloquear los de entrenamiento
  (GPTBot, ClaudeBot, Google-Extended, CCBot…). Googlebot y Bingbot, permitidos. Corregido el
  06-12-2026: el texto anterior decía "sin bloqueos específicos", en contra de Q13.
- **Comprobación obligatoria tras publicar** (sección H del agente): pedir la portada, un hub y
  una ficha con cada user-agent anterior **desde dos orígenes** (la red del equipo y una IP de
  nube) y confirmar 200. La protección contra bots de Vercel o de un CDN puede bloquear por IP
  aunque robots.txt lo permita.
- Previews y dominios secundarios: `X-Robots-Tag: noindex` (7.2). Dominios de redirección
  (`alpiefutbol.com` si se compra): 301 por ruta al dominio principal, sin contenido propio.

### 7.9 Rendimiento y renderizado (requisitos SEO para dev)

- Todo lo indexable se sirve **renderizado en servidor** (SSG/ISR o SSR de Next.js): título, H1,
  texto, listado con nombres, precios con fecha y enlaces a fichas presentes en el HTML inicial.
  Nada de listados que solo aparecen tras JavaScript en cliente.
- Revalidación (ISR) de listados y fichas tras cada importación, para que precio visible y
  `offers` coincidan con la tienda.
- Core Web Vitals en verde en móvil (lo detalla wpo-agent): imágenes del feed con dimensiones
  fijas y `loading="lazy"` salvo la primera; las de Amazon se sirven desde Amazon (CLAUDE.md), no
  se proxifican.
- Sin intersticiales al entrar (D20).
- Códigos: 404 real para lo que no existe (E10), 410 opcional para colecciones retiradas, 301
  para cambios de slug y fichas retiradas a 90 días; tabla de redirecciones editable en el
  panel.

### 7.10 Cambios respecto al UX (para validar)

Nota v2: las URL de esta tabla son las de la v1. Las que pasan a contenido (regalos, jugadores,
listas) cambian otra vez en la v2: manda la tabla de la sección 12.

| UX v2 | Esta estrategia | Motivo |
| --- | --- | --- |
| `/botas/`, `/balones/`, `/guantes-portero/`, `/porterias/`, `/ropa/`, `/regalos/` | `/botas-de-futbol/`, `/balones-de-futbol/`, `/guantes-de-portero/`, `/porterias-de-futbol/`, `/ropa-de-futbol/`, `/regalos-de-futbol/` | El dominio no contiene "fútbol": el slug del hub recoge la principal completa |
| `/entrenador/`, `/arbitro/` | `/material-de-entrenamiento/`, `/material-de-arbitro/` | Slug con la búsqueda real; la etiqueta del menú sigue siendo "Entrenador" y "Árbitro" |
| `/botas/nino-nina/` | `/botas-de-futbol/ninos/` (H1 "para niños y niñas") | Coincide con la búsqueda medida ("para ninos" 500) |
| `/regalos/ninos-5-7-anos/`… | `/regalos-de-futbol/ninos-5-a-7-anos/`, `ninos-8-a-10-anos`, `ninos-11-y-12-anos` | Tramos (no una página por edad): evita 8 páginas casi iguales; el title nombra cada edad. Si Search Console muestra una edad con mucha demanda, se separa |
| `/regalos/por-menos-de-10-euros/` … `/mas-de-70-euros/` (5 URL) | Tramos como **filtro** + una página `/regalos-de-futbol/baratos/` | C8; Q4 |
| `/regalos/navidad/` | Integrada en el hub `/regalos-de-futbol/` con title de temporada | C7; Q5 |
| `/botas/mbappe/` y `/jugadores/{jugador}/` | `/botas-de-futbol/jugadores/{jugador}/` (y `/camisetas-de-futbol/jugadores/` en P2) | "botas X" y "camiseta X" son búsquedas distintas; separadas por producto |
| Sin "hombre" | `/botas-de-futbol/hombre/` y `/zapatillas-futbol-sala/hombre/` (P2) | "zapatillas futbol sala hombre" 5.000 (G); Q6 |
| Páginas de entrada de portada sin regla | `noindex, follow` | C17 |
| `/camisetas` dentro de `/ropa/` | Hub propio `/camisetas-de-futbol/` | Rango 50.000 frente a 500 de "ropa de futbol" |

---

## 8. Medición

Herramientas: las gratuitas del proyecto (CLAUDE.md). No hay herramienta de posiciones de pago:
**Search Console es la fuente de verdad** de clics, posiciones y canibalización.

1. **Search Console**: propiedad de dominio (verificación DNS) en cuanto se compre el dominio;
   propiedades de prefijo por idioma (`/ca/`…) cuando existan. Enviar sitemaps. Lo mismo en
   **Bing Webmaster Tools** (también alimenta a varios asistentes de IA).
2. **Etiquetado**: en la hoja del mapa, cada URL con sección (catálogo, contenido, producto), tipo
   (hub, filtro fijo, lista, regalo, jugador, guía, ficha) y grupo (botas, sala, balones…). La
   sección se filtra directamente en Search Console y Analytics: "la URL contiene `/guias/`"
   (contenido), "contiene `/producto/`" (fichas), el resto es catálogo y servicio. Exportación mensual de Search Console
   por página y consulta, cruzada con esa hoja.
3. **Seguimiento de posiciones sin herramienta de pago**: lista fija de 40 consultas (las
   principales P1 + marca) revisada en Search Console (posición media por consulta y página).
   Si más adelante hay presupuesto, un proyecto de posiciones para España/castellano con el
   dominio de producción.
4. **Eventos** en analítica: clic saliente a tienda (con tienda, producto, página de origen y tipo
   de página), uso del asistente, alta en newsletter. El clic saliente desde orgánico es el
   indicador de negocio más cercano a la venta.
5. **Indicadores** (revisión mensual):
   - Páginas indexadas frente a enviadas (informe de indexación).
   - Clics orgánicos **no de marca** por grupo (botas, sala, balones, regalos…).
   - Impresiones y posición de las principales P1.
   - Búsquedas de marca: "alpie", "alpie futbol", "cortita y al pie", "cortitayalpie" (sección 9).
   - Consultas con impresiones en 2 o más URL propias en los últimos 3 meses (canibalización):
     deben bajar.
   - Clics salientes desde orgánico por página.
   - Picos estacionales: comparar con la tabla 5.3.
6. **Revisión de la estrategia**: a los 3 meses de publicar, con datos reales: qué edad de regalo
   separar, si "bambas" tiene peso propio, si "espinilleras pequeñas" es mini o infantil, si se
   activan páginas de hombre, marcas y líneas.

---

## 9. SEO de marca: ALPIE frente a cortitayalpie.com

### 9.1 Lo que dicen los datos (05-12-2026)

- Keyword Planner: ni "alpie" ni "cortita y al pie" aparecen en los 14 archivos (marca nueva).
- Autocompletar de "alpie": `alpiedelarbol`, `alpinestars`, `al pie`, `alpieg`, `alpiel`,
  `alpiedelaletra`, y con espacio `al pie de la letra`, **`alpie calzado`**. "alpie futbol" no
  devuelve sugerencias. Es decir: quien escriba "alpie" verá otras marcas, **una de ellas de
  calzado**.
- Autocompletar de "cortita y al pie": `cortita y al pie ud radio`, `… libro`, `… opiniones`,
  **`… tienda`**, `… podcast`, **`… camisetas opiniones`**, `… chaco`, `… fútbol 5`, y
  `cortitayalpie@gmail.com`. El eslogan es una expresión futbolera muy usada y **ya hay al menos
  una tienda de camisetas con ese nombre** (no se ha podido comprobar de qué país ni si tiene
  marca registrada: los dominios no son accesibles desde este entorno).
- Consecuencia: el dominio `cortitayalpie.com` coincide con una expresión que ya usan otros
  (radio, libro, podcast, tienda, fútbol 5) y no coincide con la marca del logo (ALPIE). Las dos
  formas de buscar la marca tienen ruido.

### 9.2 Opciones de dominio (antes de comprar)

| Opción | A favor | En contra |
| --- | --- | --- |
| **A. cortitayalpie.com principal** (decisión actual) | Memorable; el eslogan explica el tono; ya decidido | Desajuste marca/dominio; ruido de otras entidades "cortita y al pie" (incluida una tienda de camisetas); el usuario que recuerda "ALPIE" no adivina el dominio |
| **B. Dominio con "alpie" principal** (p. ej. `alpiefutbol.com`, previsto en CLAUDE.md como redirección) y cortitayalpie.com redirigiendo | Marca = dominio; "alpie futbol" es una búsqueda limpia (sin sugerencias de otros); el nombre del sitio en Google sale coherente | Menos evocador; hay que comprar los dos igualmente |
| C. Cambiar la marca a "Cortita y al pie" | Coincide con el dominio | Choca con usos existentes (tienda, radio, podcast); riesgo legal mayor |

**Recomendación SEO**: B, si `alpiefutbol.com` (o `alpie.es`) está disponible y la comprobación de
marca (Q2) no da conflicto. Si el equipo mantiene A, aplicar la mitigación de 9.3, que funciona,
aunque con más esfuerzo de marca. En cualquier caso, comprar **los dos** y redirigir uno al otro
con 301 por ruta (Q1).

### 9.3 Mitigación si el dominio es cortitayalpie.com

1. **Nombre del sitio en Google**: datos `WebSite` en portada con `name: "ALPIE"` y
   `alternateName: ["Cortita y al pie", "cortitayalpie.com"]`; el mismo nombre en el title de
   portada ("ALPIE, cortita y al pie: …"), `og:site_name: ALPIE` y el logo. Google elige el
   nombre del sitio de esas señales; si son coherentes, en los resultados saldrá "ALPIE" en vez
   de "cortitayalpie.com".
2. **Sufijo de marca en todos los titles**: " | ALPIE".
3. **Logo** con "ALPIE" legible y el eslogan debajo; `Organization.logo` y `slogan`.
4. **Página "Quiénes somos"** que explique en una frase "ALPIE viene de «cortita y al pie»" (une
   las dos formas para lectores y buscadores) sin revelar quién forma el equipo.
5. **Perfiles sociales con el mismo nombre** (Instagram, TikTok, YouTube, Pinterest, X) y
   `sameAs` hacia ellos; mismos nombre, logo y enlace. Pinterest encaja con regalos.
6. **Consultas de marca a vigilar en Search Console**: "alpie", "alpie futbol", "alpie botas",
   "cortita y al pie", "cortitayalpie". Objetivo: posición 1 para "alpie futbol" y "cortitayalpie"
   a los 3 meses. "alpie" a secas puede tardar (otras entidades).
7. **Comunicación**: en newsletter, redes y materiales impresos, escribir "ALPIE ·
   cortitayalpie.com" juntos; en el correo, remitente "ALPIE".
8. **Dominio de redirección** (`alpiefutbol.com`): 301 por ruta, sin contenido duplicado.
9. **Marca registrada**: comprobar "ALPIE" y "Cortita y al pie" en OEPM y EUIPO, clases 25
   (calzado y ropa), 28 (artículos de deporte) y 35 (publicidad y venta) antes de comprar el
   dominio y antes de imprimir nada (Q2). "alpie calzado" aparece en el autocompletar.

---

## 10. Riesgos y mitigación

| # | Riesgo | Impacto | Mitigación |
| --- | --- | --- | --- |
| R1 | **Contenido fino**: muchas colecciones y fichas generadas por reglas con poco texto | Google ignora o desindexa; afecta a la valoración de todo el sitio | Mínimos de 7.3; fichas básicas en noindex; texto propio por plantilla de 5.1 con aprobación humana; lanzar menos páginas pero completas (UX) |
| R2 | **Afiliación y E-E-A-T**: web nueva que recomienda productos sin haberlos probado | Los sistemas de reseñas de Google premian experiencia demostrada; listas genéricas de afiliado posicionan mal | Página "Cómo elegimos" con criterio y fuentes; veredicto propio en cada ficha ("para quién sí / no"); aviso de afiliación visible; no afirmar "probado" si no se ha probado; datos con fuente; fotos propias cuando el equipo tenga el producto (Q8); autoría clara (Q9); actualización con fecha real |
| R3 | **Imágenes duplicadas de los feeds** (todas las webs afiliadas usan la misma foto) | Ninguna ventaja en Google Imágenes; páginas parecidas a las de otros afiliados | Las fotos no se usan como diferencia: la diferencia es el texto, la selección y la tabla de ofertas. OG propias (7.4); ilustraciones propias en hubs y guías; fotos propias en fase posterior (Q8) |
| R4 | **Réplicas de camisetas** | Reputación ("marca y confianza"), posibles normas de las redes de afiliación, enlazar a falsificaciones | No se apunta a "réplicas"; "camisetas baratas" en seguimiento; guía "originales y fiables" como contenido de confianza; texto legal de autenticidad ya decidido; revisar tiendas antes de incluirlas (Q7) |
| R5 | **Mundial 2026 caducado** (rango 50.000 inflado por el evento, ya terminado) | Tráfico que cae y página con texto viejo | URL sin año; title y texto actualizados a "Mundial 2026 (Trionda)" con fecha; secciones de próximos torneos (Eurocopa 2028, Mundial 2030 en España, Portugal y Marruecos); guía histórica de balones que no caduca |
| R6 | **Precio en SERP o en datos estructurados distinto al de la tienda** | Incumple la regla de CLAUDE.md; Google puede retirar fragmentos | Sin precio en title/description; `offers` regenerado en cada importación; Amazon sin precio fuera de `offers` |
| R7 | **Valoraciones copiadas** de Amazon o tiendas a `AggregateRating` | Acción manual por datos estructurados engañosos | Prohibido en 7.6; QA lo comprueba |
| R8 | **Canibalización por colecciones** (muchas listas parecidas) | Dos URL alternándose y ninguna sube | Reglas de la sección 6, bloqueo en el panel, informe mensual de Search Console |
| R9 | **Bloqueo de rastreadores** por la protección de Vercel/CDN | Google o IA no ven la web aunque robots.txt lo permita | Prueba desde dos orígenes tras publicar (7.8) |
| R10 | **Previews indexadas** (`*.vercel.app`) | Contenido duplicado con el dominio real | `X-Robots-Tag: noindex` fuera de producción |
| R11 | **Decisiones sin SERP revisada** | Páginas apuntando a búsquedas que Google da a otro tipo de resultado (tiendas, Wikipedia) | Todo marcado provisional; revisión manual de 20 SERP antes de diseñar (Q10) |
| R12 | **Marca con conflicto** ("alpie calzado", tienda "Cortita y al pie") | Confusión en búsquedas de marca; riesgo legal | Sección 9; Q1 y Q2 |
| R13 | **Páginas de jugador**: datos de qué bota lleva cambian y el uso de la imagen del jugador | Información falsa o desactualizada; derechos de imagen | Solo con fuente fechada (anuncio de marca o club); sin fotos del jugador; fecha de revisión visible; noindex sin fuente |
| R14 | **Datos de menores** en búsquedas por edad | - | Las páginas por edad no piden ni guardan datos; la equivalencia edad-talla solo con fuente (P12) |

---

## 11. Preguntas para el usuario

Cada pregunta lleva su contexto; se pueden responder por número.

**Q1. ¿Qué dominio será el principal?**
Contexto: la marca del logo es ALPIE, pero el dominio previsto es cortitayalpie.com. En el
autocompletar de Google, "alpie" lleva a otras cosas (entre ellas "alpie calzado") y "cortita y
al pie" ya lo usan una radio, un libro, un podcast, un fútbol 5 y al menos una tienda de
camisetas ("cortita y al pie tienda", "… camisetas opiniones"). Opciones: A) cortitayalpie.com
principal (lo decidido) con la mitigación de la sección 9.3 (nombre del sitio "ALPIE" en datos
estructurados, " | ALPIE" en todos los títulos, perfiles sociales iguales); B) un dominio con
"alpie" como principal (p. ej. alpiefutbol.com, que ya estaba previsto como redirección) y
cortitayalpie.com redirigiendo a él; C) cambiar la marca a "Cortita y al pie" (desaconsejado por
los usos existentes). Recomendación SEO: B si el dominio está libre y la marca no choca (Q2); A
es viable con más esfuerzo de marca. En todos los casos, comprar los dos. ¿Cuál elegís?

**Q2. ¿Podéis comprobar las marcas registradas antes de comprar el dominio?**
Contexto: "alpie calzado" aparece en el autocompletar de Google y las botas son calzado (misma
clase de marca, la 25). Hay que buscar "ALPIE" y "Cortita y al pie" en la Oficina Española de
Patentes y Marcas (OEPM) y en la de la Unión Europea (EUIPO), clases 25 (calzado y ropa), 28
(artículos de deporte) y 35 (publicidad y venta). Desde este entorno no se pueden consultar.
¿Lo hace alguien del equipo o preferís consultarlo con un profesional?

**Q3. ¿Qué nombres de perfiles sociales están libres?**
Contexto: para que Google una la marca con el dominio, conviene tener perfiles con el mismo
nombre (Instagram, TikTok, YouTube, Pinterest, X) y enlazarlos desde la web. Propuesta: "alpie"
o "alpiefutbol" en todas. ¿Podéis comprobar y reservar los que estén libres?

**Q4. ¿Aceptáis cambiar las 5 páginas de regalos por presupuesto por filtros + una página
"Regalos de fútbol baratos"?**
Contexto: el UX aprobó páginas propias para regalos hasta 10, 10-20, 20-40, 40-70 y más de
70 €. Keyword Planner solo da rango 50 para "regalos de futbol baratos" y no hay datos de los
tramos; como páginas aparte serían casi iguales a las de edad y competirían entre sí. Propuesta:
los tramos siguen existiendo como primer control en cada landing de regalo (lo que Carmen
necesita), pero como filtro no indexable, y una sola página indexable
`/regalos-de-futbol/baratos/`. ¿De acuerdo?

**Q5. ¿Aceptáis que la página de regalos de Navidad sea el propio hub de regalos?**
Contexto: en diciembre, "regalos de fútbol" y "regalos de fútbol de Navidad" son prácticamente
la misma búsqueda. Dos páginas competirían. Propuesta: `/regalos-de-futbol/` cambia su título a
"Regalos de fútbol para Navidad y Reyes {año}" de noviembre a enero y muestra el bloque de
Navidad arriba; comunión y Día del Padre sí tienen página propia porque son búsquedas distintas.
¿De acuerdo?

**Q6. ¿Añadimos páginas "de hombre" en botas y zapatillas de sala (fase 2)?**
Contexto: el UX hizo indexable "Mujer" (rango 500) y no previó "Hombre". Keyword Planner da
"zapatillas futbol sala hombre" rango 5.000 y "botas de futbol hombre" rango 500. Serían
páginas con productos de adulto (hombre + unisex), útiles para el jugador amateur (Dani).
¿Las añadimos en la segunda tanda?

**Q7. ¿Cómo tratamos las camisetas "baratas" y "retro"?**
Contexto: "camisetas futbol baratas" (rango 50.000) y "camisetas retro" (50.000) tienen mucho
volumen, pero el autocompletar ("envío rápido", "originales", "páginas fiables") indica que gran
parte es búsqueda de réplicas no oficiales, y "camisetas futbol replicas" tiene rango 5.000.
Decidisteis no restringir a tiendas oficiales (la autenticidad es responsabilidad de la tienda).
Propuesta SEO: no apuntar a "réplicas"; dejar "baratas" y "retro" en seguimiento hasta tener
tiendas con producto legítimo (temporadas anteriores, outlet, retro con licencia); y publicar una
guía "Camisetas de fútbol baratas y fiables: cómo distinguirlas" ("camisetas de fútbol baratas
páginas fiables" rango 5.000), que refuerza la confianza en ALPIE. ¿De acuerdo?

**Q8. ¿Podemos usar fotos propias de productos que tenga el equipo?**
Contexto: la regla actual permite solo imágenes de feeds y de Amazon (no copiar fotos de
tiendas). Todas las webs afiliadas usan esas mismas fotos, y Google valora en las recomendaciones
de producto las pruebas de experiencia propia (fotos reales, medidas, uso). Fotos hechas por el
equipo de botas, balones o espinilleras que ya tenéis no son copia de nadie. ¿Las permitís (sin
mostrar menores ni datos personales)?

**Q9. ¿Cómo firmamos guías y análisis?**
Contexto: Google y los lectores valoran saber quién recomienda. La regla del proyecto es no
revelar cuántas personas forman el equipo ni quién hace qué. Opciones: A) firma "Equipo ALPIE"
con una página de equipo que describe la experiencia en conjunto (frase aprobada: "Entre nosotros
también hay padres de jugadores de fútbol base"); B) seudónimo o nombre por área (p. ej. quien
firma porteros), que sí deja ver que hay varias personas. Propuesta: A. ¿De acuerdo?

**Q10. ¿Quién revisa la SERP de las 20 búsquedas principales y cuándo?**
Contexto: no se ha podido ver qué muestra Google España para ninguna búsqueda (exige
navegador). Todas las decisiones de este documento quedan provisionales hasta verlo, en especial
"espinilleras pequeñas" (¿mini espinilleras de adulto o espinilleras de niño?), "botas de fútbol
baratas" frente a "por menos de 30 €" (¿listas de medios o tiendas?), "regalos de fútbol para
niños de 8 años" y las de jugador. Basta con buscar en Google en modo incógnito desde España y
anotar los 10 primeros resultados (tipo de web: tienda, medio, blog, foro, vídeo). Puedo preparar
la plantilla con las 20 búsquedas. Alternativa: permitir una API de SERP en el entorno.
¿Quién lo hace?

**Q11. ¿Aceptáis que las fichas básicas del importador no se indexen hasta tener texto propio?**
Contexto: el importador publica fichas automáticamente con los datos del feed ("ficha básica").
Sin texto propio serían iguales a las de cualquier otro afiliado con el mismo feed, y cientos de
páginas así bajan la valoración de toda la web. Propuesta: se publican y se pueden visitar y
enlazar, pero con `noindex` hasta que un agente redacte el veredicto y un humano lo apruebe;
entonces pasan a indexables solas. ¿De acuerdo?

**Q12. ¿Aceptáis los mínimos de indexación de las colecciones?**
Contexto: el UX fija que una colección con menos de 3 productos no se publica. Para SEO
proponemos un segundo umbral: se indexa con 5 o más productos (con 3-4 se publica para quien
navega, pero sin indexar). Hubs y subcategorías estables: con 6 o más productos o un texto que
aporte por sí mismo. ¿De acuerdo, o queréis otros números?

**Q13. ¿Permitimos los rastreadores de asistentes de IA?**
Contexto: robots.txt puede permitir o bloquear a los rastreadores de ChatGPT, Claude,
Perplexity y el uso de Gemini (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot,
Google-Extended). Permitirlos ayuda a que ALPIE aparezca recomendada en esas respuestas (marca y
tráfico); bloquearlos protege el contenido de usarse para entrenar modelos. Propuesta:
permitirlos todos. ¿De acuerdo?

**Q14. ¿Quién da de alta Search Console y Bing Webmaster cuando compréis el dominio?**
Contexto: hace falta añadir un registro DNS en el proveedor del dominio para verificar la
propiedad. Es la única herramienta de medición fiable de posiciones y clics (gratuita). Puedo
dejar escritos los pasos. ¿Quién tendrá acceso al DNS?

**Q15. ¿Quién escribe y aprueba los textos del calendario, y con qué capacidad?**
Contexto: las fechas de la sección 5.3 piden refrescos antes de cada pico (1 de febrero Día del
Padre, 1 de marzo comuniones, 1 de julio vuelta a los entrenamientos — el más importante —,
15 de septiembre Navidad y adviento). Los agentes pueden preparar borradores, pero la regla del
proyecto exige aprobación humana de los textos de marca. ¿Cuántas páginas por semana podéis
revisar? Con eso ajusto el orden de publicación.

---

## Anexo: cómo reproducir los datos

- Volúmenes: los 14 TSV de `docs/data/` unidos por palabra clave (17.772 términos únicos), con
  el rango máximo cuando un término aparece en varios archivos. Script de consulta en el
  scratchpad de la sesión (no forma parte del repositorio).
- Autocompletar: `https://suggestqueries.google.com/complete/search?client=firefox&hl=es&gl=es&q=<consulta>`,
  05-12-2026, consultas: "alpie", "alpie ", "al pie", "cortita y al pie", "cortita y al pie
  tienda", "cortita y al pie camisetas", "cortita y al pie futbol", "alpie futbol", "alpie
  calzado", "bambas de futbol", "botas de futbol niño", "regalos de futbol para niños de",
  "botas de futbol por menos de", "balon de futbol talla", "pelota de futbol", "botas lamine
  yamal", "camisetas futbol baratas", "balon mundial 2026", "espinilleras", "guantes de portero
  niño", "que talla de balon", "talla de guantes de portero", "que talla de espinilleras",
  "botas de futbol que talla", "calendario de adviento futbol", "regalo comunion futbol",
  "regalo dia del padre futbol", "regalos para entrenadores de futbol", "regalos para
  futboleros", "botas de futbol baratas", "mejores botas de futbol", "balon de futbol para
  niños", "zapatillas futbol sala niño", "botas de futbol niña", "espinilleras niño", "camiseta
  españa mundial 2026", "botas mbappe", "botas de futbol sin cordones".
- Google Trends: no se ha vuelto a consultar en este paso (la API devolvió HTTP 429); se usan los
  datos del research (sección 5.2).
- Dominios `cortitayalpie.com`, `alpie.es`, `alpie.com`, `alpiefutbol.com`: no accesibles desde
  este entorno (sin respuesta); su disponibilidad no se ha comprobado.

---

## Validación del usuario (05-12-2026)

- **Q1 Marca y dominio:** la marca pasa a ser **"Cortita y al pie"** (opción C), con dominio cortitayalpie.com. Así marca y dominio coinciden. Riesgo conocido y aceptado: otros usos de la expresión (radio, libro, podcast, fútbol 5, tienda de camisetas); queda pendiente comprobar registros en OEPM/EUIPO. Donde el informe dice "ALPIE" en títulos, datos estructurados o perfiles, léase "Cortita y al pie". Resto de preguntas (Q2-Q15) pendientes.
- **Q2-Q3:** comprobar marcas y perfiles "cortitayalpie": pendiente del equipo (docs/PENDIENTES.md).
- **Q4:** aprobado (filtros + página "Regalos de fútbol baratos").
- **Q5:** lo mejor para SEO: Navidad dentro del hub de regalos con título estacional.
- **Q6:** aprobado, páginas de hombre en P2.
- **Q7:** aprobado. Regla nueva: todo lo aplazado va a docs/PENDIENTES.md.
- **Q8:** aprobado (fotos propias sin menores ni datos personales).
- **Q9:** aprobado ("Equipo Cortita y al pie").
- **Q10:** opción B: revisar Google con Chrome conectando la app de escritorio (pendiente).
- **Q11:** aprobado; además, el panel debe ser multiusuario para gestionarlo entre varios.
- **Q12:** aprobado.
- **Q13:** permitir rastreadores de búsqueda y respuesta de IA; bloquear los de entrenamiento.
- **Q14:** Titín (acceso al DNS).
- **Q15:** las páginas que hagan falta.

**PASO 3 APROBADO.**

---

## 12. Cambios de la versión 2 (06-12-2026): catálogo y contenido en la URL

Decisión del usuario (06-12-2026, no se reabre): catálogo en `/{categoria}/…` y `/producto/{slug}/`;
todo el contenido en `/guias/{slug}/`, sin subcarpetas. La web **no está publicada**: estos cambios
son del plan y no necesitan redirecciones 301. Los informes anteriores (02-ux, 04-usability,
05-qa-early, 08-ui) conservan las URL antiguas como historia; **manda este documento**.

### 12.1 URL antigua → nueva

Sin cambios (catálogo): todos los hubs salvo regalos, sus filtros fijos (`/ninos/`, `/mujer/`,
`/hombre/`, `/sin-cordones/`, superficies, tallas de balón, marcas, `/pequenas/`,
`/personalizadas/`…), las páginas de material, porterías, árbitro y ropa, y las fichas
`/producto/{slug}/`. Las guías conservan su URL salvo las dos de la tabla.

| URL v1 | URL v2 | Sección | Motivo |
| --- | --- | --- | --- |
| `/botas-de-futbol/por-menos-de-30-euros/` | `/guias/botas-de-futbol-por-menos-de-30-euros/` | Contenido | Lista "las X mejores" con selección y motivo por producto |
| `/botas-de-futbol/por-menos-de-50-euros/` | `/guias/botas-de-futbol-por-menos-de-50-euros/` | Contenido | Ídem |
| `/botas-de-futbol/por-menos-de-100-euros/` | `/guias/botas-de-futbol-por-menos-de-100-euros/` | Contenido | Ídem |
| `/botas-de-futbol/mejores/` | `/guias/mejores-botas-de-futbol/` | Contenido | Ranking editorial; el slug lleva la principal "mejores botas de fútbol" |
| `/botas-de-futbol/baratas/` | `/guias/botas-de-futbol-baratas/` | Contenido | U2 = B: guía de tono desenfadado |
| `/zapatillas-futbol-sala/baratas/` | `/guias/zapatillas-futbol-sala-baratas/` | Contenido | U2 = B: guía de tono desenfadado |
| `/balones-de-futbol/baratos/` | `/guias/balones-de-futbol-baratos/` | Contenido | U2 = B: guía de tono desenfadado |
| `/guantes-de-portero/baratos/` | `/guias/guantes-de-portero-baratos/` | Contenido | U2 = B: guía de tono desenfadado |
| `/botas-de-futbol/ofertas/` | Sin cambio | Catálogo | U3: ofertas es sección de catálogo; esta es su combinación con botas, a la que se llega también desde `/ofertas/` (v2.1) |
| `/botas-de-futbol/mas-vendidas/` | `/guias/botas-de-futbol-mas-vendidas/` | Contenido | Guía con consulta, solo con fuente válida (respuesta del usuario, segunda vuelta) |
| `/botas-de-futbol/adidas-predator/` (y `nike-mercurial`, `nike-phantom`, `adidas-f50`, `adidas-copa`, `puma-future`) | `/guias/adidas-predator/` (`/guias/nike-mercurial/`, `/guias/nike-phantom/`, `/guias/adidas-f50/`, `/guias/adidas-copa/`, `/guias/puma-future/`; nueva `/guias/nike-tiempo/`) | Contenido | Un modelo no es categoría: guía con consulta; cada versión es ficha (usuario, segunda vuelta) |
| `/balones-de-futbol/balon-del-mundial/`, `/champions/`, `/liga/` | `/guias/balon-del-mundial/`, `/guias/balon-de-la-champions/`, `/guias/balon-de-la-liga/` | Contenido | Igual que los modelos de botas |
| `/botas-de-futbol/jugadores/` | `/guias/botas-de-jugadores/` | Contenido | U5 = A |
| `/botas-de-futbol/jugadores/lamine-yamal/` (y `mbappe`, `bellingham`, `alexia-putellas`, P2: `messi`…) | `/guias/botas-lamine-yamal/` (`botas-mbappe`, `botas-bellingham`, `botas-alexia-putellas`, `botas-messi`…) | Contenido (U5 = A) | Página sobre un jugador; slug = principal "botas {jugador}" |
| `/camisetas-de-futbol/jugadores/{jugador}/` (P2) | `/guias/camiseta-{jugador}/` | Contenido (U5 = A) | Ídem; principal "camiseta {jugador}" |
| `/botas-de-futbol/porteros/` (P3) | `/guias/botas-de-futbol-para-porteros/` | Contenido | No hay atributo "para portero" con fuente (7.1.1); si al activarla lo hay, vuelve a catálogo |
| `/regalos-de-futbol/` | `/guias/regalos-de-futbol/` | Contenido | U1 = A |
| `/regalos-de-futbol/ninos-5-a-7-anos/` | `/guias/regalos-de-futbol-ninos-5-a-7-anos/` | Contenido | Página de regalos; la edad no caduca |
| `/regalos-de-futbol/ninos-8-a-10-anos/` | `/guias/regalos-de-futbol-ninos-8-a-10-anos/` | Contenido | Ídem |
| `/regalos-de-futbol/ninos-11-y-12-anos/` | `/guias/regalos-de-futbol-ninos-11-y-12-anos/` | Contenido | Ídem |
| `/regalos-de-futbol/adolescentes/` | `/guias/regalos-para-adolescentes-futboleros/` | Contenido | Slug = principal |
| `/regalos-de-futbol/ninas-futboleras/` | `/guias/regalos-para-ninas-futboleras/` | Contenido | Slug = principal |
| `/regalos-de-futbol/entrenador/` | `/guias/regalos-para-entrenadores-de-futbol/` | Contenido | Slug = principal |
| `/regalos-de-futbol/arbitro/` | `/guias/regalos-para-arbitros-de-futbol/` | Contenido | Slug = principal |
| `/regalos-de-futbol/calendario-de-adviento/` | `/guias/calendarios-de-adviento-de-futbol/` | Contenido | U6 = B (padre en la miga: Regalos de fútbol) |
| `/regalos-de-futbol/baratos/` | `/guias/regalos-de-futbol-baratos/` | Contenido | Slug = principal |
| `/regalos-de-futbol/comunion/` (P2) | `/guias/regalos-de-comunion-futboleros/` | Contenido | Slug = H1 "Regalos de comunión para futboleros" |
| `/regalos-de-futbol/dia-del-padre/` (P2) | `/guias/regalos-dia-del-padre-futbolero/` | Contenido | Slug = principal |
| `/regalos-de-futbol/hombre/` (P2) | `/guias/regalos-para-hombres-futboleros/` | Contenido | Slug = principal |
| `/regalos-de-futbol/{atletico-de-madrid, betis, barcelona}/` (P2) | `/guias/regalos-{atletico-de-madrid, betis, barcelona}/` | Contenido | Slug = principal "regalos {club}" |
| `/regalos-de-futbol/mujer/` (P3) | `/guias/regalos-de-futbol-para-mujer/` | Contenido | Slug = principal |
| `/guias/tipos-de-tacos/` | `/guias/tacos-fg-ag-mg-tf/` | Contenido | El slug lleva la búsqueda principal ("tacos fg", "tacos mg") |
| `/guias/camisetas-de-futbol-originales/` | `/guias/camisetas-de-futbol-baratas-y-fiables/` | Contenido | Ídem ("camisetas de fútbol baratas páginas fiables") |
| (nuevas, sin URL en v1) | `/guias/cuidar-guantes-de-portero/`, `/guias/material-para-entrenar-futbol-infantil/` | Contenido | Piezas de 5.2 que no tenían URL |

### 12.2 Qué más cambia

| Tema | v1 | v2 | Dónde |
| --- | --- | --- | --- |
| Profundidad | Hasta 3 segmentos (jugadores) | 2: `/hub/filtro/`, `/guias/slug/`, `/producto/slug/` | 7.1 |
| Slugs reservados bajo hubs | `jugadores`, `mejores`, `mas-vendidas`, `baratas`, `ofertas`… | Solo filtros fijos (marcas, superficies, público…) y `ofertas`; `guias`, `producto`, `ofertas`, `mas-vendidos` y los slugs de marca reservados en la raíz (v2.1) | 7.1 |
| Migas | Iguales a la categoría principal | Catálogo y fichas: categorías. Contenido: cadena de página padre, no la URL | 7.1.2 |
| Canibalización | Entre páginas del mismo tipo | Más C18: qué gana entre catálogo y contenido | 6, 7.1.1 |
| Umbrales | Por tipo | Igual, por tipo (no por carpeta) | 7.3 |
| Idiomas | Slugs traducidos | Además, prefijos `/ca/guies/`, `/gl/guias/`, `/eu/gidak/` y de ficha **[por comprobar gl y eu]** | 7.5 |
| Sitemaps | Páginas, guías, productos | Catálogo, contenido, productos (y por idioma) | 7.8 |
| Datos estructurados | Tabla por tipo | Tabla cerrada por tipo de catálogo y contenido, reglas comunes, campos y fuentes; GTIN por variante | 7.6 |
| Datos nuevos en la base de datos | — | `page_translations.date_published`; nombre corto de miga en la revisión; `pages.about_*`; tabla `people`; `brands.same_as` (09-architecture §6, versión 1.2) | 7.6, 7.1.2 |

### 12.3 Respuestas U1-U6 aplicadas (v2.1, 06-12-2026)

La web sigue sin publicar: no hacen falta redirecciones. URL nuevas o que cambian respecto a 12.1:

| URL anterior (plan) | URL nueva | Sección | Motivo |
| --- | --- | --- | --- |
| (no existía) | `/nike/`, `/adidas/`, `/puma/`, `/new-balance/`, `/joma/` (P2) | Catálogo, sección de marca | U4: "una categoría que sea nike y que filtres por categorías" |
| (no existía) | `/ofertas/` (P2) | Catálogo, sección transversal | U3: "una categoría propia ofertas, donde puedas filtrar por categorías" |
| `/mas-vendidos/` (índice `noindex`) | `/mas-vendidos/` (sección con filtros, solo con fuente válida, sigue `noindex`) | Catálogo, sección transversal | Respuesta de la segunda vuelta |
| (no existía) | `/zapatillas-futbol-sala/ofertas/`, `/guantes-de-portero/ofertas/` (P2), `/camisetas-de-futbol/ofertas/` (P3) | Catálogo, combinación ofertas × categoría | Búsqueda medida de rango 500 (3.1.1) |
| (no existía) | `/zapatillas-futbol-sala/adidas/`, `/zapatillas-futbol-sala/joma/` (P2); `/zapatillas-futbol-sala/puma/`, `/balones-de-futbol/{adidas, nike, puma}/`, `/guantes-de-portero/{adidas, nike, puma}/`, `/espinilleras/{nike, adidas}/` (P3) | Catálogo, combinación marca × categoría | Búsqueda medida (3.1.1); solo con 6 o más productos |
| `/botas-de-futbol/mas-vendidas/` | `/guias/botas-de-futbol-mas-vendidas/` | Contenido | Guía con consulta |
| `/botas-de-futbol/adidas-predator/` y líneas | `/guias/adidas-predator/` y demás | Contenido | Guía con consulta |
| `/balones-de-futbol/balon-del-mundial/`, `/champions/`, `/liga/` | `/guias/balon-del-mundial/`, `/guias/balon-de-la-champions/`, `/guias/balon-de-la-liga/` | Contenido | Guía con consulta |

Secundarias que cambian de página: "ofertas guantes de portero" (500) pasa de la guía de guantes
baratos a `/guantes-de-portero/ofertas/`; "zapatillas futbol sala oferta" y "outlet" (500) pasan de la
guía de zapatillas baratas a `/zapatillas-futbol-sala/ofertas/`.

---

## Preguntas (URLs)

Casos fronterizos entre catálogo y contenido. **Respondidas el 06-12-2026** (tablas al final y 12.3);
se conservan como historia. Regla aplicada (7.1.1): **catálogo** = listado que sale
entero de filtros de atributos de los productos, sin selección editorial; **contenido** = lo que
lleva selección, orden, motivo por producto o texto que no sale de los atributos, y se hace en el
panel con plantillas de bloques. La carpeta no cambia el posicionamiento; lo que cambia es **cómo se
mantiene la página** (sola o a mano) y que salga en el filtro "la URL contiene /guias/".

**U1. ¿Dónde va la página principal de regalos, la que está en el menú?**
Contexto: "regalos de fútbol" (rango 500, Keyword Planner) es la página que el menú enlaza como
"Regalos" y la que en noviembre-enero cambia el título a Navidad y Reyes. Todas las demás páginas de
regalos (por edad, entrenador, árbitro, comunión…) ya van a `/guias/` porque son selección editorial
de ideas, no un tipo de producto. "Regalo" no es una categoría de producto en el modelo de datos.
- **A) [recomendada]** `/guias/regalos-de-futbol/`, como el resto de regalos. Motivo: es selección
  editorial (ideas seguras, ruleta, "Si no sabes cuál elegir"); todo regalos se filtra junto con
  "/guias/" y la URL no cambia si un día se reorganiza. El menú enlaza ahí igual.
- B) `/regalos-de-futbol/` en la raíz, como excepción: la única página de regalos fuera de `/guias/`.
  Más corta y "de sección", pero rompe la regla y el filtro de contenido no la incluye.
- C) Una carpeta propia de regalos (`/regalos-de-futbol/…`) con todas sus páginas. Contradice la
  decisión de "una sola carpeta para todo el contenido"; solo si queréis medir regalos aparte por URL.

**U2. Las páginas de "baratas" (botas, zapatillas de sala, balones, guantes de portero): ¿catálogo o
contenido?**
Contexto: "botas de fútbol baratas" tiene rango 5.000; "zapatillas fútbol sala baratas", "balones de
fútbol baratos" y "guantes de portero baratos", rango 500 (Keyword Planner). En el plan, la de botas
es el "hub de precio" que explica los tramos y enlaza a las listas "por menos de 30 / 50 / 100 €"
(que ya son contenido). "Barata" no es un atributo del producto: haría falta un umbral de precio que
no está decidido, y Amazon sin precio nunca entra en listas de precio (CLAUDE.md).
- A) Catálogo con un umbral fijo (p. ej. `/botas-de-futbol/baratas/` = precio válido por debajo de X
  €): se mantiene sola, pero hay que decidir X para cada tipo y la página solo muestra lo más barato,
  sin criterio de "que aguante".
- **B) [recomendada]** Contenido: `/guias/botas-de-futbol-baratas/` (y `zapatillas-futbol-sala-baratas`,
  `balones-de-futbol-baratos`, `guantes-de-portero-baratos`). Motivo: el title aprobado promete
  criterio ("las mejores por precio", "y que aguantan"), que es selección editorial; queda junto a
  las listas por precio que ya están en `/guias/`, y el filtro de precio del catálogo sigue
  existiendo como parámetro no indexable que enlaza a ella (C18).
- C) Catálogo ordenado por precio de menor a mayor, sin umbral, con texto: se mantiene sola, pero se
  parece mucho al hub ordenado por precio y competiría con él.

**U3. "Ofertas" y "más vendidas" de botas: ¿catálogo o contenido?**
Contexto: `/botas-de-futbol/ofertas/` ("ofertas botas de fútbol", rango 500; P2, con bloque de Black
Friday y rebajas) y `/botas-de-futbol/mas-vendidas/` ("botas de fútbol más vendidas", rango 50) salen
de un dato automático (bajada sobre el precio original del feed; ranking de ventas de una fuente
válida), no de una selección del equipo. Las "más vendidas" no se publican hasta tener fuente
(CLAUDE.md).
- **A) [recomendada]** Catálogo, sin cambio de URL: `/botas-de-futbol/ofertas/` y
  `/botas-de-futbol/mas-vendidas/`. Motivo: el listado sale solo de los datos (como un filtro fijo),
  se actualiza sin que nadie lo toque y su URL es estable todos los años; el texto de temporada (Black
  Friday) es texto de categoría.
- B) Contenido: `/guias/ofertas-botas-de-futbol/` y `/guias/botas-de-futbol-mas-vendidas/`. Coherente
  si queréis medir en "/guias/" todo lo que es "lista", pero son listas automáticas, no editoriales.
- C) Ofertas en catálogo y más vendidas en contenido (si el ranking lo elabora el equipo a partir de
  varias fuentes en vez de copiar uno).

**U4. Páginas de una línea o un balón concreto (adidas Predator, Nike Mercurial…; balón del Mundial,
de la Champions, de LaLiga): ¿catálogo o contenido?**
Contexto: "adidas predator" (rango 50.000, posible agrupación de Keyword Planner) y otras líneas (P2)
reúnen todas las versiones de un modelo (Club, League, Pro, Elite) y explican cuál elegir. "Balón
Mundial 2026" (rango 50.000, inflado por el Mundial ya pasado), "balón Champions" y "balón de la
Liga" (5.000) reúnen las versiones del balón oficial. El usuario incluyó en contenido las "páginas
sobre una marca o un producto"; pero estas búsquedas son de compra del conjunto de versiones, que
puede salir solo de un atributo ("línea" o "competición oficial", con fuente).
- **A) [recomendada]** Catálogo, sin cambio de URL (`/botas-de-futbol/adidas-predator/`,
  `/balones-de-futbol/balon-del-mundial/`…), con el texto de "qué versión elegir" como texto de
  filtro fijo. Motivo: la búsqueda es de compra (gana catálogo, C18); el listado se completa solo
  cuando entra una versión nueva o el balón del Mundial 2030. Lo que es opinión o comparación ("Nike
  Mercurial o Phantom", historia de los balones de los Mundiales) va en `/guias/` y enlaza aquí.
  Requiere los atributos "línea" y "competición oficial" con fuente en el modelo de datos.
- B) Contenido: `/guias/adidas-predator/`, `/guias/balon-del-mundial/`… Más libertad de texto y
  selección, pero hay que añadir a mano cada versión nueva.
- C) Líneas de botas en catálogo y balones de competición en contenido (por su parte de "fan" y de
  evento).

**U5. Páginas de jugador (botas y camisetas de un jugador) y su índice: ¿contenido, como dijo el
usuario, o catálogo?**
Contexto: "botas lamine yamal", "botas mbappe", "botas bellingham" (rango 5.000 cada una), "botas
alexia putellas" (500); "camiseta lamine yamal" (5.000, P2). La página dice qué bota lleva el
jugador **con fuente y fecha**, ofrece la misma línea por presupuesto y la versión de niño. El
usuario puso "páginas sobre un jugador" en contenido; el caso se marcó como dudoso porque también
podría verse como un filtro del catálogo.
- **A) [recomendada]** Contenido: `/guias/botas-lamine-yamal/`, `/guias/camiseta-lamine-yamal/` e
  índice `/guias/botas-de-jugadores/`. Motivo: qué lleva cada jugador cambia y necesita fuente
  fechada; no hay un atributo de producto "jugador" que lo resuelva solo. Es exactamente "una página
  sobre un jugador".
- B) Catálogo: `/botas-de-futbol/lamine-yamal/` como filtro fijo con un atributo "jugador" en el
  producto. Se mantendría solo, pero exige asignar jugadores a productos con fuente y mezcla personas
  con atributos técnicos.
- C) Contenido para las botas y catálogo para las camisetas (la camiseta con nombre y dorsal sí puede
  ser un atributo del producto).

**U6. El calendario de adviento de fútbol: ¿página de regalos (contenido) o tipo de producto
(catálogo)?**
Contexto: "calendario de adviento de fútbol" (rango 500, muy estacional: pico en noviembre). Estaba
dentro de regalos. Es a la vez un tipo de producto (saldría solo de los productos de ese tipo) y una
página estacional que no se borra fuera de temporada. En catálogo, un listado con 0 productos más de
30 días pasa a no indexable (7.3); en contenido, una página estacional sigue indexable todo el año
con la selección del año anterior sin precios.
- A) Catálogo: tipo de producto propio con URL en la raíz (`/calendarios-de-adviento-de-futbol/`).
  Coherente con la regla, pero perdería la indexación cada primavera y tendría que recuperarla en
  otoño.
- **B) [recomendada]** Contenido: `/guias/calendarios-de-adviento-de-futbol/`, con padre "Regalos de
  fútbol" en la miga. Motivo: la regla de estacionales (indexable todo el año, URL estable) es la que
  protege su posicionamiento; el listado se puede seguir alimentando con una consulta del tipo de
  producto.
- C) Las dos: tipo de producto en catálogo (no indexable) y página de contenido indexable. Más trabajo
  sin ventaja clara.

### Respuestas del usuario (06-12-2026, primera vuelta)

| Pregunta | Respuesta literal | Decisión |
| --- | --- | --- |
| U1 | "creo que regalos de futbol seria bueno para seo una carpeta con su nombre no? si no a guias. pero estas no me molestarian que si tuviesen una carpeta propia si fuese necesario." | La palabra en la carpeta no aporta posicionamiento apreciable (el slug `/guias/regalos-de-futbol/` ya la lleva) → A: `/guias/regalos-de-futbol/`. |
| U2 | "b" + (en U3) "tiene muchas busquedas pero es tan anti comercial que no lo meteria como catalogo sino como una guia desenfadada. que se note que se ha puesto ese termino a proposito en vez de algo mas comercial como economicas" | B: `/guias/botas-de-futbol-baratas/` y demás "baratas" como guías de tono desenfadado, que dejan ver que se usa "baratas" a propósito (es lo que busca la gente) en vez de "económicas". |
| U3 | "creo que seria una categoria propia ofertas, donde puedas filtrar por categorias, etc." | Ofertas = sección propia del catálogo, `/ofertas/`, con filtro por categorías y demás filtros. "Más vendidas": sin respuesta, se vuelve a preguntar. |
| U4 | "lo mismo una categoria que sea nike y que filtres por categorias etc... eso si cada tipo de categoria tiene unos subfiltros distintos. si seleccionas balones que sea tamaño color deporte, y si seleccionas otra cosa que muestre los filtros de su caracteristicas" | Marcas = sección propia del catálogo (`/nike/`…) con filtro por categorías; al elegir una categoría aparecen sus filtros propios (balones: talla, color, deporte; cada tipo, los de sus atributos). Pendiente: dónde vive "botas de fútbol nike" y las líneas/balones de competición. |
| U5, U6 | Sin respuesta | Se vuelven a preguntar. |

### Respuestas del usuario (06-12-2026, segunda vuelta)

| Pregunta | Respuesta literal | Decisión |
| --- | --- | --- |
| Dónde vive "botas de fútbol nike" | "podrian llegar por las dos sitios con canonicos? o es mejor que no?" | Se llega desde los dos sitios, pero con **una sola URL**: `/botas-de-futbol/nike/`. El filtro "Botas" en `/nike/` (y en `/ofertas/`) enlaza a esa URL; cualquier variante con parámetros lleva canonical a ella. Motivo: el canonical es una sugerencia que Google puede ignorar; dos URL con el mismo listado reparten enlaces y rastreo. |
| Modelos (Predator) y balones oficiales | "las adidas predator son unas zapatillas no dan para una categoria. seria una ficha no?" | No es categoría. Cada versión (Club, League, Pro, Elite…) es una ficha; la búsqueda "adidas predator" la cubre una **guía con consulta** (`/guias/adidas-predator/`: qué versión elegir + listado automático de todas las versiones), que enlaza a las fichas. Igual para balones oficiales. "Modelo" queda como filtro no indexable del catálogo. |
| Más vendidas | "podemos crear una página de lo mas vendido y otra de ofertas con filtros, pero si la url ha de ser /botas-de-futbol-mas-vendidas/ se hace una guia con una query" | Secciones de catálogo `/ofertas/` y `/mas-vendidos/` con filtros (más vendidos solo con fuente válida). Búsquedas concretas ("botas de fútbol más vendidas", "ofertas botas de fútbol"): guía con consulta en `/guias/…`, si no la cubre ya la combinación del catálogo (ver revisión de canibalización). |
| U5 | "a" | Guías de jugador en `/guias/botas-{jugador}/`, índice `/guias/botas-de-jugadores/`. |
| U6 | "b" | `/guias/calendarios-de-adviento-de-futbol/`, padre Regalos. |

Encargo del usuario: "revisar seo y canibalizacion en estos casos donde hay catalogo paginas y guias sobre lo mismo".

---

## 13. Revisión de canibalización (06-12-2026)

Encargo del usuario: "revisar seo y canibalizacion en estos casos donde hay catalogo paginas y guias
sobre lo mismo". Revisión de cada grupo donde conviven catálogo, ficha y guía sobre el mismo tema, con
las URL ya decididas (U1-U6 y segunda vuelta). Volúmenes: solo los de `docs/data/` o ya citados en
este documento (rango de Keyword Planner y archivo, sección 0). **SERP sin revisar en todos los
casos** (Q10): las decisiones son provisionales hasta mirarla.

Reglas que se aplican en todos los grupos:
1. **Una búsqueda principal por URL** (registro `seo_keywords`, que bloquea duplicados). Ninguna
   principal de esta tabla se repite.
2. **Filtros y parámetros nunca se indexan** (`noindex, follow`), salvo el equivalente exacto de una
   URL fija, que lleva `canonical` a ella (7.2).
3. **La que pierde enlaza a la que gana** con la principal de esta como texto del enlace (C18).
4. **Una combinación, una URL**: se llega desde varios sitios (hub, sección de marca, ofertas) pero
   siempre a la misma dirección.

| Grupo | URL | Tipo | Búsqueda principal (rango, archivo) | ¿Indexable? | Canonical | Enlaza a | Riesgo que queda |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Marca** | `/nike/` | Catálogo, sección de marca | nike fútbol, 5.000 (FE-N1) **[PROVISIONAL]** | Sí (reglas de catálogo) | A sí misma | `/botas-de-futbol/nike/` y demás combinaciones Nike con URL fija; guías de modelo Nike | Medio: la búsqueda puede ser navegacional (web de Nike) y la página posicionar poco. Se acepta: su valor es de navegación. El title no empieza por "botas" (C19) |
| Marca | `/botas-de-futbol/nike/` | Catálogo, marca × categoría (una sola URL) | botas de fútbol nike, 50.000 (G); sec. nike botas de futbol 50.000 (G), botas nike 5.000 (FE-AG) | Sí | A sí misma. `/nike/?categoria=botas` y `/botas-de-futbol/?marca=nike` → canonical aquí | `/nike/`, `/botas-de-futbol/`, guías de modelo Nike, fichas | Bajo: "botas nike" podría mostrar `/nike/`; se vigila en Search Console. Si alternan, se quita "botas" de todo el texto destacado de `/nike/` |
| Marca | `/botas-de-futbol/nike/?superficie=ag` (y otros refinamientos) | Filtro | Ninguna | No | Ninguno (regla general de filtros) | Enlace a `/botas-de-futbol/cesped-artificial/` | Ninguno |
| Marca | `/guias/nike-mercurial/`, `/guias/nike-phantom/`, `/guias/nike-tiempo/` | Contenido, guía de modelo con consulta | botas nike mercurial 5.000 (FE-N1, G); botas nike phantom 5.000 (FE-N1, G); nike tiempo 5.000 (FE-N1) | Sí | A sí misma | Fichas de cada versión, `/botas-de-futbol/nike/` | Bajo: no usan "botas de fútbol Nike" sola en title ni H1 |
| Marca | `/guias/nike-mercurial-o-phantom/` (ejemplo de 7.6) | Contenido, guía de comparación | Sin dato medido | Solo si se mide una búsqueda propia | A sí misma | Las dos guías de modelo | No se crea sin principal medida (regla del agente, 09b P2): evita una tercera URL sobre Mercurial |
| Marca | Fichas `/producto/nike-mercurial-…/` | Ficha | Nombre exacto con versión, suela y público | Según 7.3 | A sí misma | Su guía de modelo ("Todas las versiones de Nike Mercurial") | Bajo (C16) |
| **Ofertas** | `/ofertas/` | Catálogo, sección transversal | outlet fútbol: "outlet futbol" 500, "outlet de fútbol" 500 (FE-ESP) **[PROVISIONAL]** | Sí, con texto; sin ofertas, sigue indexable 90 días (7.3) | A sí misma | `/botas-de-futbol/ofertas/`, `/zapatillas-futbol-sala/ofertas/`, `/guantes-de-portero/ofertas/`; guías de "baratas" | Medio: "outlet futbol" puede ser navegacional hacia outlets de tiendas ("futbol emotion outlet" 500 está descartada). Todo depende de qué cuenta como oferta (T1) |
| Ofertas | `/botas-de-futbol/ofertas/` | Catálogo, ofertas × categoría (una sola URL) | ofertas botas de fútbol 500 (G, PRE); sec. outlet botas de futbol 500, botas de futbol rebajas 500, botas de futbol black friday 500 (G), botas de futbol alta gama baratas 500 (PRE) | Sí (7.3, fila de ofertas) | A sí misma. `/ofertas/?categoria=botas` → canonical aquí | `/ofertas/`, `/botas-de-futbol/`, `/guias/botas-de-futbol-baratas/`, listas "por menos de X €" | Bajo con C20: "alta gama baratas" lleva "baratas" pero busca rebaja de gama alta, por eso se queda aquí; la guía de baratas no la usa. No se crea ninguna guía "ofertas botas de fútbol" (el registro lo bloquea) |
| Ofertas | `/zapatillas-futbol-sala/ofertas/`, `/guantes-de-portero/ofertas/` | Catálogo, ofertas × categoría | zapatillas fútbol sala oferta 500 (G, PRE; sec. "zapatillas fútbol sala outlet" 500); ofertas guantes de portero 500 (G, FE-N1) | Sí | A sí misma; equivalente en `/ofertas/` → canonical aquí | Su hub, `/ofertas/`, su guía de "baratas" | Bajo: las secundarias "oferta/outlet" salen de las guías de baratas (12.3) |
| Ofertas | `/ofertas/?categoria=balones` (sin URL fija) | Filtro | Ninguna | No | Ninguno | Botón, no enlace (7.7) | Ninguno |
| **Más vendidos** | `/mas-vendidos/` | Catálogo, sección transversal | Ninguna | No (`noindex, follow`); solo se publica con fuente válida | A sí misma | `/guias/botas-de-futbol-mas-vendidas/` (filtro "Botas") | Ninguno: al no indexarse, no compite con la guía |
| Más vendidos | `/guias/botas-de-futbol-mas-vendidas/` | Contenido, guía con consulta | botas de fútbol más vendidas 50 (PRE) | Sí, con fuente, fecha y 5 o más productos | A sí misma | `/botas-de-futbol/`, `/guias/mejores-botas-de-futbol/` | Bajo-medio: si la fuente y "nuestra selección" coinciden mucho, se parece a "mejores". La guía dice "más vendidas en {fuente}" y no usa "mejores"; "mejores" no usa "más vendidas" |
| Más vendidos | `/guias/mejores-botas-de-futbol/` | Contenido, ranking | mejores botas de fútbol 500 (G, PRE) | Sí | A sí misma | `/botas-de-futbol/`, listas por precio | C4 |
| Más vendidos | `/botas-de-futbol/?orden=mas-vendidos` | Orden | Ninguna | No | Ninguno | - | Ninguno |
| **Baratas** | `/guias/botas-de-futbol-baratas/` | Contenido, guía desenfadada con lista | botas de fútbol baratas 5.000 (G, PRE) | Sí (5 o más productos) | A sí misma | Listas ≤30 / ≤50 / ≤100 €, `/botas-de-futbol/ofertas/`, `/botas-de-futbol/ninos/` | Medio (C1): puede alternar con la de ≤30 €. Si Search Console lo muestra, se fusiona ≤30 en esta (301). Con "ofertas", C20 |
| Baratas | `/guias/botas-de-futbol-por-menos-de-30-euros/`, `-50-`, `-100-` | Contenido, listas por precio | botas de fútbol por menos de 30 euros 50 (PRE, FE-N2); … 50 euros 50 (G, PRE); … 100 euros 50 (FE-N2), sec. gama media 500 (G) | Sí (5 o más) | A sí misma | Guía de baratas, ofertas, hub | C1: no usan "baratas" en title ni H1; un producto se destaca solo en el tramo más bajo |
| Baratas | `/botas-de-futbol/?precio_max=30` | Filtro de precio | Ninguna | No | Ninguno | Enlace "Ver la selección: botas por menos de 30 €" (7.2) | Ninguno |
| Baratas | `/guias/zapatillas-futbol-sala-baratas/`, `/guias/guantes-de-portero-baratos/`, `/guias/balones-de-futbol-baratos/` | Contenido, guías desenfadadas | zapatillas fútbol sala baratas 500 (G); guantes de portero baratos 500 (G, PRE); balones de fútbol baratos 500 (G, PRE) | Sí (5 o más) | A sí misma | Su hub y su página de ofertas (si existe) | Bajo: "oferta/outlet" ya no son secundarias suyas |
| **Modelo** | `/guias/adidas-predator/` | Contenido, guía de modelo con consulta | botas adidas predator 5.000 (FE-N1, G); sec. adidas predator 50.000 (FE-N1, posible agrupación), botas predator 5.000, botas de futbol predator 5.000 (G) | Sí | A sí misma | Fichas de cada versión, `/botas-de-futbol/adidas/` | Medio: "adidas predator" también es una línea de **guantes** ("guantes adidas predator" 5.000, G). La guía dice que trata de botas y enlaza a los guantes adidas (`/guantes-de-portero/adidas/` cuando exista, P3) |
| Modelo | Fichas `/producto/adidas-predator-{version}-{suela}-{publico}/` | Ficha | Nombre exacto ("adidas predator club fg/mg niño") | Según 7.3 | A sí misma | Guía de modelo; "Otras versiones" | Bajo-medio: "adidas predator pro" (5.000, FE-N1) o "adidas predator ag" (5.000, FE-N1) nombran una versión con varias fichas; las cubre la guía (apartado por versión) y no una ficha concreta |
| Modelo | `?modelo=predator` en `/botas-de-futbol/`, `/botas-de-futbol/adidas/`, `/adidas/`, `/ofertas/` | Filtro | Ninguna | No | Ninguno | Enlace a `/guias/adidas-predator/` junto al filtro | Ninguno |
| Modelo | `/botas-de-futbol/adidas/` | Catálogo, marca × categoría | botas de fútbol adidas 5.000 (G) | Sí | A sí misma | Guías de modelo adidas | Bajo: no pone "Predator" en title ni H1 (los modelos, en el texto) |
| **Jugador** | `/guias/botas-mbappe/` (igual para cada jugador) | Contenido, jugador | botas mbappe 5.000 (G); sec. botas nike mbappe 500 (G) | Sí, con fuente fechada de qué bota lleva y 3 o más productos | A sí misma | Guía del modelo que diga la fuente, fichas adulto y niño, `/guias/camiseta-mbappe/` | Bajo: la guía de modelo no lleva el nombre del jugador en title ni H1. Si el jugador cambia de bota, se actualiza la fuente y el enlace; la URL no cambia |
| Jugador | Ficha de una edición del jugador (si existe con su nombre en el producto) | Ficha | Su nombre exacto de producto | Según 7.3 | A sí misma | Página del jugador | Medio: el nombre del producto puede llevar el del jugador y aparecer en "botas {jugador}". Se acepta (la ficha también lleva a tienda); la página del jugador la destaca arriba |
| Jugador | `/guias/botas-de-jugadores/` | Contenido, índice | Sin dato propio | Sí | A sí misma | Todas las páginas de jugador | Ninguno |
| **Regalos** | `/guias/regalos-de-futbol/` | Contenido, página principal de regalos | regalos de fútbol 500 (G, REG); en temporada, Navidad y Reyes en el title | Sí | A sí misma | Regalos por edad y receptor, baratos, calendario de adviento, filtros regalables | C7: no hay página aparte de Navidad |
| Regalos | `/guias/regalos-de-futbol-ninos-5-a-7-anos/` (y 8-10, 11-12, adolescentes, niñas) | Contenido, regalos | Por edad (sin dato de Keyword Planner: retira las edades; AC sí) | Sí (5 o más) | A sí misma | Fichas, filtros regalables | Bajo: tramos de edad distintos |
| Regalos | `?precio=hasta-20` dentro de cada página de regalos | Filtro | Ninguna | No | Ninguno | Enlace a `/guias/regalos-de-futbol-baratos/` | Ninguno (C8) |
| Regalos | `/guias/regalos-de-futbol-baratos/` | Contenido, regalos | regalos de fútbol baratos 50 (G, REG) | Sí | A sí misma | Páginas por edad | Bajo |
| Regalos | `/espinilleras/personalizadas/`, `/balones-de-futbol/personalizados/` | Catálogo | espinilleras personalizadas 5.000 (FE-ESP); balón de fútbol personalizado 500 (G) | Sí | A sí misma | Páginas de regalo de su edad | Bajo: las de regalo no usan "personalizadas" como principal |
| Regalos | `/guias/calendarios-de-adviento-de-futbol/` | Contenido, landing estacional (U6 = B) | calendario de adviento de fútbol 500 (REG) | Sí, todo el año | A sí misma | Regalos de fútbol; fichas | Bajo: el tipo de producto "calendario de adviento" **no** tiene URL de catálogo (solo filtro `noindex` en `/ofertas/` o secciones de marca); el registro impide crear un hub con esa principal |
| Regalos | `/guias/regalos-para-entrenadores-de-futbol/` | Contenido, regalos | regalos para entrenadores de fútbol 500 (G, REG) | Sí | A sí misma | `/material-de-entrenamiento/`, pizarras | C9: "material de entrenamiento" (500, ENT) no usa "regalo" |
| Regalos | `/para-regalar/` | Entrada de portada | Ninguna | No | A sí misma | Página principal de regalos | Ninguno (C17) |
| **Balones oficiales** | `/guias/balon-del-mundial/` | Contenido, guía con consulta | balón Mundial 2026: "balon mundial 2026" 50.000 (JUG); sec. balon del mundial 5.000 (G, FE-BAL), balon del mundial 2026 5.000 (JUG, G), pelota del mundial 5.000 (G), balon mundial 5.000 (PRE), balon oficial del mundial 500 (G, FE-BAL) | Sí | A sí misma | Fichas de cada versión, `/balones-de-futbol/talla-5/`, `/guias/balones-de-los-mundiales/` | Medio: el año de la principal caduca; slug sin año y title actualizado en cada Mundial (R5). Con la guía histórica, C12 |
| Balones oficiales | `/guias/balones-de-los-mundiales/` | Contenido, guía | balones de todos los mundiales 500 (G, FE-BAL) | Sí | A sí misma | `/guias/balon-del-mundial/` | C12: los años pasados ("balon mundial 2010" 5.000) van aquí; el actual, a la otra |
| Balones oficiales | `/guias/balon-de-la-champions/`, `/guias/balon-de-la-liga/` | Contenido, guías con consulta | balón de la Champions 5.000 (G, FE-BAL; sec. balon champions league 500, balon adidas champions 500, G); balón de la Liga 5.000 (G, FE-BAL) | Sí | A sí misma | Fichas de versiones, `/balones-de-futbol/` | Bajo |
| Balones oficiales | Fichas de cada versión (Pro, League, Club, mini…) | Ficha | Nombre exacto de la versión | Según 7.3 | A sí misma | Su guía | Bajo (C16) |
| Balones oficiales | `/balones-de-futbol/?modelo=…` | Filtro | Ninguna | No | Ninguno | Enlace a la guía del balón | Ninguno |
| Balones oficiales | `/balones-de-futbol/adidas/` (P3) | Catálogo, marca × categoría | balon adidas 500 (G, FE-BAL) | Sí con 6 o más productos | A sí misma | Guías de balones oficiales adidas | Bajo: no usa "Mundial" ni "Champions" en title ni H1 |

**Riesgos que quedan** (ninguno bloquea; todos se vigilan en Search Console, sección 8):
1. **Navegacionales sin SERP revisada**: "nike fútbol", "adidas fútbol" y "outlet fútbol". Si Google
   las da a la web de la marca o a tiendas, las secciones `/nike/` y `/ofertas/` quedan como navegación.
2. **"adidas predator" ambigua** (botas y guantes): la guía de botas puede recibir búsquedas de guantes.
3. **Ofertas sin definición**: sin precio anterior con fuente, `/ofertas/` y sus combinaciones no
   tienen listado (pregunta T1).
4. **Más vendidas y mejores** pueden parecerse si la fuente coincide con nuestra selección.
5. **Ediciones con nombre de jugador** pueden competir con la página del jugador; se acepta.

---

## Preguntas (URLs, tercera vuelta)

**T1. ¿Qué cuenta como "oferta" en `/ofertas/` y en `/botas-de-futbol/ofertas/`?**
Contexto: las secciones de ofertas que habéis pedido necesitan una regla automática para decidir qué
producto está "de oferta". Las búsquedas existen ("ofertas botas de fútbol", "outlet", "rebajas" y
"black friday", rango 500 cada una en Keyword Planner), pero mostrar un precio "antes" que no sea
verdad es un riesgo legal y de confianza (la norma europea de anuncios de rebajas toma como referencia
el precio más bajo de los 30 días anteriores; para nosotros como afiliados está **por comprobar** con
la revisión legal). Hoy no sabemos si los feeds traen el precio anterior (pendiente "Qué traen los
feeds"). Amazon sin API nunca entra (no hay precio).
- A) Oferta = la tienda da en el feed un precio anterior y el actual es más bajo. Es lo más sencillo,
  pero repetimos el "antes" de la tienda sin comprobarlo.
- **B) [recomendada]** Oferta = lo de A **y** nuestro propio historial confirma que ese producto estuvo
  a un precio más alto en esa tienda durante los 30 días anteriores, con un descuento mínimo (proponemos
  10 %, a confirmar). Motivo: solo mostramos bajadas que hemos visto nosotros, como pide "marca y
  confianza antes que volumen". Exige guardar el historial de precios desde el primer día (si no, las
  ofertas tardan 30 días en aparecer).
- C) Oferta = solo nuestro historial (bajada sobre el precio más bajo que hemos visto en 30 días), sin
  usar el precio anterior del feed. Lo más fiable, pero aparecen muy pocas ofertas.

### Respuesta del usuario a T1 (06-12-2026)

"t1 b" → Oferta = precio anterior que da la tienda en el feed **y** nuestro historial confirma un
precio más alto en esa tienda durante los 30 días anteriores, con descuento mínimo del 10 % (cifra
propuesta, ajustable). Obliga a guardar el historial de precios desde la primera importación.

Ajuste del usuario (07-12-2026): "no quiero que nadie se sienta engañado pero los productos vienen de
otras plataformas así que deberia prevalecer el como llegue a nuestra web" → elegida la variante "b":
oferta = precio anterior de la tienda más alto y descuento sobre él de al menos 10 %, mostrado siempre
"según Tienda X"; nuestro historial solo descarta la oferta si en los 30 días anteriores a la bajada la
tienda ya tuvo ese precio o uno más bajo. Sin historial, se confía en la tienda. Revisión legal pendiente.

---

## 14. Portada: palabra clave propia (12-12-2026)

Autor: seo-agent, modo **[strategy]**. Estado: **propuesta, pendiente de validar por el usuario**
(preguntas P1-P4 al final de esta sección). No cambia todavía el código: con la validación, dev-agent
aplica los textos de 14.4 a 14.8.

Origen: petición del usuario (08-12-2026): "cada url apunta a una kw, que la home no compita con otras
páginas. La kw tiene que salir en los títulos h1, h2, h3, alts, pero también en los textos, faqs,
schemas, meta titles, etc. Revisa la home y ponle la kw apropiada que no sea de otras páginas ni
categorías." Regla en `CLAUDE.md` (SEO) y en `.claude/agents/seo-agent.md` (REGLAS).

### 14.1 Punto de partida

- Hasta hoy la portada apuntaba a la **marca** ("alpie", "cortita y al pie"), sin dato de volumen, con
  "material de fútbol" (no medido) como secundaria. Su H1 actual, "Botas, balones y regalos de fútbol,
  elegidos con criterio", mezcla las principales de tres hubs (`/botas-de-futbol/`, `/balones-de-futbol/`
  y `/guias/regalos-de-futbol/`) sin apuntar a ninguna propia: es justo lo que la regla prohíbe.
- La marca **también** era la principal de `/quienes-somos/` (sección 3.11): dos URL con la misma
  principal. Con la propuesta, la marca queda en `/quienes-somos/` y en el nombre del sitio (WebSite,
  `og:site_name`, final de cada title), y la portada tiene una búsqueda propia.
- Código actual (12-12-2026, datos de ejemplo en `packages/db/src/queries/example-catalog-source.ts`):
  title `{marca}: material de fútbol con criterio` (plantilla en `apps/web/src/app/[locale]/page.tsx`),
  description "Botas, balones, guantes y regalos de fútbol elegidos con criterio…", H1 antetítulo como
  arriba, título comercial "Fútbol sin rodeos.", H2 "Regalos de Navidad y Reyes", "Por tipo de producto",
  "Ideas por edad y para quién", "Nuestra selección", "Por presupuesto" y "Cómo elegimos"; sin H3 propios
  (solo los nombres de producto de "Nuestra selección"); sin preguntas frecuentes; fotos decorativas con
  `alt=""` (`apps/web/src/components/atoms/Photo.tsx`); JSON-LD `Organization` + `WebSite` + `WebPage`
  (`apps/web/src/lib/seo/json-ld/home.ts`) sin `description`.

### 14.2 Candidatas (Keyword Planner, España, nov-2025 a oct-2026; AC = autocompletar, consultado hoy)

Condición previa: que no sea principal ni secundaria de ninguna otra URL del mapa (sección 3),
comprobado con un cruce automático de todas las tablas.

| Candidata | Rango (archivo) | Quién busca | Intención | ¿Ambigua? | SERP | Encaje con la portada | Decisión |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **A. tiendas de fútbol online** | "tienda de futbol online" 50 (FE-N1 `-121248`, puja 0,13-0,51 €). AC: "tiendas de futbol online", "… online españa". Grupo "tienda de futbol" / "tienda de fútbol" / "tiendas de futbol" 5.000 (FE-ESP, FE-N1, misma puja 0,13-0,46 €: Keyword Planner los agrupa) | Quien va a comprar material y busca dónde: familias, jugadores amateur | Comercial (comparar dónde comprar) | No; el grupo sin "online" sí arrastra intención **local** (AC: "cerca de mi", "madrid", "las terrazas", "tenerife"…; Keyword Planner: "tienda de futbol madrid" 500 y una decena de ciudades a 50) | **Sin revisar** (Google España exige JavaScript, pregunta Q10). Previsible: tiendas grandes y, sin "online", mapa local | Alto: la portada compara precios de varias tiendas online y la conversión medida es el clic que acaba en una tienda (métrica principal de CLAUDE.md) | **Recomendada** [PROVISIONAL hasta ver la SERP] |
| B. material de fútbol | **Sin dato**: Keyword Planner no devuelve "material de futbol". "materiales de fútbol" 500 (ENT) existe, pero ya es **secundaria de `/material-de-entrenamiento/`**. AC: "material de futbol entrenamiento", "… para niños", "… americano", "… en ingles", "… decathlon", "… barato" | Mezcla: entrenadores y clubes (equipar), familias, estudiantes de inglés, fútbol americano | Comercial genérica, en parte informativa | **Sí**: la primera sugerencia es "entrenamiento" (choca con `/material-de-entrenamiento/`) y aparecen otro deporte y traducciones | Sin revisar | Medio: describe bien lo que hay, pero no lo que la portada hace (comparar y aconsejar) | Secundaria **solo si** se quita "materiales de fútbol" de `/material-de-entrenamiento/` (pregunta P3); nunca principal |
| C. accesorios de fútbol | 500 (FE-ESP, FE-BAL); "accesorios futbol" 500 (FE-ESP) | Jugadores y regalo; parte busca complementos (bolsas, cintas, medias) | Comercial | **Sí**: "accesorios" se entiende como complementos, no como botas o balones | Sin revisar | Bajo: la portada no es de accesorios; se solaparía con `/ropa-de-futbol/` (medias, calcetines, bolsas para botas) | Descartada como principal de portada; se puede valorar como secundaria de `/ropa-de-futbol/` (P4 de PENDIENTES abajo) |

También miradas y descartadas para la portada (para que nadie las vuelva a proponer):

| Palabra clave | Rango (archivo) | Motivo |
| --- | --- | --- |
| tienda de camisetas de futbol / tienda camisetas futbol | 5.000 / 500 (ROPA) | Es de camisetas: si se usa, como secundaria de `/camisetas-de-futbol/`, nunca en la portada |
| tiendas de botas de futbol / tienda de botas de futbol | 500 / 500 (FE-N1, FE-N2) | Es de botas: secundaria de `/botas-de-futbol/` (pendiente, abajo), nunca en la portada |
| comparador de botas de futbol | 50 (PRE) | Solo botas; encaja en `/botas-de-futbol/` o en `/encuentra-tu-bota/` |
| comparador de precios futbol | Sin dato; AC sin sugerencias | Nadie lo busca así |
| tienda de futbol {ciudad} / cerca de mi | 500-50 (FE-ESP, FE-AG) | Local; el proyecto no hace SEO local (sección 4.3) |
| articulos de futbol / productos futbol | 50 (FE-ESP) | Volumen mínimo y vago; "tienda de deportes" no se midió |
| marca ("cortita y al pie", "alpie") | Sin dato | Se queda en `/quienes-somos/` y en el nombre del sitio; la portada sigue saliendo por marca gracias al nombre del sitio y al title (marca al final) |

**Recomendada: A, "tiendas de fútbol online"**, con "tiendas de fútbol" / "tienda de fútbol" (grupo
5.000) como secundarias. Por qué: es la única búsqueda medida que describe lo que hace la portada
(comparar dónde comprar) y que no pertenece a ninguna categoría; quien la busca está a un paso de
comprar, y nuestro objetivo es justo mandarle a la tienda. "Online" filtra la intención local, que no
podemos atender. Riesgos: (1) el volumen medido de la forma exacta es pequeño (rango 50) y el grande
(5.000) es en parte local; (2) la primera página la ocuparán tiendas grandes; (3) quien busca una
tienda debe entender enseguida que somos un comparador (por eso la primera pregunta frecuente lo dice).
Se revisa con Search Console a los 3 meses: si las impresiones vienen sobre todo de búsquedas locales,
se replantea.

### 14.3 Dónde va la palabra clave (resumen)

| Señal | ¿Lleva "tiendas de fútbol online"? | Texto |
| --- | --- | --- |
| Meta title | Sí, al principio | 14.4 |
| Meta description | Sí | 14.4 |
| H1 (antetítulo SEO) | Sí, al principio | 14.5 |
| Intro del héroe | Sí | 14.5 |
| H2 | Sí en 2 de 7 ("Cómo comparamos…" y la de preguntas frecuentes); en el resto no, porque son rótulos de navegación cortos ("menos ruido", 06-12-2026) y forzarla sería relleno | 14.5 |
| H3 | Sí en 1 pregunta frecuente (las preguntas son H3) | 14.6 |
| Textos visibles | Sí: intro, bloque "Cómo comparamos", respuestas | 14.5-14.6 |
| Alts | **No en las fotos de fondo** (decorativas por accesibilidad; ninguna muestra una tienda); pregunta P2 | 14.7 |
| JSON-LD | Sí: `WebPage.name` y `description`, `WebSite.description`, `Organization.description`, `FAQPage` | 14.8 |
| `og:title` / `og:description` | Igual que title y description | 14.4 |

### 14.4 Metadatos

- **Meta title** (60 caracteres con " | Cortita y al pie"; con otro nombre de marca se recorta el
  complemento, nunca la principal): `Tiendas de fútbol online: compara precios | Cortita y al pie`
  Cambia la plantilla de la portada a la del resto de páginas: principal delante y marca al final
  (hoy `apps/web/src/app/[locale]/page.tsx` pone `{marca}: {complemento}`).
- **Meta description** (150): `Comparamos botas, balones, guantes y regalos en varias tiendas de fútbol online, con la fecha de cada precio. Consejo breve para familias y jugadores.`
- `og:title` y `og:description`: iguales. `og:site_name`: el nombre de la marca (no el title).
- Indexación: `index, follow` al publicar (los datos de ejemplo llevan `noindex`, correcto mientras sea
  vista previa).

### 14.5 Héroe y secciones (orden actual de la portada)

| Bloque | Elemento | Ahora | Propuesta |
| --- | --- | --- | --- |
| Héroe | H1 (antetítulo SEO, 300, mayúsculas por CSS) | Botas, balones y regalos de fútbol, elegidos con criterio | **Tiendas de fútbol online, comparadas con criterio** |
| Héroe | Título comercial (`p`, no encabezado) | Fútbol sin rodeos. | Sin cambio |
| Héroe | Intro | Te decimos qué mirar y comparamos precios de varias tiendas, con la fecha en que los comprobamos. | **Te decimos qué mirar y comparamos el precio en varias tiendas de fútbol online, con la fecha en que lo comprobamos.** |
| Accesos | Descripción de "Para mí" | Compara precios del modelo que buscas | Sin cambio (ya dice "compara"; repetir la principal en las tres filas sería relleno) |
| Temporada | H2 | Regalos de Navidad y Reyes | Sin cambio. **No añadir "de fútbol"**: "Regalos de fútbol para Navidad y Reyes" es el H1 de temporada de `/guias/regalos-de-futbol/` (C7) |
| Por tipo de producto | H2 | Por tipo de producto | Sin cambio (rótulo de navegación; los enlaces llevan la principal de cada hub, que es lo que les toca) |
| Ideas por edad | H2 | Ideas por edad y para quién | Sin cambio |
| Nuestra selección | H2 | Nuestra selección | Sin cambio; H3 = nombre de cada producto (no se toca) |
| Por presupuesto | H2 | Por presupuesto | Sin cambio |
| Cómo elegimos (sobre foto) | H2 | Cómo elegimos | **Cómo comparamos las tiendas de fútbol online** |
| Cómo elegimos | Texto | Recomendamos lo que encaja con cada jugador, no lo que más comisión deja. (marcado como ejemplo) | **Recomendamos lo que encaja con cada jugador, no lo que más comisión deja. Y te enseñamos su precio en varias tiendas de fútbol online, con la fecha en que lo comprobamos.** (sigue siendo texto en nombre de la marca: aprobación humana) |
| Cómo elegimos | Enlace | Cómo elegimos y cómo nos financiamos | Sin cambio (es el texto de su página) |
| **Nuevo** (P1): preguntas frecuentes, después de "Cómo elegimos", sobre blanco | H2 | - | **Preguntas frecuentes sobre las tiendas de fútbol online** |

### 14.6 Preguntas frecuentes (nuevas; P1)

Preguntas como H3, respuestas cortas. Ninguna trata de un tipo de producto, para no competir con los
hubs ni con las guías. Nada que no esté decidido en CLAUDE.md.

1. **¿Vendéis vosotros?**
   No. Somos un comparador: te contamos qué mirar y te llevamos a la tienda que lo vende. La compra, el
   envío y las devoluciones son con esa tienda.
2. **¿Qué tiendas de fútbol online comparáis?**
   Las tiendas online con las que trabajamos. En cada producto ves cuáles lo tienen, con su precio y la
   fecha en que lo comprobamos.
3. **¿El precio es el mismo que en la tienda?**
   Lo tomamos de la tienda y te decimos cuándo lo comprobamos. Si hace más de un día, avisamos de que
   puede haber cambiado. El que vale es el que veas en la tienda al pagar.
4. **¿Cómo os financiáis?**
   Si compras desde nuestros enlaces, la tienda nos paga una comisión. Recomendamos lo que encaja con
   cada jugador, no lo que más comisión deja. Lo contamos en "Cómo elegimos y cómo nos financiamos".

Las cuatro van dirigidas a adultos (nada invita a menores a comprar) y no revelan nada del equipo.

### 14.7 Imágenes y `alt`

- Las tres fotos de la portada (héroe `unsplash-101`, temporada `unsplash-120`, "Cómo elegimos"
  `unsplash-125`) son **fondos decorativos** bajo el texto, con `alt=""` y `aria-hidden` (decisión de
  accesibilidad del design system; `Photo.tsx`). Ninguna muestra una tienda: un `alt` con "tiendas de
  fútbol online" no describiría la foto, y la regla de 7.4 dice "alt descriptivo, sin relleno de
  palabras clave" (Google lo trata como relleno). La palabra clave va en el texto que se lee encima.
- Las fotos de producto de "Nuestra selección" llevan como `alt` el nombre del producto (marca, modelo,
  versión), como en todas las páginas: no se cambia.
- Si el usuario prefiere `alt` en las fotos de fondo (P2, opción B), propuesta descriptiva y sin
  forzar la principal: héroe "Jugadora conduciendo el balón en un partido de fútbol"; temporada "Niñas
  y niños jugando un partido en césped"; "Cómo elegimos" "Jugadora con el balón durante un partido".
  Exige quitar `aria-hidden` de esas fotos y lo debe revisar accessibility-agent.

### 14.8 Datos estructurados (JSON-LD de la portada)

Un solo `@graph` (7.6). Cambios sobre lo que genera hoy `home.ts`:

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "{siteUrl}/#organization",
      "name": "{marca}",
      "url": "{siteUrl}/",
      "description": "Comparador de material de fútbol: recomienda qué elegir y compara el precio en varias tiendas de fútbol online.",
      "sameAs": ["{perfiles reales, si los hay}"]
    },
    {
      "@type": "WebSite",
      "@id": "{siteUrl}/#website",
      "name": "{marca}",
      "alternateName": ["{alternateNames de @repo/brand}"],
      "url": "{siteUrl}/",
      "description": "Botas, balones, guantes y regalos de fútbol con precio de varias tiendas de fútbol online y consejo para elegir.",
      "inLanguage": "es-ES",
      "publisher": { "@id": "{siteUrl}/#organization" }
    },
    {
      "@type": "WebPage",
      "@id": "{siteUrl}/#webpage",
      "url": "{siteUrl}/",
      "name": "Tiendas de fútbol online: compara precios | {marca}",
      "headline": "Tiendas de fútbol online, comparadas con criterio",
      "description": "Comparamos botas, balones, guantes y regalos en varias tiendas de fútbol online, con la fecha de cada precio. Consejo breve para familias y jugadores.",
      "inLanguage": "es-ES",
      "isPartOf": { "@id": "{siteUrl}/#website" },
      "about": { "@id": "{siteUrl}/#organization" },
      "mainEntity": { "@id": "{siteUrl}/#faq" }
    },
    {
      "@type": "FAQPage",
      "@id": "{siteUrl}/#faq",
      "mainEntity": [
        { "@type": "Question", "name": "¿Vendéis vosotros?", "acceptedAnswer": { "@type": "Answer", "text": "{respuesta 1 de 14.6, idéntica a la visible}" } },
        { "@type": "Question", "name": "¿Qué tiendas de fútbol online comparáis?", "acceptedAnswer": { "@type": "Answer", "text": "{respuesta 2}" } },
        { "@type": "Question", "name": "¿El precio es el mismo que en la tienda?", "acceptedAnswer": { "@type": "Answer", "text": "{respuesta 3}" } },
        { "@type": "Question", "name": "¿Cómo os financiáis?", "acceptedAnswer": { "@type": "Answer", "text": "{respuesta 4}" } }
      ]
    }
  ]
}
```

- `WebSite.name` es la **marca**, no el title (corrige la nota de 7.6.2 "name del WebSite = title de
  portada", que valía cuando el title empezaba por la marca). `og:site_name` = marca.
- `FAQPage` solo si las preguntas se ven en la página (P1 = A). Google ya casi no muestra resultados
  enriquecidos de preguntas frecuentes para webs como esta **[por comprobar]**; se marca igual porque
  describe la página y lo leen los buscadores de IA.
- `description` de `WebSite` y `Organization` salen de `@repo/brand` (configurables, como el nombre).

### 14.9 Revisión del resto del mapa con la regla "una URL = una palabra clave principal"

Cruce automático de las tablas de la sección 3 (principal frente a principal, secundarias frente a
principales, y principal frente al title y H1 de ejemplo), normalizando tildes. **No se corrige aún**:
lista para validar.

**Dos URL con la misma principal**

| URL | Principal | Estado |
| --- | --- | --- |
| `/` y `/quienes-somos/` | marca ("alpie", "cortita y al pie") | **Se resuelve con esta propuesta** (la marca queda solo en `/quienes-somos/`) |
| `/botas-de-futbol/ofertas/` | ofertas botas de fútbol | No es choque: la misma URL aparece en 3.1.1 y en 3.2. Dejar una sola fila |

Ninguna secundaria coincide con la principal de otra URL. Sí hay un roce: "materiales de fútbol"
(secundaria de `/material-de-entrenamiento/`) es la misma búsqueda que "material de fútbol", que hasta
hoy era la secundaria de la portada (P3).

**Principal que no aparece en el H1 o en el title de ejemplo** (los títulos de ejemplo de la sección 3)

> Resuelto el 13-12-2026 (usuario, 15-seo pregunta 1 A): se aplican en datos y en la sección 3 los H1
> de botas FG, mini porterías, silbato de árbitro, talla de botas, tacos y regalos de 5, 6 y 7 / 8, 9
> y 10 años. "Encuentra tu bota" queda sin palabra clave propia (página de servicio). La marca no
> tiene página propia: "Quiénes somos" es una sección de `/como-elegimos/` (pregunta 2 A).

| URL | Principal | Falla en | Ahora | Corrección sugerida |
| --- | --- | --- | --- | --- |
| `/botas-de-futbol/cesped-natural/` | botas FG | H1 | Botas de fútbol para césped natural | Botas de fútbol FG para césped natural |
| `/guias/adidas-predator/` y el resto de guías de modelo (`nike-mercurial`, `nike-phantom`, `nike-tiempo`, `adidas-f50`…) | botas {marca} {modelo} | title y H1 (falta "botas") | adidas Predator: qué versión elegir / adidas Predator: versiones y para quién es cada una | Botas adidas Predator: qué versión elegir |
| `/guias/regalos-para-arbitros-de-futbol/` | regalo para un árbitro de fútbol | H1 | Regalos para árbitros | Regalos para árbitros de fútbol |
| `/porterias-de-futbol/` | mini porterías de fútbol | H1 | Porterías de fútbol para casa y entrenar | Mini porterías de fútbol para casa y entrenar |
| `/material-de-arbitro/` | silbato de árbitro | H1 | Material de árbitro de fútbol | Silbato de árbitro y material para arbitrar |
| `/guias/talla-de-botas-de-futbol/` | qué talla de botas de fútbol | H1 | Cómo acertar con la talla de las botas | Qué talla de botas de fútbol elegir |
| `/guias/tacos-fg-ag-mg-tf/` | tacos FG, AG, MG y TF | H1 | Tipos de tacos de las botas de fútbol | Tacos FG, AG, MG y TF: qué significa cada uno |
| `/guias/camisetas-de-futbol-baratas-y-fiables/` | camisetas de fútbol baratas y fiables | H1 | Cómo comprar camisetas de fútbol sin llevarte una falsa | Camisetas de fútbol baratas y fiables: cómo no llevarte una falsa |
| `/guias/medidas-porteria-de-futbol/` | cuánto mide una portería de fútbol | title | Medidas de una portería de fútbol (11, 7 y sala) | Cuánto mide una portería de fútbol (11, 7 y sala) |
| `/encuentra-tu-bota/` | qué botas de fútbol comprar (sin dato) | title y H1 | Encuentra tu bota de fútbol en 4 preguntas / ¿Qué botas necesitas? | Decidir si se mantiene esa principal (sin volumen medido) o se deja sin principal como página de servicio |
| `/guias/regalos-de-futbol-ninos-5-a-7-anos/` y `…-8-a-10-anos/` | … de 5, 6 y 7 años / de 8, 9 y 10 años | H1 (dice "de 5 a 7") | Regalos de fútbol para niños de 5 a 7 años | Leve: el title ya lleva "5, 6 y 7"; igualar el H1 |
| `/guias/botas-de-futbol-por-menos-de-{30,50,100}-euros/` | … por menos de X euros | title y H1 (dicen "€") | Las {N} mejores botas de fútbol por menos de 30 € | Leve: Google suele igualar "€" y "euros" **[por comprobar en Search Console]**; si no, "euros" en el H1 |
| `/guias/balones-de-los-mundiales/` | balones de todos los mundiales | H1 | Balones de los Mundiales | Leve: Los balones de todos los Mundiales |

**Sin H1 o title de ejemplo** (no se puede comprobar; se revisan cuando se definan): `/nike/`,
`/adidas/`, `/puma/`, `/new-balance/`, `/joma/` (sin H1), `/ofertas/` (sin H1), las combinaciones de
3.1.1, `/botas-de-futbol/tacos-aluminio/`, `/guias/botas-de-futbol-para-porteros/`,
`/botas-de-futbol/pie-ancho/`, `/balones-de-futbol/real-madrid/`, `/guias/regalos-de-futbol-para-mujer/`,
`/camisetas-de-futbol/personalizadas/`, `/camisetas-de-futbol/retro/`,
`/ropa-de-futbol/bolsas-para-botas/`, `/guias/cuidar-botas-de-futbol/`.

**Exentas** (sin principal a propósito, `noindex` o de servicio): `/para-ninos-y-ninas/`,
`/para-regalar/`, `/para-mi/`, `/mas-vendidos/`, `/como-elegimos/`, resultado del asistente,
comparador, buscador, legales, `/newsletter/`, `/mi-alpie/`.

**En el código** (datos de ejemplo, 12-12-2026): las dos páginas de catálogo implementadas
(`/botas-de-futbol/` y `/botas-de-futbol/ninos/`) cumplen en title y H1. La portada no (14.1).

Nota general: todos los titles de ejemplo de la sección 3 terminan en " | ALPIE"; el código pone la
marca desde `@repo/brand` ("Cortita y al pie", 18 caracteres con el separador, 9 más que " | ALPIE").
Varios titles de ejemplo superan 60 caracteres con la marca nueva; la regla de 7.4 (se recorta el
complemento, nunca la principal) lo resuelve sola.

### 14.10 Preguntas para el usuario

**P1. ¿Ponemos preguntas frecuentes en la portada?**
Hoy la portada no tiene. Proponemos 4 cortas al final (¿Vendéis vosotros?, ¿Qué tiendas de fútbol
online comparáis?, ¿El precio es el mismo que en la tienda?, ¿Cómo os financiáis?). Sirven para que la
palabra clave salga en un H2, en un H3 y en el schema de forma natural, y aclaran que somos un
comparador. Ninguna trata de un producto, así que no compiten con las categorías.
- **A) Sí, las 4, después de "Cómo elegimos" (recomendada).**
- B) Sí, pero solo 2 (¿Vendéis vosotros? y ¿Qué tiendas comparáis?), para añadir menos texto.
- C) No; la palabra clave va solo en H1, intro, "Cómo comparamos…", meta y schema.

**P2. Las fotos de fondo de la portada, ¿llevan texto alternativo (alt) con la palabra clave?**
Las tres fotos (héroe, Navidad, "Cómo elegimos") son fondo decorativo bajo el texto: hoy los lectores de
pantalla las saltan. Ninguna muestra una tienda, así que un alt con "tiendas de fútbol online" no
describiría la foto y Google lo considera relleno.
- **A) Se quedan sin alt; la palabra clave va en el texto que hay encima (recomendada).**
- B) Alt que describe la foto, sin la palabra clave (p. ej. "Jugadora conduciendo el balón en un
  partido de fútbol"); lo revisa accesibilidad.
- C) Alt con la palabra clave aunque no describa la foto (no recomendado).

**P3. "Material de fútbol" (sin volumen medido) y "materiales de fútbol" (rango 500), ¿de qué página?**
Hoy "materiales de fútbol" es secundaria de "Material de entrenamiento" (conos, petos, pizarras), y
"material de fútbol" era secundaria de la portada. Es la misma búsqueda, y en el autocompletar de Google
la primera sugerencia es "material de futbol entrenamiento".
- **A) Se queda solo en "Material de entrenamiento"; la portada no la usa (recomendada: allí la
  intención de entrenar está clara y la portada ya tiene su palabra clave).**
- B) Pasa a la portada como secundaria y se quita de "Material de entrenamiento".
- C) No es de ninguna (búsqueda demasiado ambigua).

**P4. ¿Validamos "tiendas de fútbol online" como palabra clave de la portada?**
Datos: la forma exacta tiene rango 50 búsquedas/mes y el grupo "tienda(s) de fútbol" rango 5.000 (en
parte búsquedas locales, "cerca de mí" o por ciudad); no la usa ninguna otra página; quien la busca va a
comprar y la portada justo compara tiendas. Alternativas medidas: "material de fútbol" (sin dato, ambigua
y pegada a "Material de entrenamiento") y "accesorios de fútbol" (rango 500, se entiende como
complementos).
- **A) Sí, "tiendas de fútbol online", con los textos de esta sección (recomendada).**
- B) "Material de fútbol" (sin volumen medido; obliga a resolver P3 a favor de la portada).
- C) Otra que propongas tú (la mediríamos antes de decidir).

### 14.11 Para PENDIENTES

(El responsable de `docs/PENDIENTES.md` lo copia allí; seo-agent no toca ese archivo en esta tarea.)

1. Revisar la SERP de "tiendas de fútbol online" y "tienda de fútbol" en Google España (Q10): si la
   primera página es solo mapa local o solo tiendas grandes, confirmar o cambiar la principal de la
   portada. Origen: 03 §14, 12-12-2026.
2. A los 3 meses de publicar, Search Console: de qué búsquedas vienen las impresiones de la portada; si
   predominan las locales o las de marca, replantear la principal. Origen: 03 §14.
3. dev-agent, tras la validación: aplicar 14.4-14.8 (plantilla de title con la principal delante,
   textos de la portada, bloque de preguntas frecuentes, `description` en Organization y WebSite,
   `FAQPage`, `WebSite.name` = marca). Origen: 03 §14.
4. Corregir los H1 y titles de 14.9 en la sección 3 (y en el código cuando existan esas páginas), una
   vez validada la lista. Origen: 03 §14.9.
5. Valorar como secundarias: "tiendas de botas de futbol" / "tienda de botas de futbol" (500) para
   `/botas-de-futbol/`, "tienda de camisetas de futbol" (5.000) para `/camisetas-de-futbol/` y
   "accesorios de futbol" (500) para `/ropa-de-futbol/`, para que nunca acaben en la portada. Origen:
   03 §14.2.
6. Dejar una sola fila de `/botas-de-futbol/ofertas/` en la sección 3 (hoy está en 3.1.1 y en 3.2).
   Origen: 03 §14.9.
7. Actualizar " | ALPIE" por la marca configurada en los ejemplos de title de las secciones 3 y 7.4.
   Origen: 03 §14.9.

### 14.12 Respuestas del usuario (12-12-2026)

"5. a / 6. a / 7. A / 8. a" (numeradas así en el chat; son P4, P1, P2 y P3 de 14.10):
- P4 A: principal de la portada "tiendas de fútbol online" (provisional hasta revisar el SERP). Choque
  avisado con "marca y confianza" (no somos una tienda): los textos dejan claro desde el title que
  comparamos tiendas ("compara precios", "comparadas con criterio").
- P1 A: las 4 preguntas frecuentes en la portada, con FAQPage.
- P2 A: fotos de fondo decorativas sin alt.
- P3 A: "material de fútbol" solo de /material-de-entrenamiento/.
Siguiente: dev-agent aplica los textos de 14.4-14.8 en el código.
