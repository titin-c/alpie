# ALPIE: estrategia SEO (paso 3 del pipeline)

Fecha: **05-12-2026**. Autor: seo-agent, modo **[strategy]**. Estado: **propuesta pendiente de
validación del usuario**.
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

### 3.1 Portada y páginas de entrada

| Prio | URL | Principal | Rango (archivo) | Secundarias | Intención | Title de ejemplo | H1 de ejemplo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | `/` | Marca: "alpie", "cortita y al pie", "alpie futbol" | Sin dato (no está en los archivos; AC sí muestra "cortita y al pie") | "material de fútbol" (no medido) | Marca | ALPIE, cortita y al pie: material de fútbol con criterio | Botas, balones y regalos de fútbol, elegidos con criterio |
| P1 | `/para-ninos-y-ninas/` | Ninguna (página de navegación) | - | - | Navegación | Fútbol para niños y niñas: qué necesitan | Para mi hijo o hija |
| P1 | `/para-regalar/` (nuevo slug, el UX no lo fijaba) | Ninguna (página de navegación; enlaza al hub de regalos) | - | - | Navegación | - | Para regalar |
| P1 | `/para-mi/` | Ninguna | - | - | Navegación | - | Para mí |

Las tres páginas de entrada llevan `noindex, follow` al lanzar: no responden a una búsqueda
propia y competirían con los hubs ("futbol para ninos" rango 500 en FE-ESP es ambigua: escuelas,
clases, juegos). Se reevalúa con Search Console.

### 3.2 Botas de fútbol

| Prio | URL | Principal | Rango (archivo) | Secundarias / sinónimos | Intención | Title de ejemplo | H1 de ejemplo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | `/botas-de-futbol/` | botas de fútbol | 50.000 (G) | botas futbol 5.000 (G); tacos de futbol 5.000 (G); botas de tacos 500 (G); bambas de fútbol (sinónimo, volumen no separable) | Comercial (categoría) | Botas de fútbol: cuál elegir según campo y edad \| ALPIE | Botas de fútbol: elige por campo, edad y presupuesto |
| P1 | `/botas-de-futbol/ninos/` | botas de fútbol para niños | 500 como "botas de futbol para ninos" (FE-N2/N3/AG/ESP) | botas de futbol infantiles 50 (INF); botas de futbol junior 50 (G); botas de futbol nino 50 (FE-N2); botas de futbol con velcro 50 (INF); botas de futbol niña (AC; "botas de futbol chica" 50 G); botas de futbol talla 23-36 (50 cada una, FE-N2) | Comercial | Botas de fútbol para niños y niñas: cuál elegir \| ALPIE | Botas de fútbol para niños y niñas |
| P1 | `/botas-de-futbol/sin-cordones/` | botas de fútbol sin cordones | 5.000 (G, FE-N2) | botas futbol sin cordones 500 (G); botas sin cordones 500 (FE-N2); botas de futbol sin cordones niños (AC); adidas/nike/predator sin cordones 500 (G) | Comercial | Botas de fútbol sin cordones para niños y adultos \| ALPIE | Botas de fútbol sin cordones |
| P1 | `/botas-de-futbol/cesped-artificial/` | botas de fútbol césped artificial | 5.000 (G) | botas futbol cesped artificial 5.000 (G); botas de futbol ag 5.000 (G); botas cesped artificial 500 (G); botas de futbol para cesped artificial 500 (G); botas fútbol césped artificial ag 500 (G); botas de futbol tacos ag 500 (G) | Comercial | Botas de fútbol para césped artificial (AG) \| ALPIE | Botas de fútbol para césped artificial |
| P1 | `/botas-de-futbol/multitacos/` | botas multitacos | "botas de futbol multitacos" 5.000 (G) | multitacos 5.000 (G); botas multitaco 5.000 (G); zapatillas multitacos 5.000 (G); botas de futbol turf 500 (G); botas turf hombre 500 (G) | Comercial | Botas multitacos (turf): para qué campo sirven \| ALPIE | Botas de fútbol multitacos |
| P1 | `/botas-de-futbol/cesped-natural/` | botas FG | "botas fg" 500 (G) | botas de futbol fg 500 (G); botas de futbol cesped 500 (G); botas futbol cesped 500 (G); botas de futbol mg 500 (G) | Comercial | Botas FG para césped natural: cuáles elegir \| ALPIE | Botas de fútbol para césped natural |
| P1 | `/botas-de-futbol/mujer/` | botas de fútbol mujer | 500 (G) | botas futbol mujer 500 (G); botas de futbol mujer cesped artificial / baratas (AC) | Comercial | Botas de fútbol de mujer: modelos y tallas \| ALPIE | Botas de fútbol de mujer |
| P1 | `/botas-de-futbol/baratas/` | botas de fútbol baratas | 5.000 (G, PRE) | botas futbol baratas 500 (G); botas de futbol economicas 50 (PRE); botas de futbol calidad precio 50 (PRE); botas de futbol baratas niño (AC) | Comercial | Botas de fútbol baratas: las mejores por precio \| ALPIE | Botas de fútbol baratas (y que aguantan) |
| P1 | `/botas-de-futbol/por-menos-de-30-euros/` | botas de fútbol por menos de 30 euros | 50 (PRE, FE-N2) | botas de futbol 30 euros 50 (FE-N2); "por menos de 20 €" (AC) | Comercial (lista) | Las {N} mejores botas de fútbol por menos de 30 € \| ALPIE | Las {N} mejores botas de fútbol por menos de 30 € |
| P1 | `/botas-de-futbol/por-menos-de-50-euros/` | botas de fútbol por menos de 50 euros | 50 (G, PRE) | botas de futbol 50 euros / por 50 euros 50 (FE-N2); mejores botas por menos de 50 euros (AC) | Comercial (lista) | Las {N} mejores botas de fútbol por menos de 50 € \| ALPIE | Igual al title sin marca |
| P1 | `/botas-de-futbol/por-menos-de-100-euros/` | botas de fútbol por menos de 100 euros | "botas de futbol 100 euros" 50 (FE-N2) | botas de futbol gama media 500 (G); mejores botas por menos de 100 euros (AC) | Comercial (lista) | Las {N} mejores botas de fútbol por menos de 100 € \| ALPIE | Igual al title sin marca |
| P1 | `/botas-de-futbol/mejores/` | mejores botas de fútbol | 500 (G, PRE) | las mejores botas de futbol 500 (G); mejores botas de futbol para niños / multitaco / cesped artificial (AC); comparativa botas futbol 50 (PRE) | Comercial-investigación (ranking) | Mejores botas de fútbol {año}: selección por perfil \| ALPIE | Las mejores botas de fútbol de {año}, por perfil |
| P1 | `/botas-de-futbol/mas-vendidas/` | botas de fútbol más vendidas | 50 (PRE) | - | Comercial | Botas de fútbol más vendidas en Amazon ({mes} {año}) \| ALPIE | Las botas de fútbol más vendidas (fuente y fecha) |
| P1 | `/botas-de-futbol/jugadores/` | botas de jugadores (hub) | Sin dato propio; suma de las páginas de jugador | - | Comercial / fan | Botas de los jugadores: qué llevan y alternativas \| ALPIE | Botas de jugadores |
| P1 | `/botas-de-futbol/jugadores/lamine-yamal/` | botas lamine yamal | 5.000 (JUG) | botas lamine yamal niño / 2026 / f50 (AC) | Comercial / fan | Botas de Lamine Yamal: cuáles lleva y versión niño \| ALPIE | Botas de Lamine Yamal |
| P1 | `/botas-de-futbol/jugadores/mbappe/` | botas mbappe | 5.000 (G) | botas de mbappe 500; botas de futbol mbappe 500; botas kylian mbappé 500; botas nike mbappe 500 (G); botas mbappe niño (AC) | Comercial / fan | Botas de Mbappé: modelo actual y versión niño \| ALPIE | Botas de Mbappé |
| P1 | `/botas-de-futbol/jugadores/bellingham/` | botas bellingham | 5.000 (JUG) | bellingham botas 500; botas de bellingham 500 (JUG) | Comercial / fan | Botas de Bellingham: modelo y alternativas \| ALPIE | Botas de Bellingham |
| P2 | `/botas-de-futbol/jugadores/{messi, cristiano-ronaldo, vinicius, pedri, haaland, neymar, griezmann}/` | botas {jugador} | 500 cada una (G, JUG, PRE) | botas cr7 500; botas de futbol messi 500; botas vini jr 500… | Comercial / fan | Botas de {Jugador}: modelo y alternativas \| ALPIE | Botas de {Jugador} |
| P1 | `/botas-de-futbol/jugadores/alexia-putellas/` | botas alexia putellas | 500 (G, JUG) | - | Comercial / fan | Botas de Alexia Putellas: modelo y alternativas \| ALPIE | Botas de Alexia Putellas |
| P2 | `/botas-de-futbol/hombre/` | botas de fútbol hombre | 500 (G) | botas futbol hombre 500; botas cesped artificial hombre 500; botas multitaco hombre 500 (G) | Comercial | Botas de fútbol de hombre por campo y precio \| ALPIE | Botas de fútbol de hombre |
| P2 | `/botas-de-futbol/nike/` (y `/adidas/`, `/puma/`, `/new-balance/`, `/joma/`) | botas de fútbol nike | 50.000 (G); adidas 5.000, puma 5.000, new balance 5.000, under armour 5.000, joma 500 (G) | nike botas de futbol 50.000 (G) | Comercial (marca) | Botas de fútbol Nike: Mercurial, Phantom y Tiempo \| ALPIE | Botas de fútbol Nike |
| P2 | `/botas-de-futbol/adidas-predator/` (y líneas: `nike-mercurial`, `nike-phantom`, `adidas-f50`, `adidas-copa`, `puma-future`) | adidas predator | 50.000 (FE-N1, posible agrupación); botas de futbol predator 5.000 (G) | predator botas 5.000; adidas predator pro 5.000; adidas predator ag 5.000 (G/FE-N1) | Comercial (modelo) | adidas Predator: qué versión elegir y precios \| ALPIE | adidas Predator: versiones y para quién es cada una |
| P2 | `/botas-de-futbol/ofertas/` | ofertas botas de fútbol | 500 (G) | outlet botas de futbol 500; botas de futbol rebajas 500; botas de futbol black friday 500 (G); botas de futbol alta gama baratas 500 (PRE) | Comercial (oferta) | Ofertas de botas de fútbol con precio comprobado \| ALPIE | Ofertas de botas de fútbol |
| P3 | `/botas-de-futbol/tacos-aluminio/` | botas de tacos de aluminio | 500 (G) | botas aluminio 500 (FE-N1) | Comercial | - | - |
| P3 | `/botas-de-futbol/porteros/` | botas de fútbol para porteros | 500 (FE-AG) | - | Comercial | - | - |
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
| P2 | `/zapatillas-futbol-sala/baratas/` | zapatillas fútbol sala baratas | 500 (G) | zapatillas futbol sala oferta 500; outlet 500 (G) | Comercial | Zapatillas de fútbol sala baratas \| ALPIE | Zapatillas de fútbol sala baratas |

### 3.4 Balones

| Prio | URL | Principal | Rango (archivo) | Secundarias / sinónimos | Intención | Title de ejemplo | H1 de ejemplo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | `/balones-de-futbol/` | balón de fútbol | 50.000 (G) | pelota de futbol 50.000 (G); pelotas de futbol 50.000 (FE-BAL); balones de futbol 5.000 (FE-BAL); balon futbol 5.000; pelota futbol 5.000 (G) | Comercial | Balones de fútbol: qué pelota elegir por talla y uso \| ALPIE | Balones de fútbol |
| P1 | `/balones-de-futbol/talla-5/` | balón talla 5 | 500 (FE-BAL) | balon de futbol talla 5 500; balon futbol talla 5 500; talla balon futbol 11 500 (FE-BAL) | Comercial | Balón de fútbol talla 5: para quién es y cuál elegir \| ALPIE | Balones de fútbol talla 5 |
| P1 | `/balones-de-futbol/talla-4/` | balón talla 4 | 500 (INF, FE-BAL) | balon futbol talla 4 500; balon futbol 7 talla 500 (FE-BAL); balones talla 4 baratos 50 (INF) | Comercial | Balón de fútbol talla 4 (fútbol 7): cuál elegir \| ALPIE | Balones de fútbol talla 4 |
| P1 | `/balones-de-futbol/talla-3/` | balón talla 3 | 500 (FE-BAL) | balon futbol talla 3 500 (FE-BAL); balon de futbol para niños de 5 años (AC) | Comercial | Balón de fútbol talla 3 para los más pequeños \| ALPIE | Balones de fútbol talla 3 |
| P1 | `/balones-de-futbol/futbol-sala/` | balón fútbol sala | 5.000 (G) | balon de futbol sala 500; balon futsal 500; balones de futbol sala 500; talla balon futbol sala 500 (FE-BAL) | Comercial | Balones de fútbol sala: talla y modelos \| ALPIE | Balones de fútbol sala |
| P1 | `/balones-de-futbol/balon-del-mundial/` | balón Mundial 2026 | 50.000 (JUG) | balon del mundial 5.000 (G); balon del mundial 2026 5.000 (G); pelota del mundial 5.000 (G); balon mundial 5.000 (PRE); balon oficial del mundial 500 (G) | Comercial / fan | Balón del Mundial 2026 (Trionda): versiones y precios \| ALPIE | Balón del Mundial 2026 |
| P1 | `/balones-de-futbol/champions/` | balón Champions | 5.000 (G) | balon de la champions 5.000; balon champions league 500 (G) | Comercial / fan | Balón de la Champions League: versiones y precios \| ALPIE | Balón de la Champions |
| P1 | `/balones-de-futbol/liga/` | balón de la Liga | 5.000 (G) | balon futbol liga 26 27 (AC) | Comercial / fan | Balón de LaLiga {temporada}: versiones y precios \| ALPIE | Balón de LaLiga |
| P2 | `/balones-de-futbol/personalizados/` | balón de fútbol personalizado | 500 (G) | balon personalizado 500; balon futbol personalizado 500 (G) | Comercial / regalo | Balones de fútbol personalizados \| ALPIE | Balones de fútbol personalizados |
| P2 | `/balones-de-futbol/baratos/` | balones de fútbol baratos | 500 (G, PRE) | balones baratos de fútbol 500 (PRE) | Comercial | Balones de fútbol baratos que aguantan \| ALPIE | Balones de fútbol baratos |
| P3 | `/balones-de-futbol/real-madrid/` (y otros clubes) | balón del Real Madrid | 5.000 (G) | real madrid balon 5.000 (G) | Comercial / fan | - | - |

Aviso de la SERP de "pelota de futbol": el AC devuelve "dibujo", "png", "para colorear", "para
dibujar". Parte de su rango 50.000 no es de compra. Se usa como sinónimo en el hub, no como
página.

### 3.5 Guantes de portero

| Prio | URL | Principal | Rango (archivo) | Secundarias | Intención | Title de ejemplo | H1 de ejemplo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | `/guantes-de-portero/` | guantes de portero | 5.000 (G) | guantes portero 5.000 (G); guantes de futbol 500; guantes de portero de fútbol 500; mejores guantes de portero 500 (G, PRE); guantes de portero profesionales 500; guantes de portero fútbol sala 500 (G); guantes de arquero 500 (G, término latinoamericano) | Comercial | Guantes de portero: cómo elegirlos y precios \| ALPIE | Guantes de portero |
| P1 | `/guantes-de-portero/ninos/` | guantes de portero niño | "guantes portero nino" 5.000 (G) | guantes de portero infantil 50; guantes portero infantil 50 (G, INF); guantes de portero niño 4 / 5 / 8 años (AC) | Comercial | Guantes de portero para niños: talla y modelos \| ALPIE | Guantes de portero para niños |
| P2 | `/guantes-de-portero/baratos/` | guantes de portero baratos | 500 (G, PRE) | guantes baratos de portero 500 (FE-N1); ofertas guantes de portero 500 (G) | Comercial | Guantes de portero baratos \| ALPIE | Guantes de portero baratos |

### 3.6 Espinilleras

| Prio | URL | Principal | Rango (archivo) | Secundarias | Intención | Title de ejemplo | H1 de ejemplo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | `/espinilleras/` | espinilleras de fútbol | "espinilleras futbol" 5.000 (G) | espinilleras 5.000 (G, ambigua, ver 4); espinilleras de fútbol 500; canilleras 500 / canilleras de futbol 500 (G, término latinoamericano); espinilleras con tobillera 500; espinilleras con calcetin 500 (G) | Comercial | Espinilleras de fútbol: tipos, tallas y precios \| ALPIE | Espinilleras de fútbol |
| P1 | `/espinilleras/pequenas/` [PROVISIONAL] | espinilleras pequeñas | 5.000 (G, FE-ESP) | espinillera pequeña 5.000 (G); mini espinilleras 500; espinilleras mini 500; mini espinilleras futbol 500 (G) | Comercial | Espinilleras pequeñas y mini espinilleras de fútbol \| ALPIE | Espinilleras pequeñas y mini |
| P1 | `/espinilleras/personalizadas/` | espinilleras personalizadas | 5.000 (FE-ESP) | personalizar espinilleras 5.000 (G); espinilleras futbol personalizadas 500; espinillera personalizada 500 (G) | Comercial / regalo | Espinilleras personalizadas con foto y nombre \| ALPIE | Espinilleras personalizadas |
| P1 | `/espinilleras/ninos/` | espinilleras niño | AC ("espinilleras niño 5/6/7/8 años"); KP: espinilleras infantiles 50 (G) | espinilleras infantiles para futbol 50 (G); espinilleras niña (AC) | Comercial | Espinilleras de fútbol para niños: cuáles elegir \| ALPIE | Espinilleras de fútbol para niños |

### 3.7 Regalos

| Prio | URL | Principal | Rango (archivo) | Secundarias | Intención | Title de ejemplo | H1 de ejemplo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | `/regalos-de-futbol/` | regalos de fútbol | 500 (G, REG) | regalos futbol 500; regalos fútbol originales 500; cosas de futbol para regalar 500; regalos para futboleros 500; regalos para futbolistas 500 (G, REG); regalos navidad futbol (AC) | Comercial / regalo | Regalos de fútbol originales por edad y precio \| ALPIE. **Nov-ene:** Regalos de fútbol para Navidad y Reyes {año} \| ALPIE | Regalos de fútbol (en temporada: "…para Navidad y Reyes") |
| P1 | `/regalos-de-futbol/ninos-5-a-7-anos/` | regalos de fútbol para niños de 5, 6 y 7 años | Sin dato KP (retirado por edad); AC: 5, 6 y 7 años | regalos futboleros para niños (AC) | Regalo | Regalos de fútbol para niños de 5, 6 y 7 años \| ALPIE | Regalos de fútbol para niños de 5 a 7 años |
| P1 | `/regalos-de-futbol/ninos-8-a-10-anos/` | … de 8, 9 y 10 años | Sin dato KP; AC: 8, 9 y 10 | - | Regalo | Regalos de fútbol para niños de 8, 9 y 10 años \| ALPIE | Regalos de fútbol para niños de 8 a 10 años |
| P1 | `/regalos-de-futbol/ninos-11-y-12-anos/` | … de 11 y 12 años | Sin dato KP; AC: 11 y 12 | regalos para niños de 11 / 10 años futboleros (AC research) | Regalo | Regalos de fútbol para niños de 11 y 12 años \| ALPIE | Regalos de fútbol para niños de 11 y 12 años |
| P1 | `/regalos-de-futbol/adolescentes/` | regalos para adolescentes futboleros | AC | - | Regalo | Regalos para adolescentes futboleros \| ALPIE | Regalos para adolescentes futboleros |
| P1 | `/regalos-de-futbol/ninas-futboleras/` | regalos para niñas futboleras | "regalos para niñas futbolistas" 50 (G) | regalo para jugadora de futbol (AC) | Regalo | Regalos para niñas futboleras y jugadoras \| ALPIE | Regalos para niñas futboleras |
| P1 | `/regalos-de-futbol/entrenador/` | regalos para entrenadores de fútbol | 500 (G, REG) | regalo personalizado entrenador futbol 50; regalo original entrenadores de futbol 50 (REG); regalos para entrenadores de futbol de niños / sala (AC) | Regalo | Regalos para entrenadores de fútbol por precio \| ALPIE | Regalos para entrenadores de fútbol |
| P1 | `/regalos-de-futbol/arbitro/` | regalo para un árbitro de fútbol | AC | - | Regalo | Regalos para un árbitro de fútbol \| ALPIE | Regalos para árbitros |
| P1 | `/regalos-de-futbol/calendario-de-adviento/` | calendario de adviento de fútbol | 500 (REG) | calendario adviento futbol 500; calendarios de adviento futbol 500 (REG); calendario de adviento futbol {año} / niños (AC) | Comercial (estacional) | Calendarios de adviento de fútbol {año} \| ALPIE | Calendarios de adviento de fútbol |
| P1 | `/regalos-de-futbol/baratos/` (sustituye a las 5 páginas por presupuesto del UX) | regalos de fútbol baratos | 50 (G, REG) | regalo amigo invisible futbol 50; ideas amigo invisible futbol 50 (REG) | Regalo | Regalos de fútbol baratos: hasta 10, 20 y 40 € \| ALPIE | Regalos de fútbol baratos |
| P2 | `/regalos-de-futbol/comunion/` | regalo de comunión futbolero | "regalo comunion futbol" 50 (REG) | balones para regalar comunion 50 (REG); regalo comunion niño futbol (AC) | Regalo (estacional) | Regalos de comunión para niños futboleros \| ALPIE | Regalos de comunión para futboleros |
| P2 | `/regalos-de-futbol/dia-del-padre/` | regalo día del padre futbolero | "dia del padre futbolero" 50 (REG) | regalo dia del padre futbol (AC) | Regalo (estacional) | Regalos del Día del Padre para futboleros \| ALPIE | Regalos del Día del Padre futbolero |
| P2 | `/regalos-de-futbol/hombre/` | regalos para hombres futboleros | AC | regalo de futbol para mi novio 50; ideas regalos para mi novio futbolista 50 (G, REG); regalos para padres futboleros (AC) | Regalo | Regalos para hombres futboleros por precio \| ALPIE | Regalos para hombres futboleros |
| P2 | `/regalos-de-futbol/{atletico-de-madrid, betis, barcelona}/` | regalos atlético de madrid | 500 cada uno (G, REG) | cosas del betis para regalar 500 (G) | Regalo / fan | Regalos del Atlético de Madrid \| ALPIE | Regalos del Atlético de Madrid |
| P3 | `/regalos-de-futbol/mujer/` | regalos de fútbol para mujer | AC | - | Regalo | - | - |

### 3.8 Camisetas y ropa

| Prio | URL | Principal | Rango (archivo) | Secundarias | Intención | Title de ejemplo | H1 de ejemplo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | `/camisetas-de-futbol/` | camisetas de fútbol | 50.000 (ROPA) | camiseta de futbol 50.000; camisetas futbol 50.000; mejores camisetas de futbol 5.000 (ROPA) | Comercial | Camisetas de fútbol: versiones, tallas y precios \| ALPIE | Camisetas de fútbol |
| P1 | `/camisetas-de-futbol/mujer/` | camiseta fútbol mujer | 500 (ROPA, MUJ) | camisetas futbol femenino 500; camisetas mujer fútbol 500; camiseta barça femenino 500; camiseta real madrid femenino / chica 500; camiseta atletico de madrid mujer 500; camiseta betis mujer 500 (MUJ/ROPA) | Comercial | Camisetas de fútbol de mujer: clubes y selección \| ALPIE | Camisetas de fútbol de mujer |
| P1 | `/camisetas-de-futbol/seleccion-espanola/` | camiseta selección española | 50.000 (ROPA) | camiseta españa mundial 50.000 (JUG); camiseta de la selección española 5.000; equipacion seleccion española 5.000; nueva camiseta seleccion española 5.000 (ROPA); camiseta seleccion española femenina 500 (ROPA, MUJ); camiseta españa mundial mujer 500 (JUG) | Comercial / fan | Camiseta de la selección española: versiones y precios \| ALPIE | Camiseta de la selección española |
| P2 | `/camisetas-de-futbol/jugadores/{lamine-yamal, …}/` | camiseta lamine yamal | 5.000 (JUG) | camiseta mbappe 5.000; camiseta pedri españa 5.000; camiseta alexia putellas 500 (ROPA) | Comercial / fan | Camiseta de Lamine Yamal: versiones y tallas \| ALPIE | Camiseta de Lamine Yamal |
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
| P1 | `/porterias-de-futbol/` | mini porterías de fútbol | 500 (ENT) | mini porteria futbol 500; porteria plegable 500; porteria futbol plegable 500; miniporterias 500 (ENT); porterias futbol niños (AC) | Comercial / regalo | Mini porterías de fútbol y porterías plegables \| ALPIE | Porterías de fútbol para casa y entrenar |
| P1 | `/material-de-arbitro/` | silbato de árbitro | "silbato arbitro" 500 (ENT) | silbato de arbitro 500; silbato arbitro profesional 500; pito de arbitro 500; silbatos fox 40 classic 500; tarjetas arbitro 500; tarjetas de arbitro 500 (ENT) | Comercial | Silbato de árbitro, tarjetas y material para arbitrar \| ALPIE | Material de árbitro de fútbol |

### 3.10 Guías (contenido informativo con salida al producto)

| Prio | URL | Principal | Rango (archivo) | Secundarias | Enlaza a | Title de ejemplo | H1 de ejemplo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | `/guias/tallas-de-balon-de-futbol/` | talla de balón de fútbol | "talla balones de futbol" 500 (FE-BAL) | tallas balones futbol 500; talla balon futbol 11 500; talla balon futbol sala 500 (FE-BAL); que talla de balon se usa en futbol 7 / 11 / sala (AC) | `/balones-de-futbol/talla-3/4/5/` | Qué talla de balón de fútbol usar según edad y categoría \| ALPIE | Qué talla de balón de fútbol necesitas |
| P1 | `/guias/talla-de-guantes-de-portero/` | talla de guantes de portero | 500 (G) | talla guantes portero 500 (G); talla de guantes de portero para niño de 5…14 años (AC) | `/guantes-de-portero/ninos/` | Talla de guantes de portero: cómo medir la mano \| ALPIE | Talla de guantes de portero |
| P1 | `/guias/talla-de-botas-de-futbol/` | qué talla de botas de fútbol | AC ("botas de futbol que talla escoger"); tallas sueltas 50 (FE-N2) | botas de futbol talla 39 500 (G) | `/botas-de-futbol/ninos/`, fichas | Qué talla de botas de fútbol elegir (niños y adultos) \| ALPIE | Cómo acertar con la talla de las botas |
| P1 | `/guias/tipos-de-tacos/` | tacos FG, AG, MG y TF | "tacos fg" 500; "suela fg" 500; "tacos mg" 500 (G, FE-N2) | diferencia entre botas ag y fg 50; diferencia tacos y multitacos 50; botas fg significado 50; botas multitaco para que sirven 50 (G, FE-N3, FE-AG) | Páginas de superficie | Tacos FG, AG, MG y TF: qué significa cada suela \| ALPIE | Tipos de tacos de las botas de fútbol |
| P1 | `/guias/talla-de-espinilleras/` | talla de espinilleras | AC ("como saber que talla de espinilleras usar") | - | `/espinilleras/ninos/` | Talla de espinilleras: cómo elegirla \| ALPIE | Qué talla de espinilleras necesitas |
| P1 | `/guias/primeras-botas-de-futbol/` | primeras botas de fútbol | Sin dato (guía pedida en CLAUDE.md) | botas de fútbol para niños de 3…6 años (AC) | `/botas-de-futbol/ninos/` | Primeras botas de fútbol: qué comprar y qué no \| ALPIE | Las primeras botas de fútbol |
| P2 | `/guias/medidas-porteria-de-futbol/` | cuánto mide una portería de fútbol | Sin dato KP; TR: búsqueda relacionada principal de "porteria de futbol" | medidas portería fútbol 7 / sala (research) | `/porterias-de-futbol/` | Medidas de una portería de fútbol (11, 7 y sala) \| ALPIE | Cuánto mide una portería de fútbol |
| P2 | `/guias/balones-de-los-mundiales/` | balones de todos los mundiales | 500 (G, FE-BAL) | balon mundial 2010 5.000; balon del mundial 1994 / 1998 / 2002 / 2006 / 2014 / 2018 / 2022 500 cada uno (G) | `/balones-de-futbol/balon-del-mundial/` | Los balones de todos los Mundiales, de 1970 a 2026 \| ALPIE | Balones de los Mundiales |
| P2 | `/guias/camisetas-de-futbol-originales/` | camisetas de fútbol baratas y fiables | "camisetas de fútbol baratas páginas fiables" 5.000 (ROPA) | camisetas de fútbol oficiales baratas 500 (ROPA) | `/camisetas-de-futbol/` | Camisetas de fútbol baratas y fiables: cómo distinguirlas \| ALPIE | Cómo comprar camisetas de fútbol sin llevarte una falsa |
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
| Más vendidos (índice) | `/mas-vendidos/` | - | Lo más vendido en fútbol, por categoría \| ALPIE | - | noindex, follow (las colecciones que enlaza sí se indexan) |
| Cómo elegimos | `/como-elegimos/` | - | Cómo elegimos y cómo nos financiamos \| ALPIE | Cómo elegimos lo que recomendamos | Indexable (confianza) |
| Quiénes somos | `/quienes-somos/` (nuevo) | marca | Quiénes somos: ALPIE, cortita y al pie | Quiénes somos | Indexable |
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
| botas de futbol nike / adidas / puma | 50.000 / 5.000 (G) | Todo el público | Comercial (marca) | No | No revisada | Principal P2 | Página con criterio por línea y gama; necesita catálogo |
| adidas predator / nike mercurial | 50.000 (FE-N1, G; posible agrupación) | Amateur y familias | Comercial (modelo) | No | No revisada | Principal P2 | Explicar Club/League/Pro/Elite es valor de ALPIE |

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
| Porteros (`/guantes-de-portero/`) | Talla de guantes; cómo cuidar los guantes (AC research: spray, pegamento en aumento, TR) | talla de guantes de portero (500) | "guantes de portero para niños" |
| Camisetas (`/camisetas-de-futbol/`) | Camisetas originales y fiables; diferencias entre versión jugador y aficionado [PROVISIONAL] | camisetas de fútbol baratas páginas fiables (5.000) | "camiseta de la selección española", "camisetas de fútbol de mujer" |
| Regalos (`/regalos-de-futbol/`) | Las landings por edad y receptor son el contenido; no hacen falta artículos aparte | - | - |
| Entrenador (`/material-de-entrenamiento/`) | Material básico para entrenar a un equipo de fútbol base [PROVISIONAL, sin volumen] | material para entrenar futbol infantil 50 (ENT) | "pizarras tácticas", "conos de entrenamiento" |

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
| 15-01-2027 | `/botas-de-futbol/ofertas/` (si hay precio original en el feed) | Rebajas de enero ("botas de futbol rebajas" 500, G) | P2 |
| 01-02-2027 | `/regalos-de-futbol/dia-del-padre/` | Día del Padre (19 de marzo en la mayor parte de España) | Bloque de temporada de portada en marzo (UX) |
| 01-03-2027 | `/regalos-de-futbol/comunion/` | Comuniones abril-junio; pico de "regalos de futbol" en mayo (TR; atribución a comuniones sin confirmar, P6) | Bloque de portada abril-mayo |
| 15-04-2027 | `/regalos-de-futbol/entrenador/` (versión fin de temporada), pizarras tácticas | Fin de temporada (TR: "pizarra tactica futbol" pico mayo-junio) | Regalo colectivo de familias (UX Escenario 2b) |
| 15-04-2027 [PROVISIONAL] | `/camisetas-de-futbol/seleccion-espanola/` (sección femenina) y `/camisetas-de-futbol/mujer/` | Mundial femenino 2027 (Brasil, junio-julio de 2027: **verificar fechas**) | TR: camisetas con pico junio-julio |
| 01-06-2027 | `/camisetas-de-futbol/`, `/balones-de-futbol/liga/` | Nuevas equipaciones y balón de la temporada 27/28 (TR: camisetas jun-jul) | Actualizar temporada en title |
| **01-07-2027** | Botas (hub, niños, sin cordones, césped artificial, multitacos, baratas, por menos de X €), espinilleras, guantes, guías de talla | Vuelta a los entrenamientos: pico de botas en agosto-septiembre (TR) | El refresco más importante del año en botas |
| 15-09-2027 | Hub de regalos, regalos por edad, calendario de adviento | Calendario de adviento (pico noviembre) y Navidad | El adviento empieza el 1 de diciembre: la búsqueda sube en octubre-noviembre |
| 15-10-2027 | `/botas-de-futbol/ofertas/` con bloque Black Friday | Black Friday ("botas de futbol black friday" 500, G) | Misma URL todos los años |
| Mundial 2026 | `/balones-de-futbol/balon-del-mundial/` y `/camisetas-de-futbol/seleccion-espanola/` | El evento ya pasó (junio-julio de 2026); la demanda de 2025-2026 está inflada por él | URL sin año para reutilizar en Eurocopa 2028 y Mundial 2030 (España es coanfitriona) |

---

## 6. Canibalización (riesgos y cómo se resuelven)

| # | Choque | Riesgo | Resolución |
| --- | --- | --- | --- |
| C1 | "botas de fútbol baratas" vs "por menos de 30 / 50 / 100 €" | Cuatro listas de botas baratas con productos solapados (lo que cuesta menos de 30 € también cuesta menos de 50 €) | `/baratas/` es el hub de precio: explica tramos y enlaza a las tres listas. Cada lista tiene su principal y **no usa "baratas" en title ni H1**. Contenido diferenciado por tramo: ≤30 € gama de entrada e infantil; ≤50 € gamas "Club/Play" de adulto; ≤100 € gama media ("botas de futbol gama media" 500 va a ≤100). Regla de selección: un producto aparece como **destacado** solo en el tramo más bajo que le corresponde; en los superiores puede salir en el listado, no en el top. Si Search Console muestra a `/baratas/` y `/por-menos-de-30-euros/` alternándose en la misma búsqueda, se fusiona ≤30 en `/baratas/` con 301 |
| C2 | "balón" vs "pelota" | Dos páginas para el mismo producto | Una sola: `/balones-de-futbol/`. "Pelota" en description, en un H2 ("¿Balón o pelota?") y en el texto. No se crea `/pelotas/` |
| C3 | "zapatillas fútbol sala" vs "bambas" vs "botas de fútbol sala" | El hub de botas podría competir por "botas de fútbol sala" | Todo a `/zapatillas-futbol-sala/`. El hub de botas no incluye sala en su listado ni en su title; tiene un bloque "¿Juegas en pista? Necesitas zapatillas de sala" con enlace. "Bambas de fútbol" sale en el texto de los dos hubs (AC: completa con sala y con botas) y no es principal de ninguno |
| C4 | `/botas-de-futbol/` vs `/botas-de-futbol/mejores/` | El hub con "Nuestra selección" podría competir por "mejores botas" | El hub apunta a la categoría ("botas de fútbol") y **no usa "mejores"** en title ni H1; su bloque se llama "Nuestra selección". El ranking editorial va en `/mejores/` |
| C5 | Niños vs sin cordones vs ≤30 € | Mucha oferta infantil en las tres | `/ninos/` principal "botas de fútbol para niños" con velcro como secundaria; "sin cordones niño" va a `/sin-cordones/` (que tiene sección niño y adulto); `/por-menos-de-30-euros/` no menciona niños en title. Enlaces cruzados con texto exacto de la principal de cada una |
| C6 | "espinilleras pequeñas" vs espinilleras de niño | "Pequeñas" puede ser talla infantil o la tendencia "mini" (adultos). Amazon las separa (research 4.4) | **[PROVISIONAL]** hasta revisar la SERP (Q10). Si la SERP muestra mini espinilleras: `/pequenas/` = mini y `/ninos/` = talla infantil, con enlace mutuo. Si muestra espinilleras infantiles: `/pequenas/` se fusiona en `/ninos/` (301) y "mini" queda como sección de `/espinilleras/` |
| C7 | Hub de regalos vs Navidad vs "futboleros/futbolistas" | Tres páginas para la misma búsqueda de diciembre | Una sola: `/regalos-de-futbol/` con title de temporada en noviembre-enero. No se crea `/regalos/navidad/` (cambio respecto al UX). "Regalos para futboleros" y "para futbolistas" son secundarias del hub |
| C8 | Regalos por presupuesto (5 URL del UX) | Páginas casi iguales a las de edad, sin búsqueda medida ("regalos de futbol baratos" 50) | Los tramos son **filtro** dentro de cada landing (noindex). Una sola página indexable `/regalos-de-futbol/baratos/` |
| C9 | Regalo de entrenador vs material de entrenamiento | Mismos productos (pizarras, conos) | Intenciones distintas (regalar vs equipar). La de regalo prioriza "detalle" y personalizados y enlaza a la de material; la de material no usa "regalo" en title |
| C10 | Guías de talla vs subcategorías por talla | "talla balón" informativa vs "balón talla 4" comercial | La guía responde "qué talla según edad y categoría" y enlaza a cada página; las páginas de talla no explican la tabla completa (resumen + enlace) |
| C11 | Guía de tacos vs páginas de superficie | "botas fg" vs "tacos fg" | Comercial ("botas fg", "botas multitacos", "botas ag") → subcategorías. Informativa ("tacos fg", "suela fg", "diferencia ag y fg", "para qué sirven multitacos") → guía |
| C12 | Balón del Mundial vs guía de balones de los Mundiales | "balón del mundial" | Comercial (2026 y versiones a la venta) → `/balon-del-mundial/`. Histórica ("balón mundial 2010", "todos los mundiales") → guía |
| C13 | Jugador vs línea de modelo vs ficha | "botas mbappe" vs "nike mercurial" vs "nike mercurial vapor 16 elite fg" | Jugador → `/jugadores/{j}/`; línea → `/botas-de-futbol/{marca-linea}/` (P2); modelo exacto → ficha. Cada nivel enlaza al siguiente |
| C14 | Selección española vs camisetas de mujer | "camiseta selección española femenina" | Va a `/seleccion-espanola/` (sección femenina). `/camisetas-de-futbol/mujer/` la enlaza y apunta a "camiseta fútbol mujer" y clubes femeninos |
| C15 | Mujer vs hub (sala y botas) | La subcategoría incluye unisex adulto (regla del UX) | Title y H1 con "mujer"; selección y texto propios (horma, tallas pequeñas de adulto) |
| C16 | Fichas de versiones (niño / adulto, FG / TF / sala) | Títulos casi iguales | Una ficha por versión con EAN distinto; el title incluye suela y público; bloque "Otras versiones". Tallas y colores nunca son URL |
| C17 | Páginas de entrada de portada vs hubs | `/para-ninos-y-ninas/` vs `/botas-de-futbol/ninos/` | Páginas de entrada en noindex, follow |

Registro de frases clave: hoja de cálculo (o tabla `seo_keywords` en Supabase) con una fila por
URL y mercado: principal, secundarias, rango, archivo, fecha. El panel interno debe **bloquear**
guardar una principal que ya use otra URL del mismo idioma.

---

## 7. Implementación (requisitos para ux, ui, architecture y dev)

### 7.1 Patrón de URL definitivo

| Regla | Valor |
| --- | --- |
| Idioma | Castellano en la raíz, sin prefijo. Otros idiomas: `/ca/`, `/gl/`, `/eu/` (D19) |
| Formato del slug | Minúsculas, guiones, sin tildes ni ñ (`ninos`, `pequenas`, `espanola`), sin palabras vacías salvo si forman parte del término (`botas-de-futbol`, `por-menos-de-30-euros`) |
| Barra final | Siempre (`/botas-de-futbol/`). La versión sin barra, en mayúsculas o con dobles barras redirige con **308/301** a la canónica. En Next.js: `trailingSlash: true` |
| Hubs (nivel 1) | Slug = palabra clave principal: `/botas-de-futbol/`, `/zapatillas-futbol-sala/`, `/balones-de-futbol/`, `/guantes-de-portero/`, `/espinilleras/`, `/camisetas-de-futbol/`, `/ropa-de-futbol/`, `/regalos-de-futbol/`, `/material-de-entrenamiento/`, `/porterias-de-futbol/`, `/material-de-arbitro/`, `/guias/` |
| Subcategorías y colecciones (nivel 2) | Slug = solo el modificador: `/botas-de-futbol/cesped-artificial/`, `/regalos-de-futbol/ninos-8-a-10-anos/`, `/balones-de-futbol/talla-4/` |
| Nivel 3 (único caso) | Jugadores: `/botas-de-futbol/jugadores/{jugador}/`, `/camisetas-de-futbol/jugadores/{jugador}/` |
| Profundidad máxima | 3 segmentos. Nada más profundo |
| Fichas | `/producto/{slug}/`, **una sola URL** por producto, independiente de categorías y colecciones (D3). Slug `{marca}-{modelo}-{version}-{suela}-{publico}`; estable: si cambia el nombre, el slug antiguo redirige con 301 |
| Guías | `/guias/{slug}/` |
| Slugs reservados | Bajo cada hub, los segmentos `jugadores`, `mejores`, `mas-vendidas`, `baratas`, `ofertas`, `ninos`, `mujer`, `hombre`, marcas y líneas forman una lista de slugs reservados en la base de datos: el panel no deja crear una colección con un slug que ya existe en ese hub |
| Fechas en la URL | Nunca (ni año ni temporada). El año va en title y texto |
| Mayúsculas de marca | En la URL nunca; en title y H1 sí ("adidas" en minúscula como escribe la marca, "Nike", "Puma") |

### 7.2 Filtros, parámetros y paginación

| Caso | Ejemplo | Tratamiento |
| --- | --- | --- |
| Filtros | `?publico=nina&superficie=ag&cierre=velcro&precio=30&marca=adidas&talla=33` | `noindex, follow`; los controles de filtro son botones o casillas que actualizan la URL por JavaScript (**no** enlaces `<a href>` rastreables), para que Google no rastree combinaciones. Sin `rel=canonical` hacia otra URL (no mezclar señales con noindex) |
| Filtro que coincide con una colección | `/botas-de-futbol/?precio=30` | Se muestra el enlace rastreable "Ver la selección: Botas por menos de 30 €" (UX 3.4). La colección es la URL indexable |
| Orden | `?orden=precio` | Igual que filtros |
| Paginación | `?pagina=2` | Indexable, `canonical` a sí misma (no a la página 1), enlaces `<a href>` rastreables a páginas anterior/siguiente, title con " – página 2", fuera del sitemap. Preferible listas cortas: 24 productos por página |
| Campañas | `?utm_*`, `?ref=` | Canonical a la URL limpia; nunca en enlaces internos |
| Búsqueda interna | `/buscar?q=` | `noindex` + `Disallow` en robots.txt |
| Comparador y resultado del asistente | `/comparar?ids=`, `/encuentra-tu-bota/resultado` | `noindex`; comparador también `Disallow` |
| Enlaces de salida a tienda | `/ir/{oferta}` (redirección interna recomendada) o enlace directo | `rel="sponsored nofollow"`, pestaña nueva avisada (D8); `/ir/` con `Disallow` y `X-Robots-Tag: noindex` |
| Previews de Vercel | `*.vercel.app` y ramas | `X-Robots-Tag: noindex` en todo dominio que no sea el de producción |

### 7.3 Indexación: qué se indexa y qué no

| Tipo | Indexable si… | Si no cumple |
| --- | --- | --- |
| Hub y subcategoría estable | Siempre que tenga texto propio (5.1) y ≥ 6 productos activos | Con menos: se mantiene publicada e indexable si el texto aporta (criterio y guía); si queda en 0 productos más de 30 días, `noindex, follow` hasta que vuelva |
| Colección por reglas (precio, más vendidas, regalos) | ≥ **5** productos que cumplen la regla + criterio visible + fecha | Publicable con 3-4 (mínimo del UX, E11) pero `noindex, follow`. Con < 3, no se publica (UX). Si una colección publicada baja de 3 durante más de 30 días: `noindex`, nunca 404 |
| Estacionales | Todo el año (URL estable) | Fuera de temporada, texto "vuelve en…" y selección del año anterior **sin precio caducado**; nunca se borran |
| Página de jugador | Fuente fechada de qué bota lleva + ≥ 3 productos (versión adulto, niño o alternativa) | `noindex` hasta tener fuente |
| Ficha | Texto propio (veredicto, para quién sí/no, mínimo ~80 palabras) **y** al menos una oferta activa o el botón de Amazon | Las "fichas básicas" que publica el importador sin texto propio van en `noindex, follow` hasta que se completen. Evita cientos de páginas iguales a las de otros afiliados con la misma descripción del feed |
| Ficha sin ofertas (E6b, E9) | Sigue indexable hasta 90 días (decisión del UX) | A los 90 días: 301 al sucesor si existe; si no, a su categoría principal |
| Guías, cómo elegimos, quiénes somos, afiliación | Siempre | - |
| Entrada de portada, más vendidos (índice), legales salvo afiliación, newsletter, cuenta | Nunca (`noindex, follow`) | - |
| Idiomas distintos del castellano | Solo páginas traducidas y revisadas | Ver 7.5 |

`canonical` absoluto y a sí misma en toda página indexable; nunca hacia otra página salvo
duplicados técnicos (mayúsculas, parámetros de campaña).

### 7.4 Metadatos: plantillas

Límites: title ≤ 60 caracteres (incluido " | ALPIE"); description 120-155. Si el title generado
supera el límite, se quita primero el complemento (después de los dos puntos), nunca la
palabra clave ni la marca. Todos los campos son **editables en el panel** con la plantilla como
valor por defecto.

| Tipo | Title | Meta description |
| --- | --- | --- |
| Portada | `ALPIE, cortita y al pie: material de fútbol con criterio` | Botas, balones, guantes y regalos de fútbol elegidos con criterio para familias y jugadores. Precios de varias tiendas con fecha. |
| Hub | `{Principal}: {complemento} \| ALPIE` | `{Qué resuelve en 1 frase}. {Nº} modelos de {Nº tiendas} tiendas con precio comprobado y consejos para acertar.` |
| Subcategoría | `{Principal}: {para quién / qué mirar} \| ALPIE` | `{Criterio corto}. Te explicamos qué mirar y comparamos precios en varias tiendas.` |
| Lista de precio | `Las {N} mejores {producto} por menos de {X} € \| ALPIE` ({N} = recuento real, E11) | `Selección actualizada el {dd/mm/aaaa}: {N} {producto} por menos de {X} € con el motivo de cada una y el precio por tienda.` |
| Ranking | `Mejores {producto} {año}: {criterio} \| ALPIE` (el año solo si la lista se ha revisado ese año) | igual al anterior |
| Más vendidas | `{Producto} más vendidas en {fuente} ({mes} {año}) \| ALPIE` | Indica fuente y fecha |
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
| Slugs | **Traducidos** en categorías, colecciones y guías (`/ca/botes-de-futbol/gespa-artificial/`, `/ca/pilotes-de-futbol/`). En fichas se traduce el prefijo y se mantiene el slug del producto (`/ca/producte/adidas-predator-club-fg-mg-nino/` → el sufijo de público sí se traduce si el equipo lo prefiere; decidirlo una vez) |
| Modelo de datos | Cada página tiene un identificador común y una fila por idioma (slug, title, description, H1, textos, estado de revisión). El mapa hreflang se genera de esa tabla |
| hreflang | En el `<head>` de cada versión: todas las versiones existentes **incluida ella misma**, recíprocas, con `es-ES`, `ca-ES`, `gl-ES`, `eu-ES` y `x-default` → versión en castellano. Mientras solo exista castellano, no hace falta hreflang (se puede emitir `es-ES` + `x-default` a sí misma sin efecto negativo). Una sola fuente de hreflang (HTML **o** sitemap, no las dos con datos distintos); recomendación: HTML |
| Si falta la traducción | La página **no existe** en ese idioma (404 normal si alguien escribe la URL): no se sirve castellano bajo `/ca/`, no se emite hreflang hacia ella, y el selector de idioma en esa página lleva a la portada del idioma o se oculta (selector solo con idiomas completos, D19) |
| Publicación | Por bloques completos (UX: "no ofrecer catalán a medias"): por ejemplo, primero catalán con regalos, camisetas y balones de club (research 6: la demanda en catalán está en clubes, "samarreta del barça", "pilota… del barça"), después el resto |
| Traducción | Localización, no traducción literal: vocabulario medido en cada idioma (`botes`, `pilota`, `canyelleres`, `guants de porter`, `samarreta`). Traducción automática permitida como borrador; publicación con revisión humana (textos en nombre de la marca, CLAUDE.md) |
| Palabras clave por idioma | Lista propia por idioma medida en su Google (Keyword Planner con idioma catalán; para gallego y euskera, comprobar si Keyword Planner los ofrece; si no, Search Console tras publicar). Nunca reutilizar los rangos del castellano |
| Sitemaps | Uno por idioma dentro del índice |
| Datos estructurados | `inLanguage` en WebPage y Article; Organization única para todos los idiomas |

### 7.6 Datos estructurados (JSON-LD, generado en servidor)

| Tipo de página | Tipos schema.org | Contenido obligatorio | Restricciones |
| --- | --- | --- | --- |
| Portada | `WebSite` + `Organization` | WebSite: `name: "ALPIE"`, `alternateName: ["Cortita y al pie", "cortitayalpie.com"]`, `url`, `inLanguage`, `potentialAction` SearchAction hacia `/buscar?q={search_term_string}` (opcional: Google retiró en 2024 el cuadro de búsqueda en resultados; no aporta rich result pero no molesta). Organization: `name`, `alternateName`, `url`, `logo` (≥112×112, fondo visible), `slogan: "Cortita y al pie"`, `sameAs` (perfiles sociales reales), `contactPoint` o `email` | El `name` del WebSite debe coincidir con el title de portada y `og:site_name` (sección 9) |
| Todas salvo portada | `BreadcrumbList` | Miga de la **categoría principal** (D3), igual a la visible | - |
| Hub, subcategoría, colección, regalo | `CollectionPage` + `ItemList` | `ItemList` con `ListItem` (`position`, `url` de la ficha, `name`) en el orden visible; `numberOfItems` real | Sin `Product` completo dentro del listado al lanzar. **P2 [PROVISIONAL]**: Google tiene en el Espacio Económico Europeo (España incluida) carruseles en beta para listas de productos con `ItemList` + `Product` completo; probarlo en listas "por menos de X €" tras revisar la documentación vigente |
| Ranking "mejores" / "por menos de X €" | `ItemList` (como arriba) + `Article` si tiene autoría y fecha visibles | `dateModified` = fecha visible de actualización | - |
| Ficha | `Product` + `AggregateOffer` (o `Offer` si solo hay una tienda con precio) | `name`, `brand` (`Brand`), `gtin13` (EAN del feed), `sku` si existe, `image` (URL del feed), `description` **propia**, `offers`: `lowPrice`, `highPrice`, `priceCurrency: EUR`, `offerCount` (solo ofertas con precio), `availability` | Precio igual al visible en ese momento (se regenera con cada importación). **Amazon sin precio** (fase SiteStripe, decisión A2) **no entra** en `offers` ni en `offerCount`; si la única oferta es Amazon, el Product va sin `offers` (no habrá rich result de precio; correcto). `priceValidUntil` **no se inventa**: se omite. La fecha y hora de comprobación va visible en la página (no hay propiedad schema para ella) |
| Ficha con valoración editorial | `Review` dentro de `Product` | Solo si la página muestra una puntuación editorial de ALPIE con criterio publicado; `author` = Organization ALPIE (o persona, Q9) | **Nunca `AggregateRating`** al lanzar: no hay opiniones de usuarios en ALPIE. **Nunca** copiar valoraciones ni número de reseñas de Amazon o de tiendas a los datos estructurados (Google lo considera marcado engañoso). `AggregateRating` solo en fase 3, con opiniones propias y el aviso Ómnibus del UX (9.3) |
| Guía | `Article` (o `BlogPosting`) | `headline`, `author`, `publisher` (Organization), `datePublished`, `dateModified`, `image` (OG propia), `inLanguage` | Autor real; si es la organización, "Equipo ALPIE" (Q9) |
| FAQ visibles (hubs, guías) | `FAQPage` | Solo preguntas y respuestas visibles en la página | Desde 2023 Google solo muestra el rich result de FAQ a webs oficiales y de salud: aquí **no dará rich result**; se mantiene porque describe el contenido y es barato. Nunca FAQ ocultas |
| Página de jugador | `CollectionPage` + `ItemList` + `BreadcrumbList`; opcional `about` → `Person` con `name` y `sameAs` a su Wikipedia | - | Sin fotos del jugador (no hay derechos) |
| Cómo elegimos / quiénes somos | `AboutPage` + `Organization` | - | No revelar número de personas del equipo (CLAUDE.md) |

Validación: Rich Results Test y Schema Markup Validator en el QA del paso 15; informe de
"Fragmentos de producto" y "Rutas de exploración" en Search Console tras publicar.

### 7.7 Enlazado interno

1. **Menú** (UX 3.4): Regalos · Botas · Sala · Balones · Porteros · Espinilleras · Entrenador y
   árbitro · Más (porterías, ropa, camisetas) · Guías. Enlaces a los hubs con su principal como
   texto o etiqueta corta equivalente ("Botas" → `/botas-de-futbol/`).
2. **Hub → hijos**: cada hub enlaza a todas sus subcategorías y colecciones indexables con el
   texto de su principal ("Botas para césped artificial", "Las mejores botas por menos de 30 €").
3. **Hijos → hub y laterales**: miga de pan + bloque lateral fijo (UX 3.4): por edad ↔ por
   presupuesto ↔ por superficie ↔ guía de talla ↔ regalos de esa edad.
4. **Ficha → colecciones**: bloque "**También está en**" con las colecciones a las que pertenece
   (texto = principal de cada colección), "Otras versiones" y "Alternativas más baratas".
5. **Guía ↔ categoría**: cada guía enlaza en el primer párrafo útil a su página comercial con su
   principal como texto; cada categoría enlaza a su guía ("¿Qué talla de balón necesita?").
6. **Regalos ↔ producto**: las landings de regalo enlazan a fichas y a la subcategoría útil
   (espinilleras personalizadas, balón talla 4…), y las subcategorías regalables enlazan a la
   landing de regalo de su edad.
7. **Jugador → línea → fichas**: la página del jugador enlaza a la línea (P2) y a las fichas
   adulto / niño.
8. **Portada**: enlaces a los 9 hubs, a 4-6 colecciones de temporada (bloque estacional del UX) y
   a guías de talla. Nada de nubes de enlaces en el pie.
9. **Sin huérfanas**: toda URL indexable recibe al menos 3 enlaces internos rastreables; el QA del
   paso 15 lo comprueba con un rastreo.
10. Enlaces internos sin UTM, sin `nofollow`, siempre a la URL canónica con barra final.
11. Enlaces a tienda: `rel="sponsored nofollow"`; nunca cuentan como enlazado interno.

### 7.8 Sitemap y robots

**Sitemaps** (generados desde la base de datos en cada publicación o importación):
- `/sitemap.xml` (índice) → `sitemap-paginas.xml` (portada, hubs, subcategorías, colecciones,
  regalos, jugadores), `sitemap-guias.xml`, `sitemap-productos.xml` (troceado cada 10.000) y, más
  adelante, uno por idioma.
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
- Sin bloqueos específicos para rastreadores de IA (Googlebot, Bingbot, GPTBot, OAI-SearchBot,
  ChatGPT-User, ClaudeBot, PerplexityBot, Google-Extended): aparecer en respuestas de asistentes
  ayuda a marca y tráfico (Q13).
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
2. **Etiquetado**: en la hoja del mapa, cada URL con tipo (hub, subcategoría, lista, regalo,
   jugador, guía, ficha) y grupo (botas, sala, balones…). Exportación mensual de Search Console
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
