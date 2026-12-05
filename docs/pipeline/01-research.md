# ALPIE: research v2 (paso 1 del pipeline)

Fecha de consulta de todas las fuentes: **05-12-2026**. Autor: research-agent. Estado: **propuesta
pendiente de validación**. Consumido por: ux-agent, qa-agent [definition].

Regla aplicada en esta versión: cada dato lleva su fuente (URL). Lo que no se ha podido
verificar no aparece como supuesto, sino en la sección 13 "Preguntas y pendientes".

---

## 0. Cambios respecto a la v1

| Tema | v1 | v2 |
| --- | --- | --- |
| Alcance | Solo botas | Todo el material de fútbol: botas, zapatillas de sala, ropa, balones, guantes de portero, espinilleras, material de entrenador, arbitraje, porterías, regalos |
| Método | Solo buscador (WebFetch bloqueado) | Lectura directa de páginas (curl) en los hosts permitidos, autocompletar de Google en es/ca/gl/eu, Google Trends por script (sí funcionó), "Los más vendidos" de Amazon.es, Chollometro, YouTube |
| Supuestos | Varios [SUPUESTO] y [ESTIMACIÓN CUALITATIVA] | Eliminados. Lo no verificado pasa a "Preguntas y pendientes" |
| Datos de mercado de la v1 (licencias RFEF, licencias femeninas, coste de equipar a un niño, estudio Consumer.es) | Citados | **No se han vuelto a verificar** (sus dominios no están permitidos). Pasan a pendientes (P10) |
| Talla | Fuera del asistente "por supuesto" | Decisión del equipo: va **después** del asistente (ficha o paso posterior) |
| Imágenes | Sin regla | Solo de feeds de afiliación y servidas por Amazon. No se propone copiar fotos |
| Idiomas | "Castellano + catalán primero" como recomendación | Decisión del equipo: castellano al lanzar; catalán, gallego y euskera después según demanda. La v2 aporta evidencia de demanda (sección 6) |
| Objetivos | Ingresos por afiliación | Tráfico orgánico, marca y ventas de afiliación |
| Boceto | Centrado en el asistente de botas | Arquitectura por nichos (landings de categoría, de intención y de regalo) con el asistente como una herramienta más |

---

## 1. Problema

Quien compra material de fútbol en España tiene dos tipos de necesidad. La primera es
**técnica**: acertar con la suela según el campo, la talla del balón según la categoría, la
talla de los guantes de portero o el tipo de espinillera. El autocompletar de Google lo muestra:
"balon de futbol talla 5 / 4 / 3", "talla de guantes de portero", "botas de futbol para que
sirven multitacos", "cuanto mide una porteria de futbol" (secciones 5 y 6). La segunda es de
**regalo y presupuesto**: "regalos de futbol para niños de 8 / 10 / 11 / 12 años", "regalo
para entrenador de futbol", "botas de futbol por menos de 30 / 50 / 100 euros".

La oferta que se ha podido verificar responde a esto de forma parcial. Las tiendas (Fútbol
Emotion, Goalinn/Tradeinn) organizan por tipo de producto y recomiendan su catálogo; la
categoría de regalos de Fútbol Emotion es un listado por tipo de producto (botas, fans,
futsal, guantes…) sin segmentar por edad ni por quién recibe el regalo. Los medios con
afiliación (Hola, Compradicción, El Independiente) publican listas estáticas con precio a una
fecha, a veces sin actualizar desde 2024. Ningún sitio verificado combina criterio para
elegir, nichos por edad o perfil y precio actualizado de varias tiendas.

Para ALPIE el problema es: **cómo captar búsquedas de nicho (por producto, edad, presupuesto,
perfil y ocasión), responderlas con criterio claro y llevar a una oferta fiable de afiliación**,
empezando por los productos con más demanda y más ventas demostradas.

---

## 2. Contexto

### 2.1 Negocio
- Objetivos (CLAUDE.md): tráfico orgánico, marca y ventas de afiliación. Prioridad: marca y
  confianza antes que volumen.
- Condición: las redes exigen web publicada con contenido antes del alta (CLAUDE.md).
- Métrica de éxito: **no definida por el equipo** (pendiente P1).

### 2.2 Mercado (con fuente)
- Demanda estacional verificada en Google Trends (España, 05-12-2021 a 05-12-2026, ver 5.2):
  botas con pico en **agosto-septiembre** y **diciembre**; regalos con pico en **diciembre**,
  segundo en **noviembre** y **mayo**; camisetas en **junio-julio**; guantes de portero,
  espinilleras, balones y zapatillas de sala con pico en **diciembre**.
- Interés por "botas de futbol" por comunidad (Trends, mismo periodo): Región de Murcia 100,
  País Vasco 97, Galicia 94, Asturias 86, Andalucía 86 … Cataluña 68, Comunidad de Madrid 55.
  Fuente: https://trends.google.com/trends/explore?geo=ES&q=botas%20de%20futbol&date=today%205-y
- Lo más vendido en Amazon.es por categoría de fútbol: sección 4.

### 2.3 Usuarios (perfiles con la evidencia de búsqueda que los respalda)

No hay investigación con usuarios. Los perfiles se apoyan solo en búsquedas reales del
autocompletar (sección 5) y en lo que venden las tiendas. Cómo deciden queda pendiente de
validar (P2).

| Perfil | Qué busca (autocompletar de Google, hl=es) | Productos ligados | Momento (Trends) |
| --- | --- | --- | --- |
| **Familia de fútbol base** | "botas de futbol niño multitacos", "botas de futbol niño sin cordones", "botas de futbol niño talla 26 / 30 / 27…", "botas de fútbol para niños de 10 / 8 / 9 años", "espinilleras niño 6 / 5 / 8 años", "balon futbol niño 5 años", "guantes de portero niño 4 años", "zapatillas futbol sala niño" | Botas y zapatillas infantiles, espinilleras, guantes, balón por talla | Agosto-septiembre (inicio de temporada) y diciembre |
| **Jugadora** y familias de niñas | "botas de futbol niña sin cordones / rosas / multitacos", "botas de futbol mujer cesped artificial / baratas / ag", "zapatillas futbol sala niña velcro", "top deportivo futbol mujer", "crop top futbol mujer", "top para jugar futbol mujer", "camiseta futbol mujer" | Botas, zapatillas de sala, tops, camisetas | Sin estacionalidad propia medible: "botas de futbol mujer" tiene interés relativo 0,1 frente a 43,5 de "botas de futbol" |
| **Jugador/a amateur adulto** | "mejores botas de futbol para pie ancho", "… para fascitis plantar", "botas de futbol baratas gama alta", "mejores botas de futbol para delanteros", "botas de futbol para mediocentros / extremos / porteros", "zapatillas futbol sala hombre" | Botas, zapatillas sala, guantes | Agosto-septiembre y diciembre |
| **Entrenador/a** | "pizarra tactica futbol 7 / 11 / sala", "pizarra entrenador futbol personalizada / grande / digital", "material entrenamiento futbol niños / barato", "petos de futbol niños", "escalera de agilidad", "cronometro entrenador futbol", "libreta entrenador futbol", "porterias futbol niños / plegable" | Pizarras, conos, petos, escaleras, porterías, silbatos, balones | "pizarra tactica futbol" con pico en mayo-junio (interés muy bajo, 0,4 sobre 34,7 de guantes) |
| **Árbitro** | "silbato arbitro profesional / fox 40", "silbato fox 40 classic / sonik blast", "tarjetas arbitro futbol / rfef", "camiseta arbitro futbol", "material para arbitro de futbol" | Silbatos, tarjetas, camisetas | Interés muy bajo en Trends (0,1 sobre 34,7 de guantes) |
| **Quien regala** (familia, pareja, equipo) | "regalos de futbol para niños de 5…12 años", "regalos de futbol para hombre / para mi novio / para adolescentes", "regalos para niñas futboleras", "regalo para jugadora de futbol", "regalo para entrenador de futbol (de niños / personalizado)", "regalo para un arbitro de futbol", "regalo comunion futbol", "regalo dia del padre futbol", "calendario de adviento futbol" | Balón (personalizado, del Mundial), espinilleras personalizadas, camisetas de jugador, porterías plegables, futbolín, pizarras, LEGO de fútbol | Diciembre (pico), noviembre, mayo |

---

## 3. Competidores verificados

Lectura directa el 05-12-2026 salvo donde se indica. "No accesible" = el host devolvió error
y no se ha supuesto nada sobre su contenido.

| Sitio | URL consultada | Tipo | Lo observado en la página | Fuerte en | Débil en |
| --- | --- | --- | --- | --- | --- |
| **Fútbol Emotion** | https://www.futbolemotion.com/es | Tienda especialista + blog + YouTube | Menú con categorías por tipo de suela (AG, FG, MG, SG, Turf), niños (AG, FG, turf, sin cordones), **por jugador** (Lamine Yamal, Mbappé, Vinicius, Messi, Haaland, Nico Williams…), guantes por corte, agarre y terreno, balones por talla (fútbol 11 talla 5, fútbol 7, futsal) y por competición, calcetines con y sin grip, mujer (equipaciones, guantes), material de entrenamiento. Banner de vídeo "Las MEJORES BOTAS de fútbol de 2025: la más usada, la más vendida y el TOP 3" | Profundidad de catálogo y taxonomía; vídeo propio | Solo su stock; no compara precios |
| Fútbol Emotion, regalos | https://www.futbolemotion.com/es/categoria/regalos-navidad | Categoría | "Regala fútbol esta Navidad", tarjeta regalo de 50 € y 100 €, pestañas por tipo (Botas, Fans, Futsal, Guantes, Niños, Turf, Balones, Training, Mochilas); productos visibles: botas gama alta en Cyber Week (Predator Elite FT FG 209,99 €, Mercurial Vapor 17 Elite 188,99 €…) | Tarjeta regalo | Sin segmentar por edad, perfil ni presupuesto; los primeros productos son de más de 100 € |
| Fútbol Emotion, regalos < 80 € | https://www.futbolemotion.com/es/categoria/regalos-futbol-80-euros | Categoría | H1 "Regalos 80€"; productos: botas Turf/FG, guantes, pantalones | Corte por presupuesto | Un solo tramo; mezcla de productos sin criterio por receptor |
| Fútbol Emotion, blog regalo entrenador | https://www.futbolemotion.com/es/blogs/de-bota-negra/que-regalarle-a-un-entrenador | Artículo (23-06-2024) | Recomienda libreta, pizarra magnética (24,99 €), pack de 50 conos (18,99 €), silbato (2,99 €) y botas (Copa Mundial) | Valida el nicho entrenador | Artículo breve, de 2024, solo productos propios |
| Fútbol Emotion, gama baja | https://www.futbolemotion.com/es/blogs/de-bota-negra/las-mejores-botas-de-futbol-de-gama-baja | Artículo | Top 5 con modelos como X Ghosted.3 y Copa Sense .3 | - | Modelos de generaciones antiguas aún publicados |
| **Amazon.es** | https://www.amazon.es/gp/bestsellers/sports/2928501031/ | Marketplace | Rankings "Los más vendidos" por subcategoría de fútbol (detalle en sección 4) | Señal de ventas pública y horaria; reseñas | No orienta; muchas marcas blancas |
| **Goalinn (Tradeinn)** | https://www.tradeinn.com/goalinn/es | Tienda online | H1 "Tienda de fútbol"; enlaces a "Más vendidos", "Navidad", "Black Friday", "Ofertas" | Sección "Más vendidos" | El listado de "Más vendidos" (https://www.tradeinn.com/goalinn/es/mas_vendido) se carga con JavaScript y no se pudo leer |
| **Chollometro** | https://www.chollometro.com/categorias/botas-de-futbol | Comunidad de ofertas | Título "Botas de fútbol ⇒ Ofertas diciembre 2026". Chollos más votados (temperatura): Joma Toledo Jr Turf niño 5,49 € (Deporte-Outlet, 2.891°), Munich Debut 27,50 € (1.927°), Mizuno Morelia Club AG 22 € (1.181°), Kipsta Viralto III FG niño 10,99 € (Decathlon, 113°), adidas Club Turf 29,95 € (Amazon, 145°) | Precio actual y señal social | Sin recomendación por perfil; ofertas efímeras |
| **Compradicción** (Webedia) | https://www.compradiccion.com/guia-de-compras/mejores-botas-futbol | Guía de compra con afiliación | datePublished 30-09-2026. H2: siglas AG/MG/IC/FG/SG/TF, "Nuestra selección de un vistazo", por superficie, fútbol sala, niños y niñas. Enlaces "PVP en Decathlon / Nike / Sprinter" y aviso "Obtenemos comisión por estos enlaces" | Estructura por superficie; aviso de afiliación | Una sola guía generalista; precio con "puede variar" |
| **Hola.com Selección** | https://www.hola.com/seleccion/20250901848401/botas-futbol-ninios-menos-30-euros/ | Medio con afiliación | "Las 7 botas de fútbol para niños por menos de 30€" (01-09-2025, sin actualizar). Cada producto con etiqueta de motivo ("Con velcro y suela flexible", "Las más económicas", "Las mejores para césped artificial"). Aviso "¡HOLA! puede recibir una comisión" | Intención familia + presupuesto; etiqueta de motivo por producto | Sin fecha nueva; mezcla marcas blancas de Amazon |
| Hola.com, regalos por edad | https://www.hola.com/seleccion/20231215245231/regalos-ninos-entre-11-y-12/ | Medio con afiliación | "Las 10 mejores ideas de regalos para niños de 11 y 12 años" (publicado 15-12-2023, actualizado 10-12-2025). Ningún producto de fútbol entre los 10 | Formato "regalo por edad" que se actualiza cada Navidad | No cubre el nicho fútbol |
| **El Independiente** "De tiendas" | https://www.elindependiente.com/de-tiendas/2024/08/21/botas-futbol/ | Medio con afiliación | "Las 10 mejores botas de fútbol del 2024" (21-08-2024, sin actualizar). Modelos como X Speedportal.4, Mercurial Vapor 15 | Autoridad de medio | Modelos descatalogados; sin actualizar |
| **Footy Headlines ES** | https://www.footyheadlines.com/es/ | Medio de noticias | Titulares de filtraciones de camisetas 27-28 (Real Madrid, Barça, Valencia, Boca) | Novedad, fans de camisetas | No orientado a compra ni fútbol base |
| **footballboots.co.uk** (referencia UK) | https://www.footballboots.co.uk/ | Comparador independiente | H1 "Independent Football Boot Experts"; bloques "Start Here: Pick the Path That Fits You", por posición, por superficie, botas de jugadores, "Find Cheap Boots"; dateModified 19-11-2026 | Modelo de sitio independiente con caminos por perfil | Mercado británico, solo botas |
| YouTube (castellano) | ver sección 7 | Vídeo | Fútbol Emotion y canales latinoamericanos dominan las búsquedas de botas | - | - |
| **Decathlon** | https://www.decathlon.es/es/deportes/futbol | Tienda | **No accesible**: HTTP 403 con desafío "Just a moment..." (curl) y ENOTFOUND (WebFetch) | - | - |
| **El Corte Inglés** | https://www.elcorteingles.es/deportes/futbol/ | Tienda | **No accesible**: HTTP 403 | - | - |
| **Sprinter** | https://www.sprinter.es/ | Tienda | Redirige (301) a https://www.sprintersports.com/, dominio no permitido. **No leído** | - | - |

Resultados de buscador (WebSearch, no Google España; solo título y URL, páginas no leídas
salvo las de la tabla): para "regalos de fútbol para niños de 12 años" aparecen Diez Minutos
(https://www.diezminutos.es/maternidad/ninos/g45751155/regalos-de-futbol-ninos/), Hola (regalos
11-12 años), Fútbol Emotion (https://www.futbolemotion.com/es/categoria/bebe), Nike
(https://www.nike.com/es/a/regalos-para-futbolistas) y Comuniate. Para "regalos para entrenador
de fútbol" aparecen Fútbol Emotion (varios artículos de regalo) y medios latinoamericanos. Las
SERP reales de Google España no se pudieron obtener (pendiente P5).

---

## 4. Productos y categorías más vendidos (evidencia)

Fuente principal: "Los más vendidos" de Amazon.es, consultados el **05-12-2026** (Amazon
indica que se actualizan cada hora; es una foto de un día de diciembre, en plena campaña de
Navidad, no una media anual). Formato: posición, producto, precio mostrado si lo había,
valoración media y número de valoraciones.

### 4.1 Botas de fútbol — https://www.amazon.es/gp/bestsellers/sports/2928840031/
1. adidas Predator Club (lengüeta plegable, FG/MG), 4,4 (455)
2. adidas Club Turf, 4,0 (180)
3. adidas Predator Club FG/MG niños, 24,79 €, 4,6 (890)
4. adidas Predator Club niños, 38,83 €, 4,6 (216)
5. PiDaGlobal botas niño tacos bajos césped artificial (marca blanca), 4,0 (372)
6. Puma Truco IV, 33,05 €
7. adidas F50 Hyperfast Club FG/MG, 49,59 €, 4,4 (189)
8. adidas F50 Messi Club niños, 34,26 €, 4,6 (143)
También en el top 30: F50 Club FG/MG 49,50 € (1.674 valoraciones), Puma Future 9 Play y Ultra 7
Play/Match Jr (27-30 €), JOGA multitaco niño sin cordones, Copa Pure IV Club.

**Lectura**: lo que más se vende en Amazon son botas de **gama de entrada** ("Club" en adidas,
"Play" en Puma) y muchas **infantiles**. Precios visibles entre 24,79 € y 58,88 €.

### 4.2 Zapatillas de fútbol sala — https://www.amazon.es/gp/bestsellers/sports/2928827031/
adidas F50 Hyperfast Club Indoor (32,64 €), varias Joma (Top Flex, infantiles 27-38 a 28,93 €),
Munich One 76, Puma Truco IV, adidas Predator Club Indoor niños. Joma ocupa 7 de los 12 primeros.

### 4.3 Balones — https://www.amazon.es/gp/bestsellers/sports/2928828031/
1. Balón UEFA Champions League talla 5 (Hy-Pro, licencia), 16,53 €, 3,7 (2.563)
2. adidas Starlancer Club, 9,91 €, 4,5 (4.961)
3. Puma Stellar Play LaLiga 26/27, 13,83 €
4. adidas Real Madrid Home Club, 16,11 €
Después: balón de playa, Champions 26/27, Tango Glider, balón **personalizado** (Wanapix, "Regalo
original"), balón con licencia Marvel, balón LED, balón del Mundial 2026 (Trionda League).
Página 2: SenseBall con app, Skill Ball con arnés, Mitre Impel (13.166 valoraciones).

### 4.4 Espinilleras — https://www.amazon.es/gp/bestsellers/sports/2928832031/
1. Oxum Sport espinilleras **personalizadas** con foto, número y nombre, 4,7 (1.274)
2. Espinilleras niño, 2 pares, 4,4 (369)
3. **Mini espinilleras** pequeñas, 4,4 (967)
Después: más infantiles, más mini espinilleras, más personalizadas, sujeta espinilleras, adidas F50
Training 12,39 €.
Coincide con Trends: "mini espinilleras" +1.100 % y "espinilleras pequeñas" +700 % entre las
búsquedas en aumento (sección 5.2).

### 4.5 Guantes de portero — https://www.amazon.es/gp/bestsellers/sports/2928833031/
Los 15 primeros son casi todos **infantiles o juveniles**: BEAST RAGE niños (3.300), khanna,
Reusch niños 12,93 € (2.535), Keeperking talla 4-7 (2.293), EFAH Sports niños (8.992), Real
Madrid niños, Rinat Kratos Turf juvenil 22,31 €.

### 4.6 Material para entrenadores y árbitros — https://www.amazon.es/gp/bestsellers/sports/2928835031/
1. CREADY pizarra entrenador de fútbol (carpeta táctica), 4,4 (277)
2. Pack de 4 silbatos con cordón, 4,3 (75)
3. CREADY pizarra, anunciada como "Regalos para entrenadores", 4,3 (411)
4. Hipat 2 silbatos de acero, 4,5 (12.714)
5. Pizarra magnética fútbol, grande, 4,5 (311)
Después: pizarra de fútbol sala, más silbatos (Fox 40 Classic CMG, 6.391), silbato personalizado
grabado, juego de árbitro con tarjetas, silbato electrónico.

### 4.7 Equipamiento para entrenar y jugar — https://www.amazon.es/gp/bestsellers/sports/2928831031/
1. REGALUKOS cinturón de entrenamiento (patadas), 4,4 (363)
2. Kick Throw Trainer (entrenar solo), 4,4 (821)
3. Petos de fútbol niños/adultos, 4,3 (622)
4. Escalera de agilidad 6 m (kit), 4,6 (624)
5. Set de entrenamiento Wayout
Después: **conos** (20 y 50 piezas), escaleras con conos, alfombra de entrenamiento con app,
Global Park Kick Throw Trainer (8.579).

### 4.8 Porterías — https://www.amazon.es/gp/bestsellers/sports/2928836031/
Todas las primeras son **plegables o pop-up para niños y jardín**: Wayout con balón, Happy Jump
pop-up 25,82 € (1.906), Umbro jardín 23,67 € (1.168), Yimore 120×80×80, ColorBaby 27,26 €,
Hudora Hornet 22,72 € (1.402).

### 4.9 Ropa de fútbol — https://www.amazon.es/gp/bestsellers/sports/2928838031/
La categoría está dominada por **ropa deportiva genérica**: Joma camiseta manga corta 4,12 €
(27.263), Joma pantalón largo 12,36 €, Under Armour HG Armour (18.911), chándal Joma 25,61 €.
No aparece ropa específica de fútbol femenino en los 15 primeros.

### 4.10 Productos para fans — https://www.amazon.es/gp/bestsellers/sports/2928517031/
Balón Puma LaLiga 26/27 19,51 €, juguete de construcción balón Real Madrid (5.003), pijamas y
zapatillas de casa de Real Madrid y Barça, taza personalizada, figuras Minix (Mbappé),
camiseta Barça 26/27 réplica 35,60 €. Es decir, sobre todo **regalo de club**.

### 4.11 Otras señales de venta y demanda
- Chollometro, botas: los chollos más votados son botas de **menos de 30 €** (tabla de la
  sección 3).
- Fútbol Emotion destaca en portada su vídeo "La más usada, la más vendida y el TOP 3".
  No da datos de venta en texto.
- Goalinn tiene "Más vendidos", pero no se pudo leer (carga con JavaScript).

### 4.12 Conclusión sobre qué se vende más (con la evidencia disponible)
1. **Botas de gama de entrada e infantiles** (Amazon 4.1, Chollometro, autocompletar "por menos
   de 30 euros").
2. **Material infantil de bajo precio**: guantes de portero niño, espinilleras (mini y
   personalizadas), zapatillas de sala niño (Amazon 4.2, 4.4, 4.5).
3. **Regalo**: balones con licencia o personalizados, espinilleras personalizadas, porterías
   plegables, artículos de club (4.3, 4.4, 4.8, 4.10).
4. **Material de entrenador**: pizarras, silbatos, conos, petos y escaleras, con muchas
   valoraciones (4.6, 4.7), aunque con poca búsqueda en Google (5.2).
5. Ropa: lo más vendido es genérico (Joma, Under Armour). La ropa específica de fútbol femenino
   no aparece entre lo más vendido (4.9). Su demanda está sin medir (P7).

---

## 5. Palabras clave: evidencia

### 5.1 Método
- Autocompletar: `https://suggestqueries.google.com/complete/search?client=firefox&hl=<idioma>&gl=es&q=<semilla>`,
  127 semillas en castellano y 59 en catalán, gallego y euskera, 05-12-2026. Volúmenes: **no
  hay**. Aparecer en el autocompletar indica que la búsqueda existe con cierta frecuencia, pero
  no dice cuánta.
- Google Trends: API pública de `trends.google.com` (explore + widgetdata), España, últimos 5
  años (05-12-2021 a 05-12-2026). Los valores son **interés relativo** (0-100) dentro de cada
  comparación, no volumen. Para poder comparar entre grupos, todas las comparaciones se han
  anclado a "botas de futbol" o a "guantes de portero", que aparecían en dos grupos.
- Pendiente: CSV de Keyword Planner del equipo para tener volúmenes (P3).

### 5.2 Google Trends (España, media de 5 años, escala relativa a "botas de futbol" = 43,5)

| Término | Media 5 años (relativa) | Meses pico (media mensual) | Meses bajos | Búsquedas relacionadas destacadas (Trends) |
| --- | --- | --- | --- | --- |
| botas de futbol | 43,5 | ago 64,0 · sep 56,2 · dic 55,6 | may · abr | top: nike, adidas, niño, puma, sala, predator. En aumento: "botas de futbol skechers" +4.550 %, "f50" +900 %, "new balance" +170 %, "ag" +110 % |
| camisetas de futbol | 27,5 | jul · jun · ago | ene · feb | - |
| espinilleras | 15,2 | dic · sep · nov | jul · jun | top: futbol, niño, personalizadas, nike, decathlon. En aumento: mini espinilleras +1.100 %, espinilleras pequeñas +700 % |
| zapatillas futbol sala | 14,2 | dic · sep · nov | may · mar | top: munich, adidas, hombre, joma. En aumento: niña +70 % |
| balon de futbol | 13,8 | dic · oct · may | ago · jul | Mucho ruido: "balon de oro", "dibujo balon de futbol". En aumento: "balon de futbol mundial 2026" (aumento puntual) |
| guantes de portero | 8,4 | dic · nov · oct | jul · feb | top: de niño, niño, adidas, **talla de guantes de portero**, predator, rinat. En aumento: spray +450 %, pegamento +400 % |
| botas de futbol niño | 4,4 | dic · sep · ago | feb · may | - |
| porteria de futbol | ≈3,4 (14,0 sobre guantes 34,7) | dic · abr · may | ago · sep | top: "cuanto mide una porteria de futbol", sala, medidas, niños, decathlon |
| equipaciones de futbol | 2,5 | may · jun · jul | ene · feb | - |
| chandal de futbol | 1,9 | dic · nov · oct | jul · jun | - |
| medias de futbol | 1,2 | sep · oct · dic | jun · jul | - |
| regalos de futbol | 0,9 | **dic** (4,2) · nov · may | sep · jul | top: "regalos de futbol para niños", "regalos para entrenadores de futbol" |
| botas de futbol baratas | 0,7 | ago · sep · oct | jun · mar | - |
| botas de futbol mujer | 0,1 | - | - | - |
| pizarra tactica futbol | ≈0,02 | may · jun | - | - |
| silbato arbitro | ≈0,02 | - | - | - |
| camiseta mundial 2026 | (4,6 sobre "regalos de futbol" 0,2) | jun · jul · may | - | Pico puntual del Mundial 2026 |

Fuentes: https://trends.google.com/trends/explore?geo=ES&date=today%205-y&q=botas%20de%20futbol,camisetas%20de%20futbol,balon%20de%20futbol,regalos%20de%20futbol,espinilleras
(y las mismas URLs con el resto de términos de la tabla).

Lecturas (solo lo que dicen los datos):
- "botas de futbol" es, de lejos, el término con más interés relativo. Sus variantes largas
  ("baratas", "mujer") tienen mucho menos interés **como frase exacta**, aunque el
  autocompletar confirma que existen.
- **Diciembre** es el pico de casi todo lo que no son botas (guantes, espinilleras, balón,
  zapatillas de sala, chándal, regalos). Las botas tienen dos picos: agosto-septiembre y
  diciembre.
- Pizarra y silbato: mucha venta en Amazon (miles de valoraciones), poca búsqueda en Google.
  Sirven como **nicho de regalo para entrenador o árbitro**, no como pilar de tráfico.

### 5.3 Autocompletar en castellano (hl=es): búsquedas reales por nicho
Se muestran solo sugerencias devueltas por Google; están literalmente como las da (sin tildes
cuando Google no las pone).

- **Botas, presupuesto**: "botas de futbol por menos de 30 euros", "… 100 euros", "… 50 euros",
  "… 60 / 40 / 70 / 80 euros", "botas de fútbol por menos de 20 €", "mejores botas de futbol por
  menos de 100 euros", "mejores botas de futbol por menos de 50 euros", "botas de futbol baratas
  gama alta", "botas de futbol baratas niño / multitaco / amazon".
- **Botas, superficie**: "botas de futbol cesped artificial", "botas futbol cesped artificial
  niños / adulto / barefoot / ag", "botas de futbol para cesped artificial y natural", "botas de
  futbol multitacos (niños / hombre / para que sirven)", "botas de futbol turf niño velcro".
- **Botas, niño y niña**: "botas de futbol niño multitacos / cesped artificial / sin cordones /
  lamine yamal / predator", "botas de futbol niño talla 23…36", "botas de fútbol para niños de
  3…12 años", "botas de futbol niña sin cordones / rosas / multitacos / sin tacos", "botas de
  futbol velcro niño".
- **Botas, mujer**: "botas de futbol mujer cesped artificial / baratas / ag / adidas predator
  elite ft fg".
- **Botas, perfil y pie**: "mejores botas de futbol para pie ancho", "botas de futbol para pies
  muy anchos", "botas futbol niño pies anchos", "mejores botas de futbol para fascitis plantar",
  "botas de futbol para mediocentros / extremos / porteros / delanteros", "botas de futbol para
  empeine ancho".
- **Botas, jugador**: "botas lamine yamal (2026 / niño / f50 / mundial / rosas / futbol sala)",
  "botas mbappe (niño / mundial 2026)", "botas de vinicius".
- **Zapatillas de sala**: "zapatillas futbol sala niño (joma / barefoot / f50 / decimas)",
  "zapatillas futbol sala niña velcro / rosas", "mejores zapatillas futbol sala calidad precio /
  exterior / para portero".
- **Balones**: "balon de futbol talla 5 / 4 / 3 / 2 / 1", "balon futbol talla 4 o 5", "balon de
  futbol 7 (talla 4 / que numero)", "balon futbol niño 3…10 años", "mejor balon de futbol
  calidad precio / para tierra / para cemento / para entrenar / para niños", "balón del mundial
  2026 (precio / original)", "balon de futbol personalizado", "balon futbol liga 26 27".
- **Guantes de portero**: "guantes de portero niño (4 / 5 / 8 años)", "mejores guantes de
  portero para niños / para césped artificial / calidad precio / 2026 / para tierra", "guantes
  de portero profesionales / rinat / ho soccer".
- **Espinilleras**: "espinilleras niño 5 / 6 / 7 / 8 años", "espinilleras personalizadas",
  "espinilleras pequeñas", "mejores espinilleras para niños / futbol", "espinilleras niña".
- **Ropa**: "medias de futbol (niños / cortadas / sin pie / antideslizantes)", "calcetines
  antideslizantes futbol (niño / sala)", "top futbol mujer", "crop top futbol mujer", "top para
  jugar futbol mujer", "ropa entrenamiento futbol mujer", "camiseta futbol mujer (adidas /
  españa / nike / manga larga)", "pantalon corto futbol (niño / mujer)", "chandal de futbol
  niño", "sudadera de futbol niño", "equipaciones de futbol para niños / para equipos /
  personalizadas / baratas".
- **Camisetas de equipos y fans**: "camiseta españa mundial 2026 (niño / mujer / 2 estrellas /
  original)", "camiseta lamine yamal (niño / españa)", "camiseta del barça 2026 / 2027",
  "camiseta del real madrid 2026 27", "camisetas de futbol retro / personalizadas / baratas".
- **Entrenador**: "pizarra tactica futbol (7 / 11 / sala / grande / personalizada)",
  "pizarra entrenador futbol (sala / digital / personalizada)", "material entrenamiento futbol
  niños / barato / amazon", "material para entrenamiento de porteros de futbol", "kit
  entrenamiento fútbol niños", "escalera de agilidad (para niños / ejercicios)", "petos de
  futbol niños / personalizados", "vallas de entrenamiento futbol", "mini porterias
  entrenamiento futbol", "rebotador futbol", "cronometro entrenador futbol", "libreta entrenador
  futbol", "platillos entrenamiento futbol", "botiquin futbol (que lleva / niños / base)".
- **Árbitro**: "silbato arbitro profesional / fox 40", "silbato fox 40 classic / sonik blast /
  cmg", "silbato de arbitro donde comprar", "tarjetas arbitro futbol / rfef / personalizadas",
  "camiseta arbitro futbol / rfef / niño", "material para arbitro de futbol", "regalo para un
  arbitro de futbol".
- **Regalos**: "regalos de futbol para niños de 5 / 6 / 7 / 8 / 9 / 10 / 11 / 12 años",
  "regalos de futbol para hombre / para mi novio / para adolescentes / para niñas / para mujer /
  para adultos / baratos", "regalos futboleros para niños", "regalos para niños de 11 / 10 años
  futboleros", "regalos para niñas futboleras", "regalo para jugadora de futbol", "regalo para
  entrenador de futbol (personalizado / de niños / sala)", "regalo comunion niño futbol",
  "regalo balon de futbol comunion", "regalo dia del padre futbolero", "regalos navidad futbol",
  "calendario de adviento futbol (2026 / niños)", "cumpleaños de futbol niños / decoracion".
- **Porterías y casa**: "porterias futbol niños / pequeñas / plegable", "porteria hinchable",
  "mesa de futbolin para niños", "futbolin niños".

Sin sugerencias (no se concluye falta de demanda): "conos futbol", "conos de entrenamiento
futbol", "conos para futbol". Google no completa "conos" con nada de fútbol, quizá por filtrado
del término; Amazon sí muestra conos entre lo más vendido (4.7).

### 5.4 Señal de tienda en las sugerencias
Las sugerencias mencionan tiendas: decathlon (en casi todas las familias), el corte ingles,
sprinter, amazon, futbolmania, decimas, zalando. Indican **dónde** espera comprar el usuario y,
por tanto, qué programas de afiliación interesan (pendiente P4).

---

## 6. Catalán, gallego y euskera: situación con datos

### 6.1 Autocompletar
| Idioma (hl) | Semilla | Sugerencias obtenidas |
| --- | --- | --- |
| ca | botes de futbol | Completa en castellano: "botes de futbol niño", "… lamine yamal", "… f50", "… sala", "… decathlon" |
| ca | botes futbol | "botes futbol nen", "botes futbol gespa artificial", "botes futbol multitaco", "botes futbol granollers" |
| ca | pilota de futbol | "pilota de futbol del barça", "… sala", "… decathlon", "… del mundial", "… fcf", "… champions" |
| ca | samarreta del barça | "… senyera", "… 2026", "… 26-27", "… personalitzada", "… nova" |
| ca | samarreta de futbol | "samarreta seleccio catalana de futbol (2026)", "samarreta federació catalana de futbol" |
| ca | guants de porter | "guants de porter per nens", "guants de porter decathlon" |
| ca | canyelleres | "canyelleres futbol" |
| ca | regals per a nens | "regals per a nens de 5 / 12 / 10 / 4 / 3 / 8 anys" (genérico, no fútbol) |
| ca | sin sugerencias | "botes de futbol nen/nena/dona/barates", "millors botes de futbol", "regals de futbol", "regals per a nens futbolers", "regal entrenador de futbol", "material entrenament futbol", "pissarra tactica futbol", "pilota de futbol talla", "targetes arbitre" |
| gl | botas de fútbol / zapatillas / medias / balón | Todas las sugerencias en **castellano** ("niño", "niños", "hombre") |
| gl | sin sugerencias | "botas de futbol nenos / nena / muller", "mellores botas de futbol", "agasallos de futbol", "agasallos para nenos", "regalos de futbol para nenos", "asubío árbitro" |
| eu | futbol bota | Completa en castellano: "futbol botas niño", "fútbol botas multitaco niño" |
| eu | areto futbol / futbol zelaia | Solo nombres de clubes y campos ("gipuzkoako areto futbol federazioa", "anoeta futbol zelaia") |
| eu | sin sugerencias | "futbol botak", "futbol botak haurrentzat", "futboleko botak", "futbol baloia", "futbol kamisetak", "futbol opariak", "atezain eskularruak", "futbol galtzerdiak", "belar artifiziala" |

### 6.2 Google Trends por comunidad (media de 5 años)
| Región | Castellano | Lengua cooficial |
| --- | --- | --- |
| Cataluña | "botas de futbol" 39,4 | "botes de futbol" 0,0 |
| Cataluña | "balon de futbol" 10,5 | "pilota de futbol" 0,1 |
| Cataluña | "regalos de futbol" 1,2 | "regals de futbol" 0,6 (interés muy bajo en ambos; muestra pequeña) |
| Galicia | "botas de futbol" 43,1 | "botas de fútbol nenos" 0,1 |
| País Vasco | "botas de futbol" 40,9 | "futbol botak" 0,0 |

### 6.3 Lectura
- En **compra de material**, incluso en Cataluña, Galicia y País Vasco, se busca en
  castellano. La demanda en catalán existe sobre todo en **clubes y selecciones** (samarreta
  del Barça, selecció catalana, FCF) y algo en guantes y canyelleres. En gallego y euskera no se
  ha encontrado demanda de compra medible.
- Esto respalda la decisión del equipo de **lanzar en castellano** y abrir catalán primero,
  empezando por fans y club, cuando haya datos de Search Console o Keyword Planner. Gallego y
  euskera, solo si aparecen datos.
- No se ha medido si hay competencia editorial en esas lenguas con lectura de SERP (P5).

---

## 7. Formatos de contenido

Formatos observados en competidores (sección 3) y búsquedas que los piden (sección 5):

| Formato | Dónde se ha visto | Búsquedas que lo piden | Para ALPIE |
| --- | --- | --- | --- |
| **Lista "las N mejores … por menos de X €"** | Hola (7 botas niño < 30 €, etiqueta de motivo por producto); FE (gama baja, < 100 €, < 130 €) | "botas de futbol por menos de 30 / 50 / 100 euros", "mejores … calidad precio" | Página de intención con fecha visible, criterio de selección y precio del feed actualizado. Los competidores verificados no se actualizan (Hola 2025, El Independiente 2024) |
| **Guía de regalo por edad o receptor** | Hola (regalos 11-12 años, actualizado cada Navidad, sin fútbol); FE (regalos por tipo de producto, < 80 €, entrenador) | "regalos de futbol para niños de 5…12 años", "regalo para entrenador", "regalo para jugadora", "regalo comunion futbol" | Landing por edad o tramo de edad y por receptor, con tramos de precio |
| **Categoría-hub por producto** (texto corto + selección + listado + FAQ) | FE (taxonomía amplia, sin texto de criterio); Compradicción (guía larga, sin listado) | "guantes de portero niño", "espinilleras niño", "balon de futbol talla 4" | Combinar las dos cosas: criterio corto y selección arriba, listado filtrable debajo |
| **Guía de talla o medida** | FE (botas) | "balon de futbol talla 5 / 4 / 3", "talla de guantes de portero", "cuanto mide una porteria de futbol", "balón de fútbol 7 medidas" | Guías evergreen breves que enlazan a la categoría |
| **Página por jugador** | FE (categorías por jugador) | "botas lamine yamal", "botas mbappe", "camiseta lamine yamal niño" | Página que explica qué bota lleva y da alternativas por presupuesto o para niño |
| **Comparativa X vs Y** | footballboots.co.uk (referencia) | No verificado en autocompletar en esta versión | Mantener para más adelante |
| **Vídeo** | Fútbol Emotion: "Escoge las MEJORES BOTAS DE FÚTBOL para NIÑOS" (231.948 visualizaciones, hace 8 años) https://www.youtube.com/watch?v=Gbw_VjOd8zY; "REGALOS PERFECTOS PARA FUTBOLISTAS" (38.587) https://www.youtube.com/watch?v=xl_MCTpJuRc. Canal FUTBOLISTAS "El ranking de la humildad, gama baja" (65.123) https://www.youtube.com/watch?v=M1OCcdWteuE (usa "zapatos", vocabulario latinoamericano) | "mejores botas de futbol baratas" | Decisión pendiente (P8). En castellano de España, el vídeo de botas lo domina Fútbol Emotion |

Imágenes: solo las de los feeds de afiliación y las servidas por Amazon (CLAUDE.md, decisión
del 05-12-2026). Ninguna propuesta de este documento implica copiar fotos. Mientras no haya
feeds: ilustración genérica o iconos por categoría.

---

## 8. Patrones detectados

### 8.1 Estándar esperado (must-have)
1. **Taxonomía por tipo de producto, y dentro de cada tipo por superficie, edad o talla.** FE:
   suela, niños, balón por talla, guantes por corte y terreno. Amazon: subcategorías de fútbol.
2. **Corte por presupuesto.** FE "Regalos 80€", Hola "< 30€". El autocompletar pide tramos de
   20 a 100 €.
3. **Etiqueta de motivo por producto en listas** ("Las más económicas", "Con velcro"). Lo hace
   Hola.
4. **Aviso de afiliación visible** junto a los enlaces (Hola, Compradicción).
5. **Precio con referencia temporal** ("actualizados a la fecha de la última actualización",
   Hola; "el precio podría variar", Compradicción).
6. **Explicar siglas de suela** (Compradicción: AG, MG, IC, FG, SG, TF).
7. **Sección niños y sección mujer separadas** (FE).
8. **Categoría de regalo en Navidad** con tarjeta regalo (FE) y página de "más vendidos" (Amazon,
   Goalinn).

### 8.2 Oportunidades de diferenciación
1. **Regalo de fútbol por edad y por receptor.** Evidencia: las búsquedas existen para cada edad
   de 5 a 12 años y para entrenador, jugadora, árbitro y comunión (5.3). La categoría de regalos
   de FE no segmenta por edad ni receptor y empieza por botas de más de 180 € (sección 3). La
   lista de Hola para 11-12 años no incluye nada de fútbol. "regalos de futbol" tiene su máximo
   en diciembre (5.2).
2. **"Por menos de X €" vivo y multitienda.** Evidencia: en Amazon lo más vendido son botas
   "Club/Play" de 25-50 € (4.1); en Chollometro, los chollos más votados son de menos de 30 €;
   las listas de medios no se actualizan (Hola 2025, El Independiente 2024).
3. **Material infantil con criterio de talla o edad.** Evidencia: guantes y espinilleras
   infantiles dominan lo más vendido (4.4, 4.5) y las búsquedas incluyen la edad ("espinilleras
   niño 6 años", "guantes de portero niño 4 años", "balon futbol niño 5 años"). Ningún
   competidor verificado ofrece una guía por edad para estos productos.
4. **Nicho entrenador y árbitro** (pocas búsquedas, ventas demostradas). Pizarras, silbatos,
   conos, petos y escaleras con miles de valoraciones en Amazon (4.6, 4.7). El único contenido
   verificado es un artículo de FE de 2024 con productos propios.
5. **Página por jugador con alternativas asequibles o para niño.** Evidencia: "botas lamine
   yamal niño", "botas mbappe niño", "camiseta lamine yamal niño decathlon". FE tiene la
   categoría por jugador, pero solo su catálogo.
6. **Tendencias detectables**: mini espinilleras (+1.100 %), espinilleras personalizadas, F50
   (+900 %), Skechers y New Balance en botas (Trends 5.2). Con el importador diario y Trends,
   ALPIE puede crear páginas antes que los medios.

---

## 9. Mapa de nichos y landings propuestas

Prioridad según la evidencia reunida: Trends (interés y estacionalidad), autocompletar (variantes
reales), Amazon (venta) y competencia observada. **Sin volúmenes**: reordenar cuando llegue el
CSV de Keyword Planner (P3).

| # | Nicho | Búsquedas reales (autocompletar) | Intención | Formato de página | Prioridad | Por qué |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Botas por presupuesto | "botas de futbol por menos de 30 euros", "… 50 euros", "… 100 euros", "mejores botas de futbol por menos de 50 euros" | Comercial | Lista viva "Las N mejores botas por menos de X €" (tramos 30, 50, 100), con etiqueta de motivo y precio con fecha | **Alta** | El término principal tiene el mayor interés (43,5) y pico en agosto-septiembre; lo más vendido está en 25-50 € (Amazon); los competidores no se actualizan |
| 2 | Botas de niño y niña por superficie y cierre | "botas de futbol niño multitacos / cesped artificial / sin cordones", "botas de futbol niña sin cordones", "botas de futbol velcro niño" | Comercial | Categoría-hub (criterio + selección + filtros) | **Alta** | "botas de futbol niño" 4,4 con pico en diciembre y septiembre; 5 de las 8 botas más vendidas son infantiles o de tallas de niño |
| 3 | Regalos de fútbol por edad | "regalos de futbol para niños de 5…12 años", "regalos futboleros para niños", "regalos para niñas futboleras" | Comercial / regalo | Landing de regalo por edad (o tramos 5-7, 8-10, 11-12; a decidir con el CSV de volúmenes) con ideas por presupuesto | **Alta (estacional)** | Pico en diciembre (4,2 frente a 0,9 de media) y mayo; sin competencia con criterio verificada (FE no segmenta; Hola 11-12 años sin fútbol) |
| 4 | Guantes de portero niño | "guantes de portero niño", "… 4 / 5 / 8 años", "mejores guantes de portero para niños", "talla de guantes de portero" | Comercial + duda de talla | Categoría-hub + guía de talla | **Alta** | Interés 8,4 (el sexto término) con pico en diciembre; la búsqueda relacionada principal es "de niño"; lo más vendido en Amazon es casi todo infantil |
| 5 | Espinilleras | "espinilleras niño 5…8 años", "espinilleras personalizadas", "espinilleras pequeñas", "mejores espinilleras para niños" | Comercial | Categoría-hub con tres bloques: niño, mini, personalizadas | **Alta** | Interés 15,2 (el tercero); mini +1.100 %; las personalizadas son número 1 en Amazon |
| 6 | Zapatillas de fútbol sala | "zapatillas futbol sala niño", "… niña velcro", "mejores zapatillas futbol sala calidad precio" | Comercial | Categoría-hub | **Alta** | Interés 14,2 con picos en diciembre y septiembre; Joma domina lo más vendido (marca con oferta de entrada) |
| 7 | Balón por talla y edad | "balon de futbol talla 5 / 4 / 3", "balon futbol talla 4 o 5", "balon futbol niño 5 años", "balon de futbol 7 que numero", "mejor balon de futbol calidad precio" | Informativa + comercial | Guía "qué talla de balón" + categoría | **Media-alta** | Interés 13,8 pero con mucho ruido (balón de oro, dibujo); la duda de talla es clara |
| 8 | Regalo para entrenador | "regalo para entrenador de futbol (de niños / personalizado)", "regalos para entrenadores de futbol" | Regalo | Landing de regalo + selección de material (pizarra, conos, silbato, petos) | **Media (estacional)** | Aparece como búsqueda relacionada de "regalos de futbol" (25); muchas ventas en Amazon; solo competidor verificado FE 2024 |
| 9 | Material de entrenamiento | "material entrenamiento futbol niños / barato", "kit entrenamiento fútbol niños", "escalera de agilidad para niños", "petos de futbol niños", "pizarra tactica futbol 7" | Comercial | Categoría-hub por uso (entrenador de equipo / entrenar solo en casa) | **Media** | Mucha venta (4.6, 4.7) y poca búsqueda en Google (pizarra ≈0,02) |
| 10 | Porterías para niños y jardín | "porterias futbol niños", "porteria de futbol plegable", "mini porterias", "porteria hinchable" | Comercial / regalo | Categoría + guía "medidas de portería" | **Media** | Interés ≈3,4, pico en diciembre; "cuanto mide una porteria" es la búsqueda relacionada principal; Amazon: plegables infantiles |
| 11 | Botas por jugador | "botas lamine yamal (niño / 2026)", "botas mbappe niño", "botas de vinicius" | Comercial / fan | Página por jugador con alternativas por presupuesto y para niño | **Media** | Muchas variantes; FE lo cubre solo con su catálogo; depende de que haya feeds |
| 12 | Botas de mujer | "botas de futbol mujer cesped artificial / baratas / ag" | Comercial | Categoría-hub | **Media** | Poco interés en Trends (0,1), pero coherente con la marca (público femenino en CLAUDE.md) |
| 13 | Ropa de fútbol de mujer | "top futbol mujer", "crop top futbol mujer", "top para jugar futbol mujer", "camiseta futbol mujer" | Comercial | Categoría | **Media-baja** | Existe en el autocompletar, sin dato de venta; Amazon Ropa está dominado por ropa genérica |
| 14 | Medias y calcetines con grip | "medias de futbol niños", "calcetines antideslizantes futbol (niño)", "medias de futbol cortadas / sin pie" | Comercial | Categoría | **Media-baja** | Interés 1,2, pico en septiembre; FE tiene categoría con y sin grip |
| 15 | Camisetas de selección y club | "camiseta españa mundial 2026 niño", "camiseta lamine yamal niño", "camiseta del barça 2026" | Fan / regalo | Página de temporada | **Baja-media** | Mucho interés (camisetas 27,5), pero concentrado en tiendas oficiales y con riesgo de réplicas (P9) |
| 16 | Árbitro | "silbato arbitro profesional", "silbato fox 40", "tarjetas arbitro futbol", "regalo para un arbitro de futbol" | Comercial / regalo | Página única "material de árbitro" | **Baja** | Interés mínimo (≈0,02); venta de silbatos genérica (no solo fútbol) |
| 17 | Ocasiones: comunión, Día del Padre, adviento | "regalo comunion niño futbol", "regalo dia del padre futbolero", "calendario de adviento futbol 2026" | Regalo | Landings temporales | **Baja-media (estacional)** | Existen en el autocompletar; el pico de mayo de "regalos de futbol" coincide con comuniones (no confirmado, P6) |
| 18 | Guías de talla y medidas | "talla de guantes de portero", "balon de futbol talla 5 medidas", "botas de futbol niño talla 30", "cuanto mide una porteria de futbol" | Informativa | Guías evergreen | **Alta (soporte)** | Atraen tráfico y apoyan la regla "talla después del asistente" |

Lanzamiento sugerido para el hito (web en vista previa para pedir el alta): nichos 1, 2, 3, 4,
5, 6 y 18, cubriendo los dos picos (agosto-septiembre y diciembre). Validar con el equipo (P1).

---

## 10. Enfoque recomendado

**Arquitectura por nichos de intención**, no por catálogo de botas: categorías-hub por
producto (botas, zapatillas de sala, guantes, espinilleras, balones, material de entrenamiento),
landings de intención (presupuesto, edad, jugador) y landings de regalo (edad, receptor,
ocasión). El asistente queda como herramienta dentro de botas (y quizá de regalos) y **la talla
va después** (en ficha o en un paso posterior al resultado).

Justificación:
- La demanda verificada está repartida entre productos, no solo en botas (5.2), y diciembre
  es el pico de casi todos los productos que no son botas.
- La venta verificada se concentra en gama de entrada, material infantil y regalo (4.12).
- Nadie verificado cubre el regalo por edad o receptor con criterio, ni listas por presupuesto
  vivas (8.2).
- Castellano primero; catalán después, empezando por club y fans (sección 6).

- **Complejidad: medium-high.** La UI es estándar, pero el modelo de datos pasa de "botas" a
  productos de varios tipos con atributos distintos (la tabla `botas` de CLAUDE.md no basta;
  P11), hay landings generadas por reglas (precio, edad, superficie) y la cobertura de feeds es
  incierta.

### Riesgos UX
- **Landings vacías o pobres** si los feeds no cubren un nicho (porterías, pizarras, silbatos
  suelen venir de Amazon o marcas blancas). Necesitan un estado de "pocas opciones" con motivo,
  nunca una página vacía.
- **Precio que no coincide con la tienda**: en "por menos de X €" el producto puede pasar del
  umbral. Regla necesaria: retirarlo de la lista automáticamente y mostrar la fecha y hora.
- **Edad frente a talla**: las búsquedas usan edad ("espinilleras niño 6 años"), pero la compra
  necesita talla. Hace falta una equivalencia orientativa con fuente (P12) y el paso de talla
  después.
- **Mezcla de regalo y técnica**: quien regala no sabe la superficie ni la talla. Las landings de
  regalo deben priorizar productos sin talla o con talla fácil (balón, pizarra, portería,
  espinilleras por edad) o la tarjeta regalo si la tienda la ofrece.
- **Imágenes**: hasta tener feeds no hay foto de producto. Las tarjetas deben funcionar con
  ilustración o icono por categoría.
- **Marcas blancas de Amazon** dominan algunos rankings (guantes, espinilleras): hay que decidir
  si se recomiendan (P13), porque afecta a la confianza.
- **Multilingüe**: no ofrecer catalán a medias. Abrirlo por bloques completos.
- Aviso de afiliación y banner de cookies que tapan el contenido en móvil.

### Dependencias técnicas
- Programas disponibles en Awin, Tradedoubler y Webgains para tiendas de fútbol: **no
  verificado** (ui.awin.com bloqueado; ver 12 y P4).
- Feeds con EAN, talla y categoría fiable para productos que no son botas.
- Importador que recalcula listas "por menos de X €" a diario.
- hreflang y URLs por idioma desde el principio (CLAUDE.md).

---

## 11. Boceto UX (low fidelity)

- **Pantalla 1: Portada** → orientar por quién compra y qué busca → bloques: propuesta de valor
  en una línea; accesos "Para mi hijo o hija" / "Para mí" / "Para regalar"; accesos por
  producto (botas, sala, guantes, espinilleras, balones, entrenamiento); bloque de temporada
  (diciembre: regalos; agosto-septiembre: vuelta a los entrenamientos); listas "por menos de X €";
  bloque de confianza (criterio, independencia, aviso de afiliación).
- **Pantalla 2: Categoría-hub de producto** (p. ej. guantes de portero) → resolver y posicionar
  → bloques: respuesta corta "qué elegir" (cortita y al pie); "Nuestra selección" (3-5 con
  motivo en una línea); filtros por atributos del producto (edad/talla, superficie, precio,
  marca); contador y ordenación; listado; enlace a la guía de talla; FAQ; landings relacionadas
  (por edad, por presupuesto).
- **Pantalla 3: Landing de intención "Las N mejores … por menos de X €"** → decidir rápido →
  bloques: criterio de selección y fecha de actualización; lista numerada con etiqueta de
  motivo, precio desde (con fecha y hora) y tienda; aviso de afiliación; alternativas si un
  producto supera el umbral; enlace a la categoría-hub.
- **Pantalla 4: Landing de regalo** (por edad, receptor u ocasión) → elegir regalo sin saber de
  técnica → bloques: tramos de precio (pestañas o anclas); ideas agrupadas por tipo (para jugar en
  casa, para el equipo, de su jugador, personalizado); indicación "no necesita talla" o "talla
  por edad orientativa"; enlace a la guía de talla; enlace a otras edades o receptores.
- **Pantalla 5: Asistente (botas; quizá regalos más adelante)** → perfilar → bloques: progreso;
  una pregunta por pantalla; "no lo sé"; volver. **Sin talla.**
- **Pantalla 6: Resultado del asistente** → recomendación → bloques: resumen editable; 3
  productos con motivo; **paso siguiente: elegir talla** (lleva a la ficha con el selector de
  talla y la guía); estado sin coincidencia exacta.
- **Pantalla 7: Ficha de producto** → decidir y salir a tienda → bloques: veredicto; para quién
  sí / no; **selector y guía de talla**; datos técnicos solo con fuente; tabla de ofertas por
  tienda (precio, disponibilidad por talla si el feed la trae, fecha y hora, botón con aviso);
  alternativas más baratas.
- **Pantalla 8: Guía** (talla de guantes, talla de balón, medidas de portería, suelas) →
  resolver la duda → bloques: respuesta corta; tabla; productos relacionados; CTA a la categoría.
- **Pantalla 9: Página por jugador** → captar búsquedas de fans → bloques: qué lleva (con fuente);
  alternativa asequible; versión para niño; enlace a categoría.
- **Transversales**: aviso de afiliación, cookies, legales, selector de idioma (solo idiomas
  completos).

**Flujo**:
- Desde el buscador: Landing (intención, regalo o hub) → Ficha (talla) → Tienda.
- Desde la portada: [Hijo o hija | Para mí] → Hub o Asistente → Resultado → Ficha (talla) →
  Tienda. [Para regalar] → Landing de regalo → Ficha → Tienda.
- Guía ↔ Hub (enlace en los dos sentidos).

**Decisiones clave del flujo**: (1) la talla siempre después de recomendar (ficha o paso
posterior); (2) precio siempre con fecha y hora, y retirada automática de las listas "por menos
de X €" si se supera el umbral; (3) las landings de regalo priorizan productos sin talla o con
talla orientativa por edad; (4) ninguna landing se queda vacía; (5) solo imágenes de feeds o de
Amazon, y si no hay, icono de categoría.

---

## 12. Dominios que convendría permitir

| Dominio | Motivo |
| --- | --- |
| www.sprintersports.com | www.sprinter.es redirige ahí; Sprinter aparece en el autocompletar ("botas de futbol niña sprinter") y en Compradicción ("PVP en Sprinter") |
| www.decathlon.es (ya permitido, pero responde 403) | Desafío anti-bot. Hace falta lectura manual del equipo o un navegador real; aparece en casi todas las sugerencias |
| www.elcorteingles.es (ya permitido, pero responde 403) | Igual; aparece en el autocompletar ("botas de futbol niño el corte ingles") |
| ui.awin.com | Perfiles públicos de anunciantes de Awin (Decathlon ES, Sprinter, Décimas, Foot-Store ES, Deporte-Outlet ES… según resultados de buscador sin verificar). Clave para P4 |
| www.futbolmania.com | Tienda especialista citada en el autocompletar y en Chollometro |
| www.decimas.es | Tienda citada en el autocompletar ("zapatillas de futbol sala niño decimas") y en Awin según el buscador |
| www.diezminutos.es | Aparece en el buscador para "regalos de fútbol para niños de 12 años"; competidor de regalo sin leer |
| www.nike.com, www.adidas.es, eu.puma.com | Fichas oficiales como fuente de datos técnicos (horma, suela) y guías de talla de marca |
| www.rfef.es, www.csd.gob.es | Datos oficiales de licencias (para sustituir las cifras de la v1 no reverificadas) |
| Acceso a SERP de Google (o una API de SERP) | www.google.es responde, pero exige JavaScript. Hace falta para saber quién posiciona en cada landing propuesta |

Nota: la API de es.wikipedia.org devolvió una respuesta no JSON y no se usó.

---

## 13. Preguntas y pendientes

1. **P1 Métrica y orden de lanzamiento**: ¿métrica principal del primer trimestre (clics
   salientes, tráfico orgánico, páginas indexadas con tráfico)? ¿Aceptáis lanzar con los
   nichos 1-6 y 18?
2. **P2 Validación con usuarios**: los perfiles de 2.3 salen de búsquedas, no de entrevistas.
   ¿Podéis hacer 5-8 entrevistas rápidas (familias, entrenador o entrenadora, jugadora)?
3. **P3 Volúmenes**: CSV de Keyword Planner para las búsquedas de 5.3 (es) y 6.1 (ca), para
   reordenar la tabla 9 y decidir si las landings de regalo van por edad suelta o por tramos.
4. **P4 Afiliación**: ¿qué programas tenéis aceptados o identificados en Awin, Tradedoubler y
   Webgains? El buscador apunta a Decathlon ES, Sprinter, Décimas, Foot-Store ES, Deporte-Outlet
   ES, Forum Sport, Deporvillage, Esdemarca y Real Madrid en Awin (sin verificar; ui.awin.com
   bloqueado). No se ha encontrado Fútbol Emotion en Awin.
5. **P5 SERP**: quién posiciona hoy en Google España para cada landing propuesta (no accesible
   por script).
6. **P6 Pico de mayo** en "regalos de futbol": ¿comuniones? Solo hay indicios (sugerencias
   "regalo comunion futbol", artículo de FE "MVP de las Comuniones 2026" visto en el buscador:
   https://www.futbolemotion.com/es/blogs/el-diario-de-futbol-emotion/guia-definitiva-el-mvp-de-las-comuniones-2026).
7. **P7 Ropa de fútbol femenino**: no hay dato de venta. ¿Tiene el equipo fuentes (tiendas,
   clubes)?
8. **P8 Vídeo**: ¿habrá vídeo propio? En castellano de España lo domina Fútbol Emotion.
9. **P9 Camisetas de club y selección**: riesgo de réplicas no oficiales en marketplaces.
   ¿Solo tiendas oficiales o con licencia?
10. **P10 Datos de mercado de la v1** (licencias RFEF y femeninas, coste de equipar a un niño,
    estudio de Consumer.es): no reverificados. ¿Los mantenemos con su URL de la v1 o pedimos
    acceso a rfef.es / csd.gob.es?
11. **P11 Modelo de datos**: la tabla `botas` no sirve para guantes, balones o pizarras.
    ¿Pasamos a una tabla `productos` con tipo y atributos por tipo? (decisión de arquitectura,
    no de research).
12. **P12 Equivalencia edad-talla** (espinilleras, guantes, balón, botas): hace falta una
    fuente (marca o federación) antes de publicarla.
13. **P13 Marcas blancas de Amazon**: ¿se recomiendan? Dominan los rankings de guantes y
    espinilleras.
14. **P14 Decathlon, El Corte Inglés y Sprinter**: ¿puede alguien del equipo revisar a mano sus
    guías y categorías de regalo o de "más vendidos", o permitir el acceso (sección 12)?

---

## Fuentes (consultadas el 05-12-2026)

Autocompletar (ejemplos de consulta; resto con la misma plantilla):
- https://suggestqueries.google.com/complete/search?client=firefox&hl=es&gl=es&q=regalos%20de%20futbol%20para%20ni%C3%B1os%20de
- https://suggestqueries.google.com/complete/search?client=firefox&hl=es&gl=es&q=botas%20de%20futbol%20por%20menos%20de
- https://suggestqueries.google.com/complete/search?client=firefox&hl=ca&gl=es&q=botes%20futbol
- https://suggestqueries.google.com/complete/search?client=firefox&hl=gl&gl=es&q=agasallos%20de%20futbol
- https://suggestqueries.google.com/complete/search?client=firefox&hl=eu&gl=es&q=futbol%20botak

Google Trends (España y comunidades, 5 años):
- https://trends.google.com/trends/explore?geo=ES&date=today%205-y&q=botas%20de%20futbol,camisetas%20de%20futbol,balon%20de%20futbol,regalos%20de%20futbol,espinilleras
- https://trends.google.com/trends/explore?geo=ES&date=today%205-y&q=botas%20de%20futbol,guantes%20de%20portero,zapatillas%20futbol%20sala,medias%20de%20futbol,chandal%20de%20futbol
- https://trends.google.com/trends/explore?geo=ES&date=today%205-y&q=botas%20de%20futbol,botas%20de%20futbol%20ni%C3%B1o,botas%20de%20futbol%20mujer,botas%20de%20futbol%20baratas,equipaciones%20de%20futbol
- https://trends.google.com/trends/explore?geo=ES&date=today%205-y&q=guantes%20de%20portero,pizarra%20tactica%20futbol,silbato%20arbitro,porteria%20de%20futbol,regalos%20de%20futbol
- https://trends.google.com/trends/explore?geo=ES-CT&date=today%205-y&q=botas%20de%20futbol,botes%20de%20futbol
- https://trends.google.com/trends/explore?geo=ES-GA&date=today%205-y&q=botas%20de%20futbol,botas%20de%20f%C3%BAtbol%20nenos
- https://trends.google.com/trends/explore?geo=ES-PV&date=today%205-y&q=botas%20de%20futbol,futbol%20botak

Amazon.es, Los más vendidos:
- Fútbol: https://www.amazon.es/gp/bestsellers/sports/2928501031/
- Botas: https://www.amazon.es/gp/bestsellers/sports/2928840031/
- Zapatillas de fútbol sala: https://www.amazon.es/gp/bestsellers/sports/2928827031/
- Balones: https://www.amazon.es/gp/bestsellers/sports/2928828031/
- Espinilleras: https://www.amazon.es/gp/bestsellers/sports/2928832031/
- Guantes de portero: https://www.amazon.es/gp/bestsellers/sports/2928833031/
- Entrenadores y árbitros: https://www.amazon.es/gp/bestsellers/sports/2928835031/
- Entrenar y jugar: https://www.amazon.es/gp/bestsellers/sports/2928831031/
- Porterías: https://www.amazon.es/gp/bestsellers/sports/2928836031/
- Ropa de fútbol: https://www.amazon.es/gp/bestsellers/sports/2928838031/
- Productos para fans: https://www.amazon.es/gp/bestsellers/sports/2928517031/

Competidores y referencias:
- https://www.futbolemotion.com/es
- https://www.futbolemotion.com/es/categoria/regalos-navidad
- https://www.futbolemotion.com/es/categoria/regalos-futbol-80-euros
- https://www.futbolemotion.com/es/blogs/de-bota-negra/que-regalarle-a-un-entrenador
- https://www.futbolemotion.com/es/blogs/de-bota-negra/que-regalarle-a-un-futbolista
- https://www.futbolemotion.com/es/blogs/de-bota-negra/las-mejores-botas-de-futbol-de-gama-baja
- https://www.tradeinn.com/goalinn/es y https://www.tradeinn.com/goalinn/es/mas_vendido
- https://www.chollometro.com/categorias/botas-de-futbol
- https://www.compradiccion.com/guia-de-compras/mejores-botas-futbol
- https://www.hola.com/seleccion/20250901848401/botas-futbol-ninios-menos-30-euros/
- https://www.hola.com/seleccion/20231215245231/regalos-ninos-entre-11-y-12/
- https://www.elindependiente.com/de-tiendas/2024/08/21/botas-futbol/
- https://www.footyheadlines.com/es/
- https://www.footballboots.co.uk/
- YouTube: https://www.youtube.com/watch?v=Gbw_VjOd8zY · https://www.youtube.com/watch?v=xl_MCTpJuRc · https://www.youtube.com/watch?v=M1OCcdWteuE · https://www.youtube.com/watch?v=TmjUv8x0uYI (Fútbol Secrets, "Materiales para entrenadores de fútbol", 86.821 visualizaciones)
- No accesibles: https://www.decathlon.es/es/deportes/futbol (403), https://www.elcorteingles.es/deportes/futbol/ (403), https://www.sprinter.es/ (301 a sprintersports.com, no permitido), https://ui.awin.com/merchant-profile/68158 (bloqueado)

Resultados de buscador (WebSearch; solo títulos y URL, no leídos):
- https://www.diezminutos.es/maternidad/ninos/g45751155/regalos-de-futbol-ninos/
- https://www.nike.com/es/a/regalos-para-futbolistas
- https://ui.awin.com/merchant-profile/68158 y otros perfiles de Awin citados en P4

---

## Validación del usuario (05-12-2026): APROBADO con cambios

1. Idiomas: lanzar solo en castellano, con la web preparada para añadir catalán, gallego y euskera sin reestructurar.
2. Primeras páginas aprobadas (nichos 1-6 y 18). Además, navegación por varias vías: un producto aparece en varias categorías y colecciones (mujer > botas, "más compradas", "por menos de 30 €", regalos por edad).
3. Marcas blancas de Amazon: sí, se recomiendan. Objetivo: vender cantidad.
4. Camisetas: no se restringe a tiendas oficiales; la autenticidad es responsabilidad de la tienda y se indicará en los textos legales.
5. Programas de afiliación: aún no hay ninguno identificado; el equipo no conoce las redes. Pendiente de explicar y dar de alta.
6. Dominios añadidos al entorno: ui.awin.com, sprintersports.com, futbolmania.com, decimas.es, nike.com, adidas.es, eu.puma.com.
7. Keyword Planner: pendiente; el equipo necesita instrucciones para obtenerlo.
