# ALPIE: research (paso 1 del pipeline)

Fecha: 05-12-2026. Autor: research-agent. Estado: **propuesta pendiente de validación**.
Consumido por: ux-agent, qa-agent [definition].

## 0. Alcance y limitaciones del research

- **Brief**: suficiente para el research (CLAUDE.md + respuestas del usuario al PRE). No hay
  métricas de negocio cuantificadas (objetivo de clics o ingresos); se marcan como [SUPUESTO].
- **Método**: búsqueda web real (WebSearch). **WebFetch quedó bloqueado** por la red de la
  sesión (no se resolvieron futbolemotion.com, decathlon.es, compradiccion.com ni hola.com). Por
  eso el análisis de cada competidor se basa en títulos, URL y fragmentos que devuelve el
  buscador, no en una lectura completa de cada página. Si se necesita más detalle, hay que
  permitir esos dominios en la red de la sesión.
- **Volúmenes de búsqueda y tráfico: NO disponibles.** No hay acceso a Google Keyword Planner,
  Semrush, Ahrefs ni Similarweb. Ninguna cifra de volumen de este documento es real; donde se
  habla de demanda, va marcado como [PENDIENTE] o [ESTIMACIÓN CUALITATIVA].
- **YouTube**: la búsqueda solo devolvió el canal de Fútbol Emotion. No se pudieron verificar
  creadores independientes en castellano ni sus suscriptores: [PENDIENTE].

---

## 1. Problema

Elegir botas de fútbol es una compra de baja frecuencia pero con mucho error posible: hay que
acertar a la vez con la **superficie** (FG, AG, MG, TF, IC/sala), la **talla** (varía entre
marcas: según Fútbol Emotion, 27 cm es una 42 2/3 en adidas y una 42 en Puma), la **horma**
(pie ancho o estrecho), la **gama** (de unos 25-30 € a más de 250 €) y, en fútbol base, el
**crecimiento del pie**. La oferta en España la dominan tiendas que recomiendan su propio stock
(Fútbol Emotion, Decathlon, El Corte Inglés) y medios que publican listas genéricas con enlaces
a Amazon (Hola, El Independiente, Compradicción). No hay un sitio independiente que diga
"para este jugador, esta bota, y aquí está más barata hoy".

Para **familias** (sobre todo madres y padres de jugadores de 5 a 14 años) el problema es de
conocimiento y de presupuesto: no saben qué significan las siglas de la suela, qué talla
comprar sabiendo que el pie crece, ni si merece la pena pagar más. El coste del deporte
infantil es una preocupación real: según un estudio citado por Consumer.es (mayo de 2026), una
de cada cinco familias con hijos de 5 a 18 años tiene dificultades para que practiquen deporte
y para el 44 % de ellas el equipamiento es demasiado caro. Para **jugadores amateur y
semiprofesionales** el problema es de ajuste fino (horma, material, sensaciones, comparar
gamas Elite/Pro/Academy) y de precio entre tiendas.

Impacto: para el usuario, tiempo perdido comparando, compras equivocadas (suela que no sirve
para su campo, talla mal elegida) y devoluciones. Para ALPIE, la conversión a clic de afiliado
depende de que la recomendación genere confianza; sin criterio editorial verificable no hay
diferencia frente a Amazon o a la tienda.

---

## 2. Contexto

### Usuarios

| Perfil | Contexto | Qué necesita | Cómo decide (hipótesis a validar) |
| --- | --- | --- | --- |
| **Familia de fútbol base** (madre/padre/tutor) | Móvil, inicio de temporada (agosto-septiembre) o cuando las botas se quedan pequeñas o se rompen; a menudo con prisa | Saber qué suela pide su campo, qué talla, si con velcro o cordones, y un precio razonable | Superficie del club → talla → presupuesto → que al niño o niña le guste el diseño. Primero que sea correcta, después que le guste (Fútbol Emotion, guía para padres) |
| **Jugadora o jugador amateur/semipro adulto** | Móvil y escritorio; compra por reposición o por lanzamiento | Horma, material, gama, comparar modelos y versiones, mejor precio | Superficie → horma/sensaciones → modelo/gama → precio entre tiendas → ofertas (Chollometro) |
| **Fútbol femenino** (jugadoras y familias de niñas) | Crecimiento fuerte: 127.242 licencias en 2025/26, +15,8 % (Liga F vía Artículo 14) | Saber si necesita bota específica de mujer u horma estrecha; tallas pequeñas en gama alta | Igual que el resto, más la horma. Las marcas ya lanzan modelos con horma femenina (adidas F50 Sparkfusion, Puma Future 8 Match women, según fichas de Tradeinn) |

### Negocio

- Objetivo: ingresos por afiliación (clic saliente a tienda → venta) y construir marca y
  confianza antes que volumen.
- Métrica de éxito propuesta [SUPUESTO]: CTR de la ficha a la tienda; % de usuarios que
  terminan el asistente; clics salientes por sesión; páginas indexadas que reciben tráfico
  orgánico; ventas cualificadas (umbral de 10 ventas en 30 días para la Creators API de Amazon).
- Condición previa: las redes exigen web publicada con contenido para aprobar el alta. El hito
  (15-20 botas y 4 guías) es coherente con eso.

### Mercado

- España. La RFEF superaba 1,2 millones de licencias en 2023 (Statista con datos del
  Ministerio), alrededor del 29 % de todos los federados. Fútbol femenino en máximo histórico
  (127.242 licencias en 2025/26).
- Gasto: según Flashscore (estudio de Décimas, 2026), equipar a un niño para una temporada
  cuesta de 70-95 € (iniciación) a 255-315 € (gama alta); las botas de iniciación rondan los
  25-30 €. Es un estudio comercial: usar como orientación, no como dato oficial.
- Idiomas: castellano + catalán/valenciano, gallego y euskera (ver sección 6).

### Suposiciones

- [SUPUESTO] La mayor parte del tráfico será móvil.
- [SUPUESTO] El pico de demanda es inicio de temporada (agosto-septiembre), Navidad y Black
  Friday, y lanzamientos/Mundial. Validar con Google Trends.
- [SUPUESTO] Las familias pesan más en volumen; los adultos, en ticket medio.
- [SUPUESTO] Comisiones: no hay tabla oficial verificada. Un blog cita el 10 % para calzado en
  Amazon España (Marketing4ecommerce); un directorio cita un 35 % para el programa de Fútbol
  Emotion Portugal en TradeTracker (affi.io), cifra que parece alta y debe comprobarse en la red.
  No usar estas cifras para decisiones sin verificarlas.
- [SUPUESTO] Fútbol Emotion no aparece como anunciante en Awin en lo encontrado; sus programas
  localizados están en TradeTracker (Portugal y Francia, este último pausado según Cuelinks).
  Hay que revisar en cada red qué tiendas españolas de fútbol están disponibles: es una
  dependencia crítica del catálogo.

---

## 3. Benchmark

### 3.1 Tabla resumen

| Nombre | URL | Tipo | Monetización | Formatos de contenido | Puntos fuertes | Debilidades |
| --- | --- | --- | --- | --- | --- | --- |
| Fútbol Emotion | futbolemotion.com/es | Tienda especialista + blog + YouTube | Venta directa; programa de afiliados propio en TradeTracker (PT/FR) | Blog "De Bota Negra" (cómo elegir, top 5, pies anchos/estrechos, por rango de precio, más vendidas, guía para padres), playtests en vídeo, recomendador, categorías por superficie/horma/niño | Mayor autoridad temática en castellano; contenido muy amplio; recomendador por pasos; categorías de horma estrecha y "sin cordones" niños | Solo recomienda su stock; no compara precio entre tiendas; artículos de 2020-2023 que siguen posicionando con modelos viejos; mezcla consejo y promoción; sin contenido en lenguas cooficiales localizado (tiene EN/PT/FR) |
| Decathlon | decathlon.es | Gran superficie + marketplace | Venta directa y comisión de marketplace | Guías "Las 10 mejores botas de 2026" por superficie y por menos de 100 €, "mejores botas de niños para césped artificial", "cómo elegir" (generaciones de césped artificial); categorías por gama/superficie/mujer/niñas | Precio, marca propia Kipsta (desde unos 30 €), fuerte en niños; guías actualizadas a 2026 | Sesgo a su catálogo y marketplace; precios con marcadores sin rellenar en algunas fichas; no orienta por perfil de jugador |
| Compradicción (Webedia) | compradiccion.com/guia-de-compras/mejores-botas-futbol | Medio de guías de compra | Afiliación | Guía larga "Mejores botas de fútbol: cuál comprar según la superficie y el estilo de juego" con precio por modelo | Estructura por superficie (FG, AG, MG, SG, IC, TF) y estilo, explicación de siglas | Una sola guía generalista; precios estáticos que caducan; sin herramienta ni fichas |
| Hola.com Selección | hola.com/seleccion/... | Medio lifestyle con sección de compras | Afiliación (Amazon), con aviso de comisión | "7 botas de fútbol para niños por menos de 30 €", "zapatillas de fútbol para niños" | Ataca la intención familia + presupuesto; aviso de afiliación visible | Sin criterio técnico profundo; incluye marcas blancas de Amazon; fecha y precios caducan |
| El Independiente "De tiendas" | elindependiente.com/de-tiendas/2024/08/21/botas-futbol | Medio generalista, sección de compras | Afiliación Amazon ("Comprar en Amazon") | Top 10 mejores botas 2024 | Autoridad de dominio de medio | Contenido de 2024 sin actualizar; un solo comercio; genérico |
| Chollometro | chollometro.com/categorias/botas-de-futbol | Comunidad de ofertas | Afiliación en los enlaces de chollos | Categoría de ofertas, chollos más votados, mini guía de compra | Precio actualizado y señal social (votos, comentarios) | Ninguna recomendación por jugador; ofertas efímeras |
| El Corte Inglés / Tradeinn (Goalinn) | elcorteingles.es; tradeinn.com/goalinn/es | Tiendas generalistas/online | Venta directa | Categorías, fichas con descripción de marca | Catálogo amplio; Tradeinn detalla horma femenina en fichas | Sin consejo editorial independiente |
| Footy Headlines ES | footyheadlines.com/es | Medio de noticias y filtraciones | Publicidad | "Boot watch", votación de mejores botas 2025 | Audiencia apasionada, novedad | No orientado a compra ni a fútbol base |

Referencias internacionales (no competidores directos en España; se usan como referencia de
patrón):

| Nombre | URL | Qué aporta como referencia |
| --- | --- | --- |
| Nike Boot Guide | nike.com/.../football/shoe-guide | Asistente de marca: estilo de juego y superficie. Solo recomienda Nike |
| Sports Direct Football Boot Finder | sportsdirect.cz/football-boot-finder | Asistente de tienda: pie y estilo de juego, filtra su stock |
| Ultra Boot Finder | ultrafootball.com/blogs/ultra-mag/say-hello-to-the-ultra-boot-finder | Asistente por forma de pie y estilo; v1 limitado a Nike |
| Nike Kids' Football Boot Fit Guide | nike.com/gb/fit-guide-kids-football-boots | Guía de ajuste infantil (ajustado pero sin apretar, talón fijo) |
| TestIX | testix.co.uk/test/best-football-boots | Pruebas con criterios (ajuste, tracción, durabilidad, confort, valor) + tabla comparativa con peso y puntuación + análisis de reseñas de clientes |
| PriceSpy UK | pricespy.co.uk/best-of/football-boots | Ranking con comparación de especificaciones (tipo de taco, uso, género) unido a comparador de precios |
| footballboots.co.uk | footballboots.co.uk | Comparador de precios específico de botas: el modelo más parecido a la parte "ofertas" de ALPIE |
| FourFourTwo | fourfourtwo.com/features/best-football-boots | Guías de compra por necesidad (ligeras, velocidad) |
| SoccerCleats101 | soccercleats101.com | Base de datos de pesos medidos (talla 9 US) |
| Sports Direct fit guide | us.sportsdirect.com/the-zone/football/boots-by-brand-fit-and-feel-guide | Guía de horma por marca (pie ancho/estrecho) |

### 3.2 Detalle de los tres competidores principales

#### Competidor 1: Fútbol Emotion
- URL: https://www.futbolemotion.com/es
- Cómo resuelve el problema: blog muy extenso ("De Bota Negra", "Directo del horno") con guías
  de elección (incluida una guía para padres), rankings ("las más vendidas", "por rango de
  precio", "top 5 más cómodas", "para pies anchos/estrechos", "para hierba artificial"),
  recomendador por pasos (talla → terreno → presupuesto en tramos <75 €, 75-150 €, >150 € →
  material) y vídeos de playtest.
- Patrones UX: asistente por pasos de respuesta única; categorías por superficie, horma, niño y
  cierre (sin cordones); guía de tallas con equivalencias por marca.
- Mejor que otros en: profundidad y volumen de contenido; vídeo; criterio de "no hay botas por
  posición, elige por sensaciones".
- Peor que otros en: independencia (solo su stock, sin comparar precios); actualización
  (artículos de 2020-2023 todavía visibles); no pregunta edad, nivel ni horma en el recomendador
  según lo encontrado.

#### Competidor 2: Decathlon
- URL: https://www.decathlon.es/es/deportes/futbol/botas-ninos y guías en /es/c/htc/...
- Cómo resuelve el problema: guías "las 10 mejores" por superficie y precio (<100 €), guía
  infantil para césped artificial, "cómo elegir" con generaciones de césped artificial;
  catálogo enorme con marketplace.
- Patrones UX: listas "top 10" ligadas a categoría; categorías por gama, superficie, mujer,
  niñas; marketplace con "vendido por".
- Mejor que otros en: precio de entrada y contenido para familias; guías actualizadas a 2026.
- Peor que otros en: sesgo a su catálogo; precios no siempre fiables en ficha; no orienta por
  perfil ni horma.

#### Competidor 3: Medios con afiliación (Compradicción, Hola, El Independiente)
- URL: https://www.compradiccion.com/guia-de-compras/mejores-botas-futbol;
  https://www.hola.com/seleccion/20250901848401/botas-futbol-ninios-menos-30-euros/;
  https://www.elindependiente.com/de-tiendas/2024/08/21/botas-futbol/amp/
- Cómo resuelve el problema: artículos "las X mejores" con botón a Amazon u otra tienda y aviso
  de comisión.
- Patrones UX: lista numerada con tarjeta de producto, precio y botón de compra; breve guía de
  siglas de suela.
- Mejor que otros en: autoridad de dominio para posicionar términos genéricos; captan la
  intención "barato/niños".
- Peor que otros en: sin pruebas reales ni criterio verificable; precios estáticos que
  caducan; una sola tienda; sin actualización (2024).

---

## 4. Patrones detectados

### Estándar esperado (must-have)

1. **La superficie es la primera pregunta.** Todas las guías empiezan por el terreno y
   explican las siglas FG/AG/MG/SG/TF/IC (Fútbol Emotion, Decathlon, Compradicción,
   Chollometro, Nike). ALPIE debe filtrar y preguntar por superficie primero.
2. **Explicar la talla y el ajuste.** Equivalencias por marca y medición en cm (Fútbol
   Emotion); ajustado pero sin apretar, talón fijo, medir con las medias de jugar (Nike kids
   fit guide). Chollometro desaconseja comprar "un número más".
3. **Tramos de presupuesto.** Rangos de precio en recomendador y guías (Fútbol Emotion <75 /
   75-150 / >150 €; Decathlon <100 €; Hola <30 €).
4. **Rankings "las X mejores" por necesidad** (superficie, precio, comodidad, pie ancho, niños).
5. **Asistente por pasos de respuesta única** (Fútbol Emotion, Nike, Sports Direct, Ultra):
   3-4 preguntas, resultado con productos.
6. **Aviso de afiliación visible** en medios (Hola) y precio con fecha (exigido por Amazon).
7. **Categorías de niño y mujer/niña** separadas (Decathlon, Fútbol Emotion, El Corte Inglés).
8. **Cierre sin cordones/velcro** como filtro para los más pequeños (Fútbol Emotion).

### Oportunidades de diferenciación

1. **Recomendación independiente multitienda.** Ningún competidor español combina criterio
   editorial y comparación de precio entre tiendas: las tiendas recomiendan su stock y los
   medios enlazan a una sola tienda. Evidencia: Fútbol Emotion y Decathlon solo enlazan a su
   catálogo; Hola y El Independiente solo a Amazon. La referencia más parecida
   (footballboots.co.uk, PriceSpy) es británica.
2. **Asistente que pregunta lo que importa a familias.** Los asistentes encontrados preguntan
   talla, terreno, presupuesto, material o estilo, pero no edad, nivel, horma ni cierre (según
   lo verificado). Un asistente con ruta "hijo/hija" y ruta "para mí" cubre un hueco.
3. **Fútbol base como eje, no como subcategoría.** Para familias solo hay una guía para padres
   (Fútbol Emotion), una guía infantil de césped artificial (Decathlon) y una lista de menos de
   30 € (Hola). Huecos: primeras botas por edad, cuánto margen de talla dejar y cada cuánto
   cambiarlas, una bota para natural y artificial (FG/MG), botas para fútbol sala escolar.
4. **Fútbol femenino con criterio.** El crecimiento es del 15,8 % anual en licencias y las
   marcas ya lanzan hormas femeninas, pero el contenido encontrado son categorías de tienda o
   fichas de producto; no se encontró una guía editorial independiente en castellano sobre
   "¿necesito bota de mujer?" o "horma estrecha vs. modelo femenino".
5. **Frescura verificable.** Los rankings de los competidores caducan (2021, 2023, 2024 aún
   indexados). Rankings vivos con fecha de actualización, precio con hora y "sustituye al
   modelo X" son una ventaja directa del importador diario.
6. **Lenguas cooficiales.** Búsquedas en catalán, gallego y euskera sobre cómo elegir botas no
   devolvieron ninguna guía editorial en esas lenguas (solo fichas de Nike en catalán y
   contenido en castellano o inglés). Competencia casi nula; la demanda está sin medir.
7. **Comparador de 3 con datos homogéneos.** Solo TestIX y PriceSpy (UK) presentan tablas
   comparativas de especificaciones; en España no se encontró ninguno.
8. **Desmontar mitos** ("bota por posición"): Fútbol Emotion ya dice que no existen botas por
   posición; ALPIE puede usar "perfil de juego/sensaciones" en lugar de posición y captar la
   búsqueda "botas para defensa/delantero" con una respuesta honesta.

---

## 5. Nichos y familias de términos para SEO

**Aviso: sin volúmenes.** Las familias se deducen de lo que posicionan los competidores y de la
lógica de la decisión de compra. Priorizar con Keyword Planner o Semrush antes de producir.

| Familia | Ejemplos de términos (castellano) | Competencia observada | Prioridad propuesta |
| --- | --- | --- | --- |
| Genéricos "mejores" | mejores botas de fútbol 2026, botas de fútbol calidad precio | Muy alta (Decathlon, Fútbol Emotion, medios) | Baja al inicio; meta a largo plazo |
| Fútbol base / niños | botas de fútbol niño, primeras botas de fútbol, botas fútbol niño velcro, botas sin cordones niño, botas niño césped artificial, qué talla de botas para un niño | Media (Decathlon, Fútbol Emotion, Hola) | **Alta** (núcleo de marca) |
| Por edad/categoría | botas para prebenjamín, benjamín, alevín, infantil | No se encontró contenido específico [PENDIENTE de volumen] | Alta si hay demanda |
| Fútbol femenino | botas de fútbol mujer, botas de fútbol niña, horma femenina | Baja-media (categorías de tienda) | **Alta** |
| Superficie | botas césped artificial, botas AG vs FG, botas multitaco, botas turf, zapatillas fútbol sala, botas tierra | Media-alta | Alta (es la primera decisión) |
| Horma/pie | botas pies anchos, botas pie estrecho, botas más cómodas | Media (Fútbol Emotion, varias de 2021) | Alta |
| Presupuesto | botas de fútbol baratas, menos de 30/50/100 € | Media (Decathlon, Hola) | Alta |
| Perfil de juego | botas para defensa, delantero, portero, velocidad, control | Media | Media |
| Comparativas X vs Y | Mercurial vs Phantom, Predator vs Copa, Academy vs Pro vs Elite | Baja-media en castellano [PENDIENTE] | Media-alta (encaja con el comparador) |
| Talla | talla botas adidas vs Nike, cómo saber mi talla de botas | Media (Fútbol Emotion) | Alta (guía fija) |
| Cuidado | cómo limpiar botas de fútbol, cuánto duran unas botas | [PENDIENTE] | Media |
| Ofertas/temporada | botas de fútbol Black Friday, vuelta al cole botas | Alta (Chollometro) | Media, estacional |

### Lenguas cooficiales

- Resultado observado: búsquedas como "botes de futbol nens com triar", "millors botes de
  futbol gespa artificial", "botas de fútbol nenos como escoller" y "futbol botak haurrentzat
  nola aukeratu" devolvieron contenido en castellano o inglés; en catalán solo aparecen
  páginas de producto y categoría de Nike (nike.com/es/ca). No se encontró ninguna guía
  editorial en catalán, gallego ni euskera.
- Lectura: **competencia editorial prácticamente nula** en esas lenguas, pero **demanda sin
  medir** [PENDIENTE]. Es razonable pensar [ESTIMACIÓN CUALITATIVA] que buena parte de los
  usuarios bilingües busca en castellano en temas de compra, por lo que el volumen en catalán
  probablemente sea relevante y en gallego y euskera menor.
- Términos semilla: catalán "botes de futbol", "botes de futbol nen/nena", "gespa artificial",
  "futbol sala sabatilles"; gallego "botas de fútbol", "céspede artificial" (muy próximo al
  castellano, riesgo de canibalización); euskera "futbol botak", "belar artifiziala".
- Recomendación: lanzar castellano completo + catalán en guías clave y portada; gallego y
  euskera en guías clave tras medir. Traducción revisada por nativos (no automática sin
  revisión) por la regla "marca y confianza". hreflang y URL por idioma desde el inicio, como
  ya fija CLAUDE.md.

---

## 6. Formatos de contenido recomendados

1. **Categorías que funcionan como blog (hub).** Cada categoría (p. ej. "Botas para césped
   artificial", "Botas para niños", "Botas de mujer") = texto editorial corto arriba
   (cortita y al pie: qué elegir y por qué), "nuestra selección" (3-5 recomendadas con
   motivo), listado filtrable debajo y FAQ al final. Así una sola URL capta la intención
   informativa y la transaccional.
2. **Rankings vivos "las X mejores…"** por necesidad (superficie, presupuesto, edad, horma,
   mujer), con fecha de actualización visible, criterio de selección explícito y precio desde
   el importador. Evitar el top genérico al principio.
3. **Comparativas X vs Y** generadas sobre el comparador con datos homogéneos de la tabla
   botas (superficie, gama, horma, peso si hay fuente) y una conclusión editorial ("si eres…,
   elige…").
4. **Guías evergreen** (ya previstas): primeras botas, talla, superficies, cuidado; añadir
   "¿necesito bota de mujer?" y "gamas Elite, Pro, Academy, Club: qué cambia".
5. **Fichas de bota** con veredicto corto, "para quién sí / para quién no", tabla de ofertas
   por tienda con fecha y hora, y alternativas más baratas o de otra horma.
6. **Bloque "Criterio de vestuario"**: consejo práctico breve reutilizable en categorías y
   fichas (señal de experiencia, que Google valora en reseñas de producto).
7. **Vídeo**: [PENDIENTE de decisión]; Fútbol Emotion domina el playtest en castellano.

Notas de calidad (Google): las guías de reseñas de producto valoran la experiencia de primera
mano, fotos o vídeo propios, pros y contras, comparar con alternativas y ofrecer más de una
tienda; los enlaces de afiliado marcados como tales (rel="sponsored") no son un problema
(resumen de Practical Ecommerce y Google Search Central, política de abuso de reputación de
sitio, nov. 2024).

---

## 7. Enfoque recomendado

Priorizar **fútbol base y femenino por superficie** como eje de marca y de SEO, con un
asistente corto que lleva a una selección razonada y una tabla de ofertas multitienda. No
competir al principio por "mejores botas de fútbol" genérico.

1. Portada con doble entrada (familia / para mí), que se convierte en la primera pregunta del
   asistente.
2. Asistente de 4 preguntas: superficie, edad o nivel, presupuesto y pie/cierre (en la ruta
   familia: velcro o cordones; en la ruta adulto: horma). Talla fuera del asistente (filtro de
   disponibilidad en la ficha) para no alargarlo. [SUPUESTO a validar con el equipo]
3. Resultado: 3 recomendaciones con el motivo en una línea y enlace a ficha y comparador.
4. Categorías-hub por superficie, edad, mujer y presupuesto.
5. Fichas con ofertas fechadas y alternativas.

- Complejidad: **medium** (contenido y datos son el trabajo pesado; la UI es estándar).
- Riesgos UX:
  - Catálogo pequeño al inicio (15-20 botas): el asistente puede devolver poco o nada.
    Necesita estado "sin coincidencia exacta" con la alternativa más cercana y el motivo.
  - Precio que no coincide con la tienda por retraso del feed: pérdida de confianza.
    Mostrar fecha y hora y ocultar ofertas antiguas.
  - Tallas infantiles no disponibles en algunas tiendas: indicar disponibilidad por talla si
    el feed lo trae; si no, decirlo.
  - Sin fotos al inicio: las tarjetas deben funcionar sin imagen (ilustración genérica).
  - Familias no saben su superficie: la primera pregunta necesita ayuda visual y una opción
    "no lo sé / varias" que lleve a FG/MG o AG.
  - Exceso de vocabulario técnico (siglas, gamas): microcopy en lenguaje llano.
  - Multilingüe: que el asistente y los filtros tengan traducción completa o no se ofrezcan a
    medias.
  - Banner de cookies y avisos de afiliación que tapan el contenido en móvil.

Dependencias técnicas: disponibilidad real de tiendas de fútbol españolas en Awin,
Tradedoubler y Webgains (sin verificar); calidad del EAN y de la talla en los feeds; cálculo
de puntuación del asistente sobre la tabla botas (superficie, gama, perfil, horma); hreflang.

---

## 8. Patrones UX aplicables del skill ux-flow-patterns

| Funcionalidad ALPIE | Patrón del skill | Qué aplicar | Desviación justificada |
| --- | --- | --- | --- |
| Asistente "Encuentra tu bota" | Formulario multipaso + Onboarding | Progreso visible (paso 1 de 4); volver atrás sin perder respuestas; máximo de pasos bajo; resultado de valor en menos de 60 s | Sin "resumen de pago" ni validación de campo; respuestas de opción única con avance automático. Opción "Saltar / no lo sé" en cada paso (del patrón onboarding) |
| Catálogo con filtros | Search | Filtros en chips o panel, filtros activos visibles con "limpiar", número de resultados, ordenación en desplegable, estados sin resultados con sugerencia, skeleton al cargar | Sin búsqueda en tiempo real al inicio [SUPUESTO]: con 15-20 botas basta con filtros |
| Comparador de 3 | Sin patrón en el skill | Referencia externa: tabla de especificaciones (TestIX, PriceSpy). Estados: 0, 1, 2 o 3 seleccionadas; límite alcanzado | Nuevo patrón: documentar en el skill tras validarlo |
| Ficha + ofertas | Dashboard (dato desactualizado) | Indicar última actualización del precio; error o vacío por sección sin romper la página | Adaptado: no es dashboard, pero aplica la regla de frescura |
| Antipatrones | Tabla del skill | Nada de loader global; mensajes de error accionables ("no hay oferta disponible ahora, mira estas 2 alternativas") | - |

---

## 9. Boceto UX (low fidelity)

- **Pantalla 1: Portada** → elegir ruta y entender la propuesta → bloques: propuesta de valor
  en una línea; dos accesos grandes "Para mi hijo o hija" / "Para mí"; acceso directo por
  superficie; guías destacadas; bloque de confianza (criterio, independencia, aviso de
  afiliación); selector de idioma.
- **Pantalla 2: Asistente (4 pasos, una pregunta por pantalla)** → recoger el perfil →
  bloques: progreso 1/4; pregunta; opciones con ayuda breve (¿qué es AG?); "no lo sé"; volver.
  - Ruta familia: superficie → edad/categoría → presupuesto → cierre (velcro/cordones/da igual).
  - Ruta para mí: superficie → nivel/frecuencia → presupuesto → horma/sensación.
- **Pantalla 3: Resultado** → mostrar la recomendación → bloques: resumen de respuestas
  editable; 3 botas con motivo en una línea y precio desde (con fecha); "comparar estas 3";
  enlace a guía relacionada; estado sin coincidencia exacta.
- **Pantalla 4: Categoría-hub / Catálogo** → explorar y posicionar → bloques: texto editorial
  corto; "nuestra selección"; filtros (superficie, edad/talla, género, gama/precio, horma,
  cierre, marca); contador; ordenación; listado; FAQ; guías relacionadas.
- **Pantalla 5: Ficha de bota** → decidir y salir a tienda → bloques: veredicto; para quién
  sí/no; datos técnicos (solo con fuente); tabla de ofertas por tienda (precio, disponibilidad,
  fecha y hora, botón a tienda con aviso); alternativas; añadir al comparador.
- **Pantalla 6: Comparador** → decidir entre 2-3 → bloques: columnas por bota; filas
  homogéneas (superficie, gama, horma, precio desde, para quién); conclusión editorial; quitar
  o cambiar bota; ir a la ficha.
- **Pantalla 7: Guía** → resolver dudas y posicionar → bloques: respuesta corta arriba;
  desarrollo; "Criterio de vestuario"; botas recomendadas; CTA al asistente.
- **Transversales**: aviso de afiliación, banner de cookies, páginas legales, selector de idioma.

Flujo: Portada → [hijo/hija | para mí] → Asistente (4 pasos) → Resultado → [Ficha → Tienda
externa] o [Comparador → Ficha → Tienda]. Entradas desde buscador: Guía o Categoría-hub →
Ficha → Tienda, con CTA al asistente en cada página.

Decisiones clave: (1) la superficie es siempre la primera pregunta y el primer filtro; (2) la
talla no se pregunta en el asistente [SUPUESTO]; (3) "no lo sé" siempre disponible; (4) el
precio siempre con fecha y hora; (5) sin coincidencia exacta nunca es una pantalla vacía.

---

## 10. Riesgos

- **Negocio**: sin tiendas de fútbol españolas en las redes elegidas, el catálogo depende de
  generalistas o de Amazon (fase manual). Verificar disponibilidad antes de diseñar el
  importador.
- **SEO**: autoridad de dominio nueva frente a Decathlon, Fútbol Emotion y medios; el contenido
  "las 10 mejores" sin experiencia propia se valora poco. Sin fotos propias al inicio se
  debilitan las señales de experiencia.
- **Confianza**: precios desactualizados o aviso de afiliación poco claro.
- **Legal**: aviso de afiliación, cookies, reglas de Amazon (imágenes y precio con fecha).
- **Multilingüe**: coste de mantener cuatro idiomas con revisión humana; contenido traducido a
  medias perjudica la marca.
- **Datos**: tallas y EAN incompletos en feeds; peso y especificaciones sin fuente (la regla es
  dejar el campo vacío).

---

## 11. Preguntas abiertas para validar

1. ¿Qué tiendas concretas hay ya identificadas en Awin, Tradedoubler y Webgains (Fútbol
   Emotion, Decathlon, El Corte Inglés, Tradeinn, marcas)? Condiciona catálogo y comparación.
2. ¿Aceptáis que la talla quede fuera del asistente y las 4 preguntas sean superficie, edad o
   nivel, presupuesto y cierre u horma?
3. ¿Contamos con acceso a una herramienta de palabras clave (Keyword Planner, Semrush) para
   medir volúmenes en castellano y en lenguas cooficiales antes del plan editorial?
4. ¿Prioridad de idiomas en el lanzamiento: todos a la vez o castellano + catalán primero?
5. ¿Habrá pruebas propias de botas (fotos o vídeo del equipo) para reforzar la experiencia?
6. ¿Las 15-20 botas iniciales se eligen para cubrir superficies y edades (fútbol base,
   femenino) o por popularidad?
7. ¿Se puede permitir el acceso de la sesión a futbolemotion.com, decathlon.es,
   compradiccion.com y hola.com para ampliar el benchmark con lectura completa?
8. ¿Métrica principal para el primer trimestre: clics salientes, asistentes completados o
   tráfico orgánico?

---

## Fuentes

- Fútbol Emotion, guía para padres: https://www.futbolemotion.com/es/blogs/de-bota-negra/guia-para-padres-como-elegir-las-botas-de-futbol-de-tus-hijos
- Fútbol Emotion, recomendador: https://www.futbolemotion.com/es/recomendador/botas-de-futbol
- Fútbol Emotion, talla: https://www.futbolemotion.com/es/blogs/de-bota-negra/como-saber-mi-talla-correcta-de-zapatillas-y-botas-de-futbol
- Fútbol Emotion, por posición: https://www.futbolemotion.com/es/blogs/de-bota-negra/que-bota-escoger-en-funcion-de-vuestra-posicion-en-el-campo
- Fútbol Emotion, por rango de precio: https://www.futbolemotion.com/es/blogs/el-diario-de-futbol-emotion/las-mejores-botas-de-futbol-por-rango-de-precio
- Fútbol Emotion, pies anchos: https://www.futbolemotion.com/es/blogs/de-bota-negra/mejores-botas-de-futbol-para-pies-anchos
- Fútbol Emotion, horma estrecha: https://www.futbolemotion.com/es/categoria/botas-de-futbol/horma-estrecha
- Fútbol Emotion, mujer: https://www.futbolemotion.com/es/categoria/botas-de-futbol/mujer
- Fútbol Emotion, niños sin cordones: https://www.futbolemotion.com/es/categoria/botas-de-futbol/ninos/sin-cordones
- Fútbol Emotion, hierba artificial: https://www.futbolemotion.com/es/blogs/de-bota-negra/top-botas-de-futbol-para-hierba-artificial
- Decathlon, mejores botas: https://www.decathlon.es/es/c/htc/las-mejores-botas-de-futbol-calidad-precio_5c27c774-8831-4b89-a979-3fd279f1b383
- Decathlon, niños césped artificial: https://www.decathlon.es/es/c/htc/las-mejores-botas-de-futbol-de-ninos-para-cesped-artificial_0f9ec189-286b-4669-b9db-41f01b1d07b1
- Decathlon, cómo elegir: https://www.decathlon.es/es/c/htc/como-elegir-mis-botas-de-futbol_e762739b-059e-4470-8d38-b088b684fedd
- Decathlon, botas niños: https://www.decathlon.es/es/deportes/futbol/botas-ninos
- Compradicción: https://www.compradiccion.com/guia-de-compras/mejores-botas-futbol
- Hola, botas niños <30 €: https://www.hola.com/seleccion/20250901848401/botas-futbol-ninios-menos-30-euros/
- El Independiente: https://www.elindependiente.com/de-tiendas/2024/08/21/botas-futbol/amp/
- Chollometro: https://www.chollometro.com/categorias/botas-de-futbol
- El Corte Inglés niños: https://elcorteingles.es/deportes/ninos/zapatillas-y-botas/futbol
- Tradeinn (adidas F50 Sparkfusion mujer): https://www.tradeinn.com/goalinn/es/adidas-botas-de-futbol-para-mujer-f50-sparkfusion-league-low-fg-ag/142723247/p
- Tradeinn (Puma Future 8 Match women): https://www.tradeinn.com/goalinn/es/puma-botas-de-futbol-future-8-match-fg-ag-womens/141104671/p
- Footy Headlines ES: https://www.footyheadlines.com/es/las-mejores-botas-de-futbol-de-2025-vota-ahora.html
- Nike, catálogo en catalán: https://www.nike.com/es/ca/w/gespa-artificial-futbol-calcat-1gdj0z8y8d7zy7ok
- Nike Boot Guide: https://www.nike.com/sg/football/shoe-guide
- Nike Kids fit guide: https://www.nike.com/gb/fit-guide-kids-football-boots
- Sports Direct Boot Finder: https://www.sportsdirect.cz/football-boot-finder
- Ultra Boot Finder: https://ultrafootball.com/blogs/ultra-mag/say-hello-to-the-ultra-boot-finder
- TestIX: https://testix.co.uk/test/best-football-boots
- PriceSpy UK: https://pricespy.co.uk/best-of/football-boots
- footballboots.co.uk: https://footballboots.co.uk/
- FourFourTwo: https://www.fourfourtwo.com/features/best-football-boots
- SoccerCleats101: https://www.soccercleats101.com/?p=15608
- Sports Direct fit guide: https://us.sportsdirect.com/the-zone/football/boots-by-brand-fit-and-feel-guide
- Flashscore (coste de equipar a un niño): https://www.flashscore.es/noticias/futbol-cuanto-gastan-familias-equipar-hijos-jugar/OOfsNWoo/
- Consumer.es (coste del deporte infantil): https://www.consumer.es/bebe/coste-deporte-infantil-barrera-con-efectos-salud-menores?client_id=125118
- Artículo 14 (licencias femeninas 2025/26): https://www.articulo14.es/deportes/el-futbol-femenino-sigue-cosechando-records-las-licencias-sobrepasan-las-120-000-en-espana-20260622.html
- Statista (federados de fútbol): https://es.statista.com/estadisticas/1229465/futbol-numero-de-federados-en-espana
- affi.io (Fútbol Emotion en TradeTracker): https://affi.io/m/futbol-emotion
- Cuelinks (Fútbol Emotion FR): https://www.cuelinks.com/campaigns/futbol-emotion-fr-futbol-affiliate-program
- Marketing4ecommerce (Amazon Afiliados): https://marketing4ecommerce.net/como-funciona-amazon-afiliados-paso-paso/
- Google, política de abuso de reputación de sitio: https://developers.google.com/search/blog/2024/11/site-reputation-abuse?hl=en
- Practical Ecommerce (reseñas de producto y afiliados): https://www.practicalecommerce.com/how-affiliates-address-googles-product-review-updates
