# Cortita y al pie: usabilidad (paso 4 del pipeline)

Fecha: **05-12-2026**. Autor: usability-agent. Versión: **v1**. Estado: **propuesta, pendiente de
validación del usuario**.
Marca: "Cortita y al pie" (donde los documentos anteriores dicen ALPIE, léase así).
Consumido por: dev-agent, qa-agent [implementation], ui-agent y design-system-agent (los
hallazgos marcados "resolver ya" afectan a componentes del design system).

---

## 0. Entradas y límites de esta revisión

| Entrada | Estado | Efecto |
| --- | --- | --- |
| `CLAUDE.md` | Leído (decisiones vigentes al 05-12-2026) | Reglas de precio, afiliación, imágenes, texto público |
| `docs/pipeline/01-research.md` | Leído (personas basadas en búsquedas, no en entrevistas) | Contexto de frustraciones |
| `docs/pipeline/02-ux.md` v2 | Leído completo, con validación final (A1-A4) | Fuente de personas, flujos F1-F6, estados E1-E13, decisiones D1-D24 |
| `docs/pipeline/03-seo-strategy.md` | Leído (mapa de páginas, 7.1-7.4, 7.7, 7.10, validación Q1-Q15) | URLs, indexación, filtros no indexables, regalos "baratos", Navidad en el hub |
| `docs/PENDIENTES.md` | Leído y actualizado (sección 8 nueva) | Todo lo que aquí se aplaza está apuntado allí |
| Skill `heuristics-nielsen` | Aplicado | Escala ✅ / ⚠️ / ❌ por pantalla |
| **ui-agent (wireframes, UI final)** | **No existe todavía** (el pipeline de este proyecto pone la usabilidad antes del diseño visual) | Se evalúan flujos, estructura, textos y estados, no la interfaz visual. Repetir una revisión corta sobre wireframes (apuntado en PENDIENTES) |
| **qa-agent [design]** | **No existe todavía** | No hay issues previos que consolidar |
| **Feedback real de usuarios** | **No hay** (respuesta del usuario al PRE) | Todo lo que sigue es **simulación** con las personas del UX y los escenarios extremos pedidos. Ningún dato de comportamiento procede de usuarios reales. Las severidades son una estimación razonada, no una medida |

Personas usadas: solo las del ux-agent (Marta, Carmen, Dani). Los cinco escenarios extremos los
ha pedido el usuario y se tratan como **variantes de contexto** de esas personas, no como
personas nuevas: el abuelo o la abuela es una Carmen con poca soltura en el móvil; la madre con
prisa y mala cobertura es una Marta en el campo; el niño o la niña que entra solo es el
destinatario de Marta o de Carmen que busca por su cuenta; quien llega por WhatsApp es un
miembro del grupo de familias del Escenario 2b; quien llega a un producto agotado es Dani (o
Marta) desde Google.

---

## 1. Tareas evaluadas

| # | Tarea | Persona / escenario | Inicio | Criterio de éxito |
| --- | --- | --- | --- | --- |
| T1 | Elegir botas de césped artificial por menos de 30 € para Leo (9 años) | Marta | Google → `/botas-de-futbol/por-menos-de-30-euros/` | Sale a una tienda con una bota de suela correcta (AG o válida para artificial), infantil, ≤ 30 € comprobados, sabiendo que la talla la elige en la tienda |
| T2 | Encontrar botas sin cordones para Vega (6 años) con el asistente | Marta | Portada → "Para mi hijo o hija" → "Encuentra tu bota" | Ve 3 botas infantiles de césped artificial, con velcro o sin cordones, y entiende si se ha relajado algo |
| T3 | Proponer 2-3 regalos al entrenador y compartirlos con el grupo | Marta (Escenario 2b) | `/regalos-de-futbol/entrenador/` | El grupo recibe por WhatsApp un enlace que abre la misma selección y entiende qué es |
| T4 | Elegir un regalo de 20-40 € para Hugo (11 años) sin saber su talla | Carmen | Google → `/regalos-de-futbol/ninos-11-y-12-anos/` | Sale a tienda con un regalo que no necesita talla (o que sabe que la necesita) dentro del tramo |
| T5 | Usar el asistente sin saber en qué campo juega Hugo | Carmen | Hub de botas → asistente | Llega a una recomendación sin elegir una suela equivocada, o entiende qué tiene que averiguar antes |
| T6 | Comprar las adidas F50 Club en talla 43 al mejor precio | Dani | Buscador "f50 club" | Ve la tabla de ofertas en su talla, ordenada por precio y con fecha, y sale a la tienda más barata |
| T7 | Comparar 3 modelos de botas | Dani | Categoría → "Comparar" | Ve las diferencias de 3 botas del mismo tipo y abre las ofertas de la elegida |
| X1 | Regalar por primera vez (Reyes) sin soltura con el móvil | Abuelo o abuela (variante de Carmen) | Google en el móvil: "regalo de futbol para niño de 8 años" | Elige un regalo adecuado a la edad y presupuesto y llega a la tienda sin perderse |
| X2 | Comprar espinilleras para Vega desde el campo, con prisa y mala cobertura | Madre (variante de Marta) | Google móvil 3G: "espinilleras niña 6 años" | Ve opciones con precio y sale a una tienda en menos de 2 minutos aunque la red falle |
| X3 | Buscar "las botas de Mbappé" sin un adulto | Niño o niña de 10-12 años | Google móvil: "botas de mbappe niño" | Entiende qué botas son, cuál es la de niño y cómo pedírsela a su familia |
| X4 | Abrir un enlace recibido por WhatsApp | Miembro del grupo de familias | Enlace a selección de regalos o a una ficha, en el navegador de WhatsApp | Entiende qué le han enviado, ve precios actuales y puede opinar o comprar |
| X5 | Llegar desde Google a un producto agotado | Dani (o Marta) | Google: "adidas predator club niño" → ficha sin ofertas activas | Entiende que no hay stock en las tiendas seguidas y encuentra una alternativa equivalente |

---

## 2. Simulación por persona y escenario (recorridos paso a paso)

Formato: cada paso con lo que hace la persona, lo que ve según el UX/SEO aprobados y la
fricción (con el código del problema de la sección 4 entre corchetes).

### 2.1 Marta ejecutando T1 (botas < 30 € para Leo, desde Google)

1. **Llega a la colección** "Las N mejores botas por menos de 30 €". Lee el criterio (2-3 líneas),
   fecha de actualización y aviso de afiliación. Fricción: el banner de cookies aparece encima a la
   vez; si además se añade el aviso de afiliación como franja fija, la primera pantalla es casi
   toda avisos [U7].
2. **Escanea la lista numerada**. Ve "desde 24,99 € en 3 tiendas" y debajo, en pequeño, "Precio
   consultado hace 9 días, puede haber cambiado". No lo lee (prisa). Fricción: el producto está en
   una lista que **promete** "menos de 30 €" con un precio de hace 9 días [U4].
3. **Filtra** Público = Niño/niña y Superficie = Césped artificial. Cada toque cambia la URL. Fricción
   leve: en móvil, si cada toque recarga resultados, con 2 filtros son 2 esperas [U8].
4. **No entiende "AG/MG"** y toca la ayuda: explicación en una frase. Correcto.
5. **Abre una bota**. La miga de pan dice "Inicio › Botas de fútbol › Niños" (categoría principal),
   no "por menos de 30 €". Correcto para ella (sigue en botas), pero el enlace de vuelta a su
   selección no existe salvo el "Atrás" del navegador [U5].
6. **Selector de talla**: no sabe la talla de memoria ("la mirará en casa"). Toca "No sé su talla" →
   guía en panel. Se da cuenta de que necesita el pie de Leo. Abandono probable aquí **si no
   puede guardar** la bota para luego: "Guardar" existe (favoritos locales). Correcto si es visible
   junto al selector de talla.
7. **Mira la tabla de ofertas** en el móvil: tienda, precio, envío ("ver en tienda"),
   disponibilidad, fecha y hora, indicación de antigüedad, "¿El precio no coincide?", botón. Fricción
   alta: siete datos por fila en 360 px [U6].
8. **Toca "Ver en [tienda]"** → pestaña nueva. Ya no vuelve: cierra la pestaña de la tienda y la de
   Cortita y al pie queda olvidada. El "¿Te ha servido?" y "lo siguiente que suele necesitar"
   (espinilleras, medias) colocados **después** de la salida no se ven [U18].

Resultado: tarea completada con riesgo de **precio que no coincide** en la tienda (U4) y fatiga
en la tabla (U6). Riesgo de abandono: paso 6 (talla) y paso 7 (tabla).

### 2.2 Marta ejecutando T2 (asistente para Vega)

1. **P1 "¿Quién va a jugar con las botas?"** → "Un niño o una niña". Sin duda. Avance automático.
2. **P2 "¿En qué tipo de campo juega casi siempre?"** → "Césped artificial" (lo sabe por el club).
   La ayuda "Hierba de plástico, con bolitas negras de goma" la confirma. Correcto.
3. **P3 "¿Cuánto quieres gastar como máximo?"** → "Hasta 30 €". Sin duda.
4. **P4 "¿Se ata los cordones sin ayuda?"** → "Todavía no". Correcto y claro.
5. **Resultado**: probablemente pocas botas infantiles de artificial, sin cordones, ≤ 30 €. Se
   aplica la relajación 1 ("Hasta 30 € solo hay 1; te mostramos 2 más hasta 50 €"). Si tampoco,
   relajación 2 ignora la P4 y **le enseña botas con cordones** a una niña que no se los ata. El
   aviso existe, pero si es una línea encima de las tarjetas, Marta mira las fotos y no la lee
   [U15b, dentro de U15].
6. **"Elegir talla y ver precios"** → ficha con el selector abierto. Mismo problema de talla que T1.

Resultado: completada. Fricción media en el anuncio de la relajación.

### 2.3 Marta ejecutando T3 (regalo colectivo al entrenador, compartir)

1. Entra en `/regalos-de-futbol/entrenador/`, elige tramo 20-40 € (es un regalo de grupo; quizá
   40-70 €). Correcto.
2. Guarda 3 ideas con "Guardar en mi lista" → "Guardado en tu lista" con deshacer. Correcto.
3. **"Compartir selección"** genera un enlace con los identificadores. Lo pega en el grupo de
   WhatsApp. Fricción: la vista previa de WhatsApp muestra una imagen OG genérica y un título tipo
   "Selección de regalos": nadie sabe qué hay dentro sin abrir [U11].
4. Las familias abren el enlace (ver X4). Una dice "pone 32 €, no 27 € como dijiste": los precios son
   actuales, no los que vio Marta, y nada lo explica [U11].

Resultado: completada; la conversación de grupo genera dudas evitables.

### 2.4 Carmen ejecutando T4 (regalo de 20-40 € para Hugo, 11 años)

1. **Llega** a "Regalos de fútbol para niños de 11 y 12 años" (en diciembre con contexto de Navidad
   y Reyes en el hub). Lee la frase de criterio. Correcto.
2. **Primer control: tramos** "Hasta 10 € · 10-20 € · 20-40 € · 40-70 € · Más de 70 €". Elige
   20-40 €. Correcto. Duda leve: si ha visto antes la página "Regalos de fútbol baratos: hasta 10,
   20 y 40 €" (acumulativo) y aquí son bandas, no son iguales [U27].
3. **Ve ideas agrupadas por tipo** con etiquetas "Sin talla" y "Necesita talla". Fricción alta:
   "Sin talla" en una tienda se lee también como "no quedan tallas" (agotado). Duda: "¿sin talla
   quiere decir que no hay?" [U3].
4. **Ve un balón** etiquetado "Sin talla". Un balón **sí tiene talla** (3, 4, 5) y depende de la
   edad o categoría de juego. Para 11 años puede ser talla 4 o 5 según la categoría; Carmen no lo
   sabe y compra el primero [U3].
5. **Productos sin precio**: si hay ideas de Amazon (marcas blancas, "más vendidos en Amazon"),
   muestran "Ver precio en Amazon" sin cifra. ¿Entran en el tramo 20-40 €? Las reglas actuales no
   lo dicen [U1].
6. **Abre una idea** → ficha en modo regalo. La miga de pan cambia a "Inicio › Balones de fútbol ›
   Talla 4": ya no está "en regalos". Toca "Balones de fútbol" para volver y aterriza en un hub de
   balones de adulto con 40 productos. Se pierde [U5].
7. **Plazo**: es diciembre. "Plazos de entrega y cambios: consúltalos en la tienda". Correcto y
   honesto, pero no le recuerda que para Reyes debe comprobarlo **antes** de pagar, ni que los
   personalizados (espinilleras con nombre) tardan más [U30].
8. **Sale a tienda**. Correcto.

Resultado: completada con riesgo de error de regalo (balón de talla incorrecta) y de pérdida de
contexto (U5). Abandono probable en el paso 3 si no entiende las etiquetas o en el 6 si se pierde.

### 2.5 Carmen ejecutando T5 (asistente sin saber el campo)

1. **P1** → "Un niño o una niña". Hugo tiene 11 años y quizá ya calza tallas de adulto. La ayuda
   dice "Si ya usa tallas de adulto, elige «Una mujer» o «Un hombre»". Carmen no lo sabe; además
   "Un hombre" para un niño de 11 años le suena mal [U14].
2. **P2** → "No lo sé". Correcto que exista.
3. **P3** → "Hasta 50 €".
4. **P4 "¿Se ata los cordones sin ayuda?"** → Carmen no lo sabe (no vive con él). Opciones: "Sí, sin
   ayuda / Todavía no / Me da igual". No hay "No lo sé"; "Me da igual" no es lo que piensa, se
   detiene [U13].
5. **Resultado con "No lo sé" (decisión A1)**: "botas de todos los tipos de suela, cada una con una
   etiqueta (FG: hierba natural, AG: césped artificial, TF: tierra/moqueta, IC: pista) y sugerir
   informarse en el club o con la guía". Simulación: Carmen ve 3-4 botas con siglas delante, elige
   la más bonita o la más barata dentro del presupuesto; la etiqueta de suela no entra en su
   decisión. **Es exactamente el error que el producto quiere evitar** (suela equivocada) y además
   el resultado contradice la promesa "3 botas para ti" [U2].
6. **"Elegir talla y ver precios"**: no sabe la talla; el texto del botón le hace pensar que no
   puede seguir sin ella [U15].

Resultado: **fallo silencioso probable** (compra con suela equivocada) o abandono en el resultado.

### 2.6 Dani ejecutando T6 (F50 Club talla 43, mejor precio)

1. **Busca "f50 club"**: el producto exacto sale arriba con "desde". Correcto (F6).
2. **Ficha**: hay "Otras versiones" (niño, Turf, sala). Correcto.
3. **Indica talla 43**: si el feed trae talla, la tabla se filtra: "Mostrando ofertas en talla 43 ·
   Cambiar". Correcto.
4. **Tabla ordenada por precio**: la primera fila es la más barata… con precio de hace 6 días. A
   igual precio la reciente va primero, pero a distinto precio el **precio antiguo más bajo gana el
   primer puesto** y define el "desde" [U4]. Dani lo detecta: "este precio no es real". Pierde
   confianza en la tabla entera.
5. **Fila de Amazon sin cifra**: "Ver precio en Amazon". ¿Dónde se ordena? La regla del UX ordena por
   precio y no dice dónde va una fila sin precio [U1]. Dani sospecha que Amazon es más barato y
   que la web lo esconde.
6. **"¿El precio no coincide?"** en cada fila: Dani es el usuario que más lo usaría; correcto que
   exista, pero repetido en cada fila es ruido [U6].
7. **Sale a la tienda más barata**. Correcto.

Resultado: completada; confianza dañada por U4 y U1. Dani es quien más pronto se da cuenta y
quien más lo comenta en foros (Chollometro).

### 2.7 Dani ejecutando T7 (comparador de 3)

1. Marca "Comparar" en 3 tarjetas → bandeja abajo 3/3. Correcto.
2. Abre `/comparar?ids=a,b,c`. Columnas en 360 px: 3 columnas de ~100 px más una de etiquetas no
   caben. Necesita que la etiqueta del atributo vaya **encima** de los valores, no en columna [U25].
3. "Mostrar solo diferencias": correcto.
4. Una de las 3 solo tiene Amazon → "precio desde: Ver precio en Amazon". Comparación de precio
   incompleta [U1].
5. "Ver ofertas" → tabla de la ficha. Correcto.
6. Vuelve una semana después: la bandeja sigue con las 3 botas de la semana pasada (persistente en
   el dispositivo). Leve confusión; la quita con un toque [U25].

Resultado: completada.

### 2.8 X1: abuelo o abuela que regala por primera vez, con poca soltura en el móvil

Contexto: diciembre, Reyes; nieto de 8 años; móvil con letra grande; no sabe nada de fútbol; quiere
"lo que le guste" por unos 30 €.

1. **Búsqueda en Google** "regalo de futbol para niño de 8 años" → "Regalos de fútbol para niños de
   8, 9 y 10 años". Correcto: el título nombra su edad.
2. **Banner de cookies**: no sabe qué pulsar. Si las dos opciones no tienen el mismo peso o el texto
   es largo, pulsa cualquier cosa o se va [U31].
3. **Tramos de precio**: elige "20-40 €". Correcto. Le encaja.
4. **Muchas ideas**, agrupadas por tipo ("para jugar en casa", "de su equipo o jugador",
   "personalizados", "para entrenar"). Se bloquea: "¿y cuál le compro?". No hay una opción "si no
   sabes cuál, esta es la más segura para esta edad" [U19].
5. **"Sin talla" / "Necesita talla"**: igual que Carmen, duda si "sin talla" es "agotado" [U3].
6. **Toca "Comparar" por error** (está en cada tarjeta) y aparece una bandeja abajo que no entiende;
   no sabe cerrarla [U25].
7. **Toca un balón** → ficha. La miga de pan ya no dice "regalos" [U5]. Lee "talla 4"; no sabe si es
   la buena para 8 años [U3].
8. **Pulsa "Ver en Amazon"** → se abre la app de Amazon (o pestaña nueva). Ya no encuentra el camino
   de vuelta a Cortita y al pie. Si quería comparar con otra idea, empieza de cero en Google [U18].
9. **Al día siguiente**, con la tablet, busca su "lista": está vacía (se guardó en el móvil) [U20].

Resultado: completa la compra con probabilidad media; error de talla de balón posible; abandono en
pasos 2, 4 o 7. Los textos pequeños ("puede haber cambiado") no los lee.

### 2.9 X2: madre con prisa en el campo y mala cobertura

Contexto: Marta en el banquillo; 3G intermitente; quiere espinilleras para Vega antes del partido
del sábado.

1. **Google** "espinilleras niña 6 años" → `/espinilleras/ninos/` (Niña es un filtro, no página).
   Correcto: el H1 dice "para niños"; el filtro Niña debe estar a un toque y visible arriba.
2. **Carga lenta**: si las imágenes llegan antes que los precios, o si los precios se cargan aparte
   en el cliente (E1 por sección), ve tarjetas sin precio o "No hemos podido cargar los precios" [U8].
3. **Filtra Niña**: cada toque pide red; con 3G tarda; toca dos veces; la segunda quita el filtro [U8].
4. **Abre una espinillera**. La tabla de ofertas tiene su propio esqueleto; si falla, "Reintentar".
   Correcto pero frustrante si es la tercera vez [U8].
5. **"Precio consultado hace 2 horas"** en una página cacheada hace 6 horas: el texto relativo
   calculado al generar la página **ya es falso** [U8].
6. **Pulsa "Ver en [tienda]"**: la redirección `/ir/` más la tienda pesada con 3G tarda; pulsa otra
   vez y se abren dos pestañas (y se cuentan dos clics) [U8].
7. **Pierde la cobertura**: la pestaña de Cortita y al pie no recupera nada; vuelve a Google más
   tarde.

Resultado: abandono probable en los pasos 2-4 si los precios no vienen en la primera respuesta del
servidor.

### 2.10 X3: niño o niña que entra solo desde Google

Contexto: 11 años, móvil propio o de un padre, busca "botas de mbappe niño" (o "botas de cr7",
"botas de lamin yamal", "votas de futbol chulas").

1. **Google** → `/botas-de-futbol/jugadores/mbappe/`. Ve "qué lleva Mbappé según {fuente}" y la
   versión niño. Correcto.
2. **Quiere la de Mbappé "de verdad"** (gama Elite, más de 200 €). La página le enseña la de niño y
   la gama barata. Correcto y útil.
3. **Escribe en el buscador** con faltas o apodos: "mbape", "cr7", "vini", "jamal". El buscador
   tolera faltas, pero los **apodos** no están en la lista de sinónimos [U22].
4. **Pulsa "Ver en [tienda]"**: no puede comprar (no tiene tarjeta). Lo que quiere es **mandárselo
   a su madre o padre**. En la ficha no hay botón "Compartir" (solo existe en la selección de regalo
   y el comparador). Copia la URL a mano o hace captura de pantalla [U10].
5. **Invitación deslizante de newsletter** en la segunda página: se apunta con el correo de un
   padre o el suyo. La web no dice nada de edad mínima [U21].
6. **Es diciembre**: haría una "carta a los Reyes" con 3 cosas. La lista local + compartir lo
   permitiría, pero la lista de regalo está planteada para quien regala, no para quien la recibe
   [U10, oportunidad apuntada en PENDIENTES].

Resultado: completa "entender qué botas son"; falla "hacer que se lo compren" por falta de
compartir. Sin riesgos de contenido (no hay comentarios ni registro en fase 1).

### 2.11 X4: alguien que llega desde un enlace compartido por WhatsApp

Contexto: un padre del grupo de familias recibe el enlace de Marta (selección del entrenador) o una
ficha. Lo abre en el navegador integrado de WhatsApp.

1. **Vista previa**: imagen OG generada, título genérico. No sabe qué le han mandado [U11].
2. **Abre el enlace**: banner de cookies encima de todo. Lo acepta.
3. **Página de selección** (`noindex`): ve 3 productos con precios actuales. No hay cabecera que
   diga "Marta te ha compartido esta selección" (sin nombre: "Te han compartido esta selección de
   3 regalos") ni qué es Cortita y al pie [U11].
4. **Precios distintos** de los que comentó Marta: no hay explicación [U11].
5. **Toca "Guardar"**: se guarda en el almacenamiento del navegador de WhatsApp, no en su Chrome o
   Safari; la próxima vez no lo encuentra [U12].
6. **Toca "Ver en [tienda]"**: en el navegador integrado, "pestaña nueva" se comporta distinto (a
   veces sustituye la página); para volver a la selección tiene que volver a abrir el enlace del
   chat [U12].
7. **Un producto ya no existe**: "1 producto ya no está disponible" y el resto. Correcto (6.6).
8. **Abre en su propio móvil la misma URL con su bandeja de comparador local**: no está definido si
   un enlace compartido de comparador sustituye su bandeja [U25].

Resultado: completada; la comprensión inicial falla en los pasos 1 y 3.

### 2.12 X5: alguien que llega desde Google a un producto agotado

Contexto: Dani o Marta busca "adidas predator club niño"; la ficha sigue indexada (hasta 90 días),
pero todas las ofertas están agotadas (E6b).

1. **Google**: el resultado puede mostrar todavía precio o disponibilidad de una versión anterior de
   la página (depende de los datos estructurados). Espera comprar [U24].
2. **Ficha**: "Ahora no está disponible" + alternativas. En E9 (descatalogado) el texto es otro: "Ya no
   lo encontramos en las tiendas que seguimos". Dos textos para situaciones parecidas; ninguno dice
   que puede seguir a la venta en tiendas que la web no sigue [U24].
3. **Alternativas**: "3 de la misma categoría y precio". Para Dani, la alternativa útil es la
   **misma línea** (la versión de la temporada siguiente, otra versión de suela) antes que otra
   marca; para Marta, con su talla. El criterio de selección no está definido [U24].
4. **Si la única oferta es Amazon** (sin API): la web no sabe si está agotado; el botón "Ver precio en
   Amazon" sigue y en Amazon aparece "No disponible" [U24].
5. **"Avísame si vuelve"**: fase 2; hoy no hay forma de seguir el producto salvo guardarlo
   (favoritos locales). Apuntado en PENDIENTES.

Resultado: completada si las alternativas son de la misma línea; si no, rebote a Google.

---

## 3. Evaluación heurística (Nielsen)

Escala del skill: ✅ cumple · ⚠️ cumple parcialmente · ❌ falla. Se evalúan los flujos y estados
especificados (no hay UI visual todavía).

### 3.1 Resumen por heurística

| # | Heurística | Estado | Problemas detectados |
| --- | --- | --- | --- |
| 1 | Visibilidad del estado del sistema | ⚠️ | Fecha de precio en dos formatos y relativa calculada al generar la página (U6, U8); relajación del asistente poco visible (U15); estado de la lista local no dice que es solo de este dispositivo (U20) |
| 2 | Correspondencia con el mundo real | ❌ | "Sin talla" se lee como "agotado" (U3); balón etiquetado "Sin talla" cuando sí tiene talla (U3); siglas delante en el resultado "No lo sé" (U2); "Un hombre" para un niño de 11 años (U14); "Sala", "Porteros" en el menú (U23) |
| 3 | Control y libertad | ⚠️ | Sin vuelta a la colección de origen desde la ficha (U5); "Atrás" atrapado en filtros (U9); salida a tienda sin camino de vuelta en navegadores integrados (U12, U18) |
| 4 | Consistencia y estándares | ⚠️ | Tramos acumulativos frente a bandas (U27); textos distintos para agotado y descatalogado (U24); "No lo sé" falta en la P4 infantil (U13); filas con y sin precio mezcladas sin regla (U1) |
| 5 | Prevención de errores | ❌ | Resultado "No lo sé" deja elegir suela al azar (U2); balón de talla incorrecta para la edad (U3); productos sin precio o con precio antiguo dentro de listas que prometen un precio máximo (U1, U4) |
| 6 | Reconocimiento antes que memoria | ⚠️ | La ficha olvida que se venía de "Regalos 11-12 años" (U5); el receptor de WhatsApp no sabe qué le han enviado (U11) |
| 7 | Flexibilidad y eficiencia | ✅ | Buscador por modelo exacto, tabla por talla, comparador y asistente cubren al experto (Dani) y al novato. Mejorable: apodos de jugadores (U22) |
| 8 | Diseño minimalista | ⚠️ | Tabla de ofertas con 7 datos por fila en móvil (U6); "Comparar" en cada tarjeta para personas que no comparan (U25); capas inferiores acumuladas (U7) |
| 9 | Ayuda para recuperarse de errores | ✅ | E1-E13 bien definidos (mensaje en la sección, reintentar, quitar filtros con recuento). Hueco: fallo de red al aplicar un filtro sin JavaScript (U26) |
| 10 | Ayuda y documentación | ⚠️ | Ayuda contextual de siglas correcta; falta guía rápida "cómo saber en qué campo juega" dentro del resultado "No lo sé" (U2) y recordatorio de plazos en temporada de regalos (U30) |

### 3.2 Matriz por pantalla

| Pantalla | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Colección / hub con filtros | ⚠️ U4 | ✅ | ⚠️ U9 | ⚠️ U27 | ❌ U1, U4 | ✅ | ✅ | ⚠️ U25 | ⚠️ U26 | ✅ |
| Landing de regalo | ✅ | ❌ U3 | ✅ | ⚠️ U27 | ❌ U3, U1 | ✅ | ✅ | ⚠️ U19 | ✅ | ⚠️ U30 |
| Ficha | ⚠️ U8 | ✅ | ❌ U5 | ⚠️ U24 | ⚠️ U4 | ❌ U5 | ✅ | ✅ | ✅ | ✅ |
| Tabla de ofertas (móvil) | ⚠️ U6 | ✅ | ⚠️ U18 | ❌ U1 | ⚠️ U4 | ✅ | ✅ | ❌ U6 | ✅ | ✅ |
| Asistente (P1-P4) | ✅ | ⚠️ U14 | ✅ | ⚠️ U13 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Resultado del asistente | ⚠️ U15 | ❌ U2 | ✅ | ⚠️ U2 | ❌ U2 | ✅ | ✅ | ✅ | ✅ | ⚠️ U2 |
| Buscador | ✅ | ⚠️ U22 | ✅ | ✅ | ⚠️ U22 | ✅ | ⚠️ U22 | ✅ | ✅ | ✅ |
| Comparador | ✅ | ✅ | ✅ | ⚠️ U25 | ⚠️ U1 | ✅ | ✅ | ⚠️ U25 | ✅ | ✅ |
| Vista compartida (selección, comparador) | ⚠️ U11 | ✅ | ⚠️ U12 | ⚠️ U25 | ✅ | ❌ U11 | ✅ | ✅ | ✅ | ⚠️ U11 |
| Ficha agotada / descatalogada | ⚠️ U24 | ✅ | ✅ | ❌ U24 | ⚠️ U24 | ✅ | ✅ | ✅ | ✅ | ✅ |
| Newsletter / invitación | ✅ | ✅ | ✅ | ✅ | ⚠️ U21 | ✅ | ✅ | ⚠️ U7 | ✅ | ⚠️ U21 |

---

## 4. Problemas detectados

Severidad: 🔴 crítico (impide la tarea o lleva a un error de compra probable), 🟠 alto (fricción
importante, sube el abandono o daña la confianza), 🟡 medio (molesta, no bloquea), 🟢 bajo (mejora
opcional). La solución es de estructura, flujo o texto, no de diseño visual. "Ya" = resolver antes
del design system (sección 7).

### 🔴 Críticos

**U1. Productos sin precio verificable dentro de las vías que prometen un precio** · Ya
- Qué ocurre: el UX y el SEO tienen muchas vías basadas en precio ("Las N mejores botas por menos
  de 30 €", tramos de regalo, "Regalos de fútbol baratos: hasta 10, 20 y 40 €", P3 del asistente,
  orden de la tabla por precio, "precio desde" en tarjetas y comparador). Al mismo tiempo, Amazon
  va **sin cifra** hasta tener la API (A2), y al lanzar puede no haber feeds aprobados (las redes
  exigen web publicada). No hay regla para un producto sin cifra: o se cuela en una lista "por
  menos de 30 €" sin poder demostrarlo, o queda fuera y las colecciones P1 de presupuesto no
  tienen productos.
- Tarea / persona: T4 Carmen, T6 Dani, T7 Dani, X1 abuelo, T1 Marta.
- Dónde: colecciones de presupuesto, landings de regalo (tramos), página "baratos", asistente P3,
  tabla de ofertas, tarjeta, comparador, "Más vendidos en Amazon".
- Heurísticas: 5 (prevención de errores), 4 (consistencia), 1 (visibilidad).
- Impacto: promesa de precio incumplida (marca y confianza antes que volumen) o páginas P1 vacías.
- Solución (regla de datos y de flujo):
  1. Un producto **sin precio con fuente y fecha** no entra en ninguna vía que filtre u ordene por
     precio: colecciones "por menos de X €", tramos de regalo, página "baratos", filtro de precio,
     P3 del asistente (salvo "Más de 100 €" y "No tengo un límite", que no filtran).
  2. Sí puede entrar en vías sin precio (por edad, receptor, superficie, "Nuestra selección", "Más
     vendidos en Amazon") con el texto **"Precio: consúltalo en Amazon"** en el lugar del "desde".
  3. Tabla de ofertas: las filas sin cifra van **después** de las filas con precio, separadas con el
     título "Sin precio en nuestra web" y una línea de motivo: "Amazon no nos deja mostrar su precio
     actualizado todavía. Míralo en su web." (texto a validar con las condiciones de Amazon).
  4. "Precio desde" y orden por precio calculados solo con ofertas con cifra; si un producto solo
     tiene Amazon, se ordena al final de una lista ordenada por precio.
  5. Comparador: fila de precio "Consúltalo en Amazon" (no "Sin dato").
  6. Las colecciones de presupuesto se publican cuando tengan el mínimo (3, E11) **con precio de
     feed**; hasta entonces no existen.
- Destinatario: dev-agent (reglas de colección y orden), ui-agent (estado "sin cifra" de tarjeta y
  fila). Pregunta P1 al usuario.

**U2. Resultado del asistente con "No lo sé" (y "Juega en varios") devuelve la decisión de suela a
quien no la puede tomar** · Ya
- Qué ocurre: la decisión A1 muestra botas de todos los tipos de suela con etiqueta ("FG: hierba
  natural"…) y sugiere informarse. En la simulación, Carmen, el abuelo y Marta (si no sabe el
  campo) eligen por foto o precio; la etiqueta no entra en la decisión. Además el resultado normal
  promete "3 botas" y aquí hay 4 tipos sin orden claro, con las siglas delante.
- Tarea / persona: T5 Carmen; X1 abuelo; Marta cuando no sabe el campo.
- Dónde: `/encuentra-tu-bota/resultado` tras P2 = "No lo sé" o "Juega en varios".
- Heurísticas: 5 (prevención), 2 (siglas), 10 (ayuda).
- Impacto: compra con la suela equivocada, el error técnico que el producto quiere evitar (D14),
  sin que nadie lo note hasta el primer entrenamiento.
- Solución (respeta la decisión A1 de mostrar todos los tipos, pero cambia la estructura):
  1. Primer bloque, antes de cualquier bota: **"Antes de elegir: ¿en qué campo juega?"** con 3
     pistas de un minuto: "Pregunta al entrenador o mira el grupo del equipo"; "Si el campo es
     verde y tiene bolitas negras de goma, es césped artificial"; "Si es un pabellón o una pista,
     son zapatillas de fútbol sala". Botón **"Ya lo sé: cambiar la respuesta"** que abre la P2.
  2. Después, **una sección por tipo de campo** (no una lista mezclada), en este orden fijo:
     Césped artificial · Hierba natural · Tierra · Pista o pabellón. En cada sección **1 bota**
     (la que mejor encaja con P1, P3 y P4), con el título en palabras de campo y la sigla detrás:
     "Para césped artificial (AG)".
  3. En cada tarjeta, el botón dice **"Para césped artificial: ver precios"** (repite el campo en el
     punto de decisión).
  4. Al final: "Guardar las 4 y decidir cuando lo sepas" (lista local) y "Compartir" (para
     preguntar al grupo o al club).
  5. "Juega en varios" no debería tratarse igual que "No lo sé": quien juega en varios sí sabe
     dónde juega. Propuesta: para "Juega en varios", una sección destacada "Para varios campos" con
     las suelas que la marca declara multiterreno (MG o FG/AG), y debajo el resto. Necesita
     aprobación (criterio editorial): pregunta P2 al usuario.
- Destinatario: ux-agent (ajuste de F5), ui-agent (estructura del resultado), dev-agent.

### 🟠 Altos

**U3. Etiquetas de talla en regalos: "Sin talla" es ambigua y los balones (y otros) sí tienen
talla** · Ya
- Qué ocurre: "Sin talla" en comercio se usa también como "no quedan tallas". Además el balón
  aparece como regalo "sin talla" cuando su talla (3, 4, 5) depende de la edad o la categoría de
  juego; las espinilleras y los guantes también tienen talla. "Talla por edad orientativa" no se
  mostrará al lanzar (no hay fuente edad-talla).
- Persona / tarea: Carmen T4, abuelo X1.
- Dónde: tarjetas y fichas en landings de regalo; orden de las ideas.
- Heurísticas: 2, 5.
- Impacto: dudas que frenan (¿está agotado?) y regalos de talla incorrecta (balón talla 5 para 6
  años).
- Solución (texto y regla):
  1. Etiquetas nuevas: **"No necesita talla"** · **"Elige según su edad"** (para productos cuya talla
     va por edad o categoría **con fuente**: balones por categoría de juego, cuando haya fuente) ·
     **"Hay que saber su talla"**.
  2. Balones: no pueden ser "No necesita talla". Llevan "Elige según su edad" y, en la tarjeta, la
     regla con fuente ("Talla 4: para … según {fuente}"); sin fuente aprobada, van como "Hay que
     saber su talla" con enlace a la guía de tallas de balón.
  3. Orden en regalos: "No necesita talla" → "Elige según su edad" → "Hay que saber su talla".
  4. "Talla por edad orientativa" de botas, guantes y espinilleras no se muestra hasta tener fuente
     (ya pendiente).
- Destinatario: ux-agent (D7), ui-agent, dev-agent (atributo "tipo de talla" por producto). Pregunta
  P5 al usuario (fuente de tallas de balón).

**U4. El precio antiguo sigue contando para promesas de precio** · Ya
- Qué ocurre: decisión del usuario: la cifra nunca se oculta, con "Precio consultado hace X días,
  puede haber cambiado". Pero ese precio antiguo también decide si el producto está "por menos de
  30 €", en qué tramo de regalo cae, si pasa el filtro del asistente, cuál es el "desde" y qué fila
  va primero en la tabla. Un precio barato de hace 2 semanas gana la primera posición y define el
  "desde".
- Persona / tarea: Dani T6 (lo detecta y pierde la confianza), Marta T1, Carmen T4.
- Dónde: colecciones de presupuesto, tramos de regalo, asistente P3, tabla de ofertas, tarjeta.
- Heurísticas: 5, 1.
- Impacto: "En vuestra web pone 24,99 € y en la tienda 34,99 €"; además CLAUDE.md exige que el
  precio mostrado coincida con el de la tienda.
- Solución (respeta "la cifra no se oculta"):
  1. Se mantiene la cifra con su indicación en la **fila** de la tabla.
  2. Pasado un **segundo umbral** [PROPUESTA: 7 días; a decidir, pregunta P3], la oferta **deja de
     contar** para "precio desde", para las colecciones y tramos de precio y para el asistente, y en
     la tabla se ordena **después** de las ofertas recientes, en un grupo "Precios sin comprobar
     recientemente".
  3. Si un producto se queda sin ofertas recientes, sale de las colecciones de precio (igual que si
     subiera de precio) y la lista se recompone (regla 6.4 ya aprobada).
- Destinatario: dev-agent, ux-agent (6.4).

**U5. La miga de pan de la categoría principal rompe el contexto de quien llega desde una
colección o un regalo** · Ya
- Qué ocurre: D3 fija la miga de la categoría principal venga de donde venga. Carmen entra desde
  "Regalos para 11 y 12 años", abre un balón y la miga dice "Balones de fútbol › Talla 4"; si la usa
  para volver, aterriza en un hub de adulto. Solo le queda el "Atrás" del navegador, que el abuelo
  no siempre usa.
- Persona / tarea: Carmen T4, abuelo X1, Marta T1.
- Dónde: ficha (y modo regalo).
- Heurísticas: 3, 6.
- Impacto: pérdida de contexto y abandono en el punto de decisión.
- Solución (flujo, sin tocar la canonical ni la miga):
  1. Mantener la miga de la categoría principal (SEO y consistencia).
  2. Añadir encima, **solo cuando se llega desde una colección o landing de esta web**, un enlace de
     vuelta: **"← Volver a Regalos para niños de 11 y 12 años"** (texto = H1 de la página de
     origen), con los filtros que tenía (tramo 20-40 €).
  3. El origen viaja en el estado de navegación del cliente (no como parámetro indexable); si se
     usa parámetro, canonical a la ficha limpia y fuera del sitemap. Si no hay origen (entrada desde
     Google), no se muestra.
  4. El "modo regalo" de la ficha usa el mismo origen.
- Destinatario: dev-agent, ui-agent (componente "Volver a origen").

**U6. Tabla de ofertas en móvil: demasiados datos por fila y dos formatos de fecha** · Ya
- Qué ocurre: cada fila lleva tienda, precio, envío, disponibilidad, fecha y hora, indicación de
  antigüedad, "¿El precio no coincide?" y botón. En 360 px obliga a desplazar en horizontal o a
  apretar texto. Además conviven "Comprobado el dd/mm a las hh:mm" y "Precio consultado hace X
  días".
- Persona / tarea: Dani T6, Marta T1, abuelo X1.
- Dónde: ficha, tabla de ofertas.
- Heurísticas: 8, 1, 4.
- Solución (estructura de la fila, prioridad de información):
  1. En móvil, cada oferta es un **bloque apilado** (no una tabla de columnas): línea 1 = tienda y
     precio; línea 2 = disponibilidad y envío ("Envío: míralo en la tienda" si no hay dato); línea 3
     = comprobación; botón "Ver en [tienda]" a todo el ancho.
  2. **Un solo formato de fecha** en toda la web, relativo y legible, con la fecha absoluta
     accesible: "Comprobado hoy a las 9:40" · "Comprobado ayer a las 18:10" · "Comprobado hace 3
     días · puede haber cambiado". Se aplica igual en tarjetas, tabla y comparador.
  3. "¿El precio no coincide? Avísanos" **una sola vez** debajo de la tabla, con selector de tienda,
     no en cada fila.
  4. Encima de la tabla, el resumen (D10): "Desde 24,99 € en 3 tiendas · Mostrando talla 43 ·
     Cambiar". Debajo, el aviso de afiliación en una línea (U17).
  5. Orden de grupos: ofertas recientes por precio → precios sin comprobar recientemente (U4) →
     sin precio en nuestra web (U1) → agotadas.
- Destinatario: ui-agent, design-system-agent (componente "Oferta"), dev-agent.

**U7. Capas inferiores en móvil que se pisan** · Ya
- Qué ocurre: en móvil pueden coincidir abajo el banner de cookies, la bandeja del comparador
  (persistente, "abajo en móvil"), la invitación deslizante de newsletter y, si el diseño lo añade,
  un botón fijo "Ver precios". Las reglas 9.5 solo separan invitación y cookies.
- Persona: todas en móvil; X1 y X2 sobre todo.
- Dónde: cualquier página, sobre todo ficha y colección.
- Heurísticas: 8, 3.
- Solución (regla de prioridad, una sola capa inferior a la vez):
  1. Orden: banner de cookies > bandeja del comparador > botón fijo de precios (si existe) >
     invitación de newsletter.
  2. Nunca dos capas inferiores visibles. La invitación no aparece si la bandeja del comparador
     tiene productos ni en la ficha (ya prohibido mientras se usa la tabla; ampliar a toda la
     ficha).
  3. Ninguna capa tapa la tabla de ofertas ni el botón "Ver en [tienda]".
- Destinatario: ux-agent (9.5), ui-agent, design-system-agent (capa "inferior" única).

**U8. Mala cobertura: precios cargados aparte, filtros que piden red en cada toque y fechas
relativas calculadas al generar la página** · Ya (para dev)
- Qué ocurre: con 3G intermitente, si los precios se piden después de la página, Marta ve tarjetas
  sin precio o "No hemos podido cargar los precios". Cada toque de filtro es una petición. Las
  páginas cacheadas con "hace 2 horas" escrito en el HTML mienten cuando se sirven horas después.
  Un doble toque en "Ver en [tienda]" abre dos pestañas.
- Persona: X2 (Marta en el campo); Carmen y abuelo con datos móviles.
- Heurísticas: 1, 9.
- Solución (requisitos de flujo para dev):
  1. Precios y ofertas **en la primera respuesta del servidor** (HTML), no en una petición
     posterior. E1 queda para fallos reales, no como estado habitual. (También favorece el SEO.)
  2. En móvil, filtros en panel con botón **"Ver 12 resultados"** (se aplican juntos); en
     escritorio pueden aplicarse al momento.
  3. Fecha de comprobación enviada como fecha absoluta; el texto relativo ("hace 3 días") se
     calcula en el dispositivo. Sin JavaScript, se muestra la fecha absoluta.
  4. El botón de salida se desactiva 2 segundos tras el primer toque ("Abriendo la tienda…") y el
     clic se cuenta una vez.
- Destinatario: dev-agent, wpo-agent cuando llegue su paso.

**U10. No se puede compartir una ficha ni una colección** · Ya
- Qué ocurre: compartir existe solo en la selección de regalo y en el comparador. El niño que
  quiere unas botas (X3), Marta que pregunta al grupo (T3) y Carmen que consulta a la madre del
  niño la talla (T4) necesitan mandar **una ficha o una lista** por WhatsApp.
- Persona / tarea: X3, T3, T4.
- Heurísticas: 7, 3.
- Impacto: el camino natural a la compra de un niño (pedírselo a su familia) y la consulta de talla
  de quien regala pasan por compartir.
- Solución: botón **"Compartir"** en ficha, colección, landing de regalo y resultado del asistente,
  que usa la hoja de compartir del sistema del móvil (y "Copiar enlace" en escritorio). El enlace
  es la URL canónica limpia (o la de la vista con filtros), sin datos personales. Texto propuesto
  del mensaje: "Mira esto en Cortita y al pie: {título}".
- Destinatario: ux-agent (añadir a F1/F2/F5), ui-agent, dev-agent.

### 🟡 Medios

**U9. "Atrás" del navegador atrapado en filtros** (H3, H4) · Ya (decisión)
- Qué ocurre: 6.5 dice "Atrás vuelve al estado anterior" de filtros. Si cada filtro crea un paso
  de historial, quien llega desde Google y aplica 4 filtros tiene que pulsar Atrás 5 veces para
  volver a Google; el abuelo cree que la web "no le deja salir".
- Solución: los cambios de filtro **sustituyen** la entrada del historial (una sola entrada por
  página); quitar filtros se hace con los chips y "Quitar todos" (ya definidos). La URL sigue
  reflejando los filtros (compartible). Pregunta P4 al usuario porque cambia 6.5.
- Destinatario: dev-agent, ux-agent.

**U11. Vista compartida sin contexto y con precios distintos a los vistos** (H6, H1, H10)
- Solución: (1) cabecera en la vista compartida: "Te han compartido esta selección de 3 regalos" y
  una línea "Cortita y al pie compara precios de material de fútbol en varias tiendas"; (2) bajo los
  precios: "Precios actualizados hoy a las 10:15. Pueden no coincidir con los que vio quien te lo
  envió"; (3) título y descripción OG de la selección con el número y el tipo de productos, nunca
  precios (SEO 7.4); (4) botón "Haz tu propia lista".
- Destinatario: ui-agent, dev-agent.

**U12. Enlaces abiertos en el navegador integrado de WhatsApp o Instagram** (H3)
- Qué ocurre: la lista y la bandeja se guardan en ese navegador, no en el habitual; "pestaña nueva"
  se comporta distinto.
- Solución: en la confirmación de "Guardado", si se detecta navegador integrado: "Se ha guardado en
  este navegador. Para no perderlo, ábrelo en tu navegador o compártelo." Sin bloquear nada. No
  depender del regreso a la pestaña (ver U18). Medir el uso real antes de hacer más (PENDIENTES).
- Destinatario: dev-agent.

**U13. La P4 infantil no tiene "No lo sé"** (H4, H2)
- Qué ocurre: D13 promete "No lo sé" en todas las preguntas; la P4 infantil y la P4 adulta de
  cordones solo tienen "Me da igual". Quien regala no sabe si el niño se ata los cordones.
- Solución: opción **"No lo sé / me da igual"** (un solo botón, mismo efecto que "Me da igual": no
  puntúa). En la P4 de horma ya existe "No lo sé".
- Destinatario: ux-agent (F5).

**U14. P1 "¿Quién va a jugar?": adolescentes y abuelos dudan** (H2)
- Qué ocurre: para un niño de 11-14 años que ya calza talla de adulto, "Un hombre" o "Una mujer"
  suena raro; quien regala no sabe si usa tallas de adulto.
- Solución (texto): opciones "Un niño o una niña" · "Una chica o una mujer" · "Un chico o un
  hombre". Ayuda: "¿Ya usa tallas de adulto? Elige «chica o mujer» o «chico u hombre». Si no lo
  sabes, elige «niño o niña»: te avisaremos al elegir la talla." En la ficha, la talla infantil y la
  de adulto deben enlazarse entre sí ("Otras versiones: adulto") para que el error se corrija ahí.
- Destinatario: ux-agent (F5).

**U15. Resultado del asistente: relajación poco visible y botón que exige talla** (H1, H2)
- Qué ocurre: (a) si se ignora la P4, una niña que no se ata los cordones ve botas con cordones y el
  aviso es una línea que no se lee; (b) "Elegir talla y ver precios" hace creer a Carmen que no
  puede seguir sin la talla.
- Solución: (a) el aviso de relajación va **en la tarjeta afectada**, no solo arriba: "Tiene
  cordones: no hemos encontrado sin cordones hasta 50 €"; (b) botón **"Ver precios y tallas"**, y en
  la ficha "No sé su talla" visible junto al selector, nunca dentro de un desplegable.
- Destinatario: ux-agent, ui-agent.

**U17. Aviso de afiliación y salida a tienda: texto y repetición** (H2, H8)
- Qué ocurre: "aviso de afiliación cerca" de cada botón, repetido en cada fila, se convierte en ruido;
  el término "afiliación" no lo entiende el abuelo ni el niño. Además la frase obligatoria de Amazon
  que se suele usar está en primera persona del singular, lo que choca con la regla de no revelar
  cuántas personas forman el equipo (pendiente de verificar en el acuerdo).
- Solución: (1) una línea por bloque de ofertas, no por fila: "Si compras desde estos enlaces, la
  tienda nos paga una pequeña comisión. A ti no te cuesta más. Cómo elegimos"; (2) el botón dice
  "Ver en [tienda]" y lleva el aviso accesible "se abre en otra pestaña" (D8); (3) la frase de
  Amazon donde Amazon la exija, en la forma que permita el acuerdo (pregunta P6).
- Destinatario: ux-writing, legal, dev-agent.

**U18. Lo que se ofrece "después" de salir a la tienda no se ve** (H3)
- Qué ocurre: en móvil la gente no vuelve a la pestaña de origen; Amazon abre su app. El bloque "Te
  ha servido / lo siguiente que suele necesitar" colocado como respuesta a la salida no lo ve nadie.
- Solución: los complementos ("Con estas botas suele hacer falta: espinilleras, medias") y "¿Te ha
  ayudado?" van **antes** de la tabla o junto a ella, no como consecuencia del clic.
- Destinatario: ux-agent (F1 paso 6).

**U19. Quien regala sin saber de fútbol no tiene "la opción segura"** (H8, H6)
- Qué ocurre: el abuelo y Carmen ven muchas ideas agrupadas por tipo y se bloquean.
- Solución: en cada landing de regalo y en cada tramo, un primer bloque **"Si no sabes cuál
  elegir"** con 1 idea "No necesita talla" por tramo, elegida con criterio editorial (aprobación
  humana, como toda recomendación) y con motivo en una línea. Pregunta P7 al usuario.
- Destinatario: ux-agent, equipo editorial.

**U20. La lista guardada es solo de ese dispositivo y no lo dice** (H1)
- Solución: en "Guardado en tu lista": "Se guarda en este móvil. Para tenerla en otro sitio,
  compártela." La sincronización con cuenta ya está en fase 2 (PENDIENTES).
- Destinatario: ux-writing, dev-agent.

**U21. Newsletter: menores y confirmación por correo** (H5, H10)
- Qué ocurre: un niño que entra solo puede apuntarse; la doble confirmación se pierde en la
  carpeta de spam o en "Promociones" (Carmen, abuelo).
- Solución: (1) texto junto a la casilla: "Para apuntarte tienes que tener 14 años o más" (edad de
  consentimiento en España según la LOPDGDD; a confirmar en la revisión legal); (2) tras el alta:
  "Te hemos enviado un correo para confirmar. Si no lo ves, mira en Spam o Promociones"; (3) la
  invitación no aparece en páginas de jugador (las que más visitan los niños) [PROPUESTA].
- Destinatario: legal, ux-writing, dev-agent.

**U22. Buscador: sinónimos ambiguos y apodos que faltan** (H2, H7)
- Qué ocurre: "tacos" también son tacos de repuesto; "botines" en España es calzado de moda;
  "zapatillas de fútbol" puede ser sala o multitacos; "chica" puede ser niña o mujer; los niños
  buscan por apodo ("cr7", "vini", "lamine", "yamal", "mbape") y por club ("camiseta del madrid").
- Solución: (1) añadir a la lista de sinónimos los apodos y las grafías de jugadores con página, y
  los nombres cortos de clubes; (2) para términos ambiguos, en lugar de mezclar, mostrar arriba
  "¿Qué buscas?" con 2 opciones ("Zapatillas de fútbol sala" / "Botas multitacos"; "Botas de niña" /
  "Botas de mujer"; "Botas de fútbol" / "Tacos de repuesto"); (3) "botines" no se mapea a botas sin
  más: se trata como ambiguo.
- Destinatario: dev-agent (lista de sinónimos en base de datos, editable desde el panel).

**U23. Etiquetas del menú poco claras para quien no sabe de fútbol** (H2)
- Qué ocurre: "Sala" (¿una habitación?), "Porteros" (el abuelo busca "guantes"); "Camisetas" (rango
  50.000) escondidas en "Más".
- Solución: "Fútbol sala", "Guantes de portero" (o "Porteros" con el texto "guantes" visible en el
  menú desplegado), y "Camisetas" en el primer nivel en lugar de "Más". Validar con el equipo y SEO
  (7.7 punto 1).
- Destinatario: ux-agent, seo-agent.

**U24. Producto agotado o descatalogado desde Google** (H4, H1)
- Solución: (1) un texto por caso, distinguiendo temporal y definitivo: "Ahora no lo encontramos
  disponible en las tiendas que seguimos (comprobado hoy a las 9:40). Puede estar en otras." /
  "Este modelo ya no se vende en las tiendas que seguimos."; (2) orden de alternativas: sucesor de la
  misma línea → otras versiones del mismo modelo (suela, niño o adulto) → misma categoría y precio;
  si hay talla elegida, solo alternativas con esa talla (si el feed la trae); (3) los datos
  estructurados reflejan la disponibilidad real (para que Google no prometa stock); (4) en fichas
  solo con Amazon, "Ver precio y disponibilidad en Amazon" (no se sabe si hay stock).
- Destinatario: ux-agent (E6b, E9), dev-agent, seo-agent.

**U25. Comparador: ruido para quien no compara, columnas en móvil, bandeja caducada y enlaces
compartidos** (H8, H4)
- Solución: (1) "Comparar" visible en tarjetas de categorías de botas, zapatillas y guantes (donde
  se compara), no en landings de regalo; (2) en móvil, el nombre del atributo encima de los
  valores, no en una columna; (3) la bandeja local se vacía sola tras [PROPUESTA: 7 días] sin uso,
  con aviso; (4) abrir un comparador compartido **no** toca la bandeja local; botón "Añadir a mi
  comparación".
- Destinatario: ux-agent (F4), ui-agent.

**U26. Filtros que solo funcionan con JavaScript** (H9)
- Qué ocurre: SEO 7.2 pide filtros como botones que actualizan la URL por JavaScript. Si el
  JavaScript no ha cargado (mala cobertura), no hacen nada y no avisan.
- Solución: los filtros dentro de un formulario que envía por GET a la misma página (funciona sin
  JavaScript); la página resultante ya es `noindex, follow`. Validar con seo-agent que no se
  generan enlaces rastreables.
- Destinatario: dev-agent, seo-agent.

**U27. Tramos acumulativos y bandas mezclados** (H4)
- Qué ocurre: botas y asistente usan máximo ("por menos de 30", "Hasta 30"); regalos usan bandas
  ("10-20", "20-40"); la página "baratos" anuncia "hasta 10, 20 y 40 €".
- Solución: mantener bandas en regalos (quien regala tiene un mínimo implícito: no quiere quedarse
  corto), pero rotularlas de forma inequívoca ("Entre 20 y 40 €") y que la página "baratos" use las
  mismas bandas en sus filtros y su texto ("hasta 10 € · entre 10 y 20 € · entre 20 y 40 €").
- Destinatario: ux-agent, seo-agent (title de "baratos").

**U30. Plazos en temporada de regalos y personalizados** (H10)
- Solución: de noviembre al 6 de enero, y en comunión, junto al botón de las landings de regalo:
  "¿Es para Reyes? Mira el plazo de entrega en la tienda antes de pagar." En productos
  personalizables: "Los productos personalizados suelen tardar más: compruébalo en la tienda." Sin
  fechas ni plazos inventados (D24).
- Destinatario: ux-writing (texto de marca, aprobación humana).

### 🟢 Bajos

- **U16. Avance automático y toques accidentales** (H3): el resumen editable del resultado ya lo
  corrige. Mantener "Volver" grande y que el avance espere un instante tras el toque para que se vea
  la opción marcada.
- **U28. "Modo regalo" solo desde landings de regalo** (H4): quien llega a una ficha regalable desde
  el buscador ("regalo balón 10 años") no lo ve. Activar modo regalo también si la búsqueda tenía
  intención de regalo.
- **U29. Bloque de temporada desfasado** (H1): el calendario de adviento sigue destacado pasado el 1
  de diciembre; cambiar el bloque al pasar la fecha de uso (ya cubierto en SEO 7.3 "estacionales").
- **U31. Banner de cookies** (H2): opciones "Aceptar" y "Rechazar" con el mismo peso y texto de una
  línea; no coincidir con ninguna otra capa (U7). Revisión de detalle en el paso de accesibilidad y
  legal.

---

## 5. Patrones de fallo

- **P-A. Promesas de precio sin dato que las sostenga**: U1 (sin cifra), U4 (cifra antigua), U24
  (disponibilidad de Amazon desconocida). Afecta a colecciones de presupuesto, regalos, asistente,
  tabla, comparador y "Más vendidos". Raíz: las vías de navegación usan el precio como criterio de
  entrada sin una regla de "precio válido para prometer".
- **P-B. La web pierde el contexto de quien navega**: U5 (miga de la categoría principal), U11
  (vista compartida), U12 (navegador integrado), U20 (lista local), U18 (salida a tienda). Raíz: la
  navegación multivía está resuelta para SEO (una URL, una miga), pero no para la persona que viene
  de un camino concreto.
- **P-C. Textos que asumen conocimiento**: U2 (siglas delante), U3 ("Sin talla"), U14 ("Un hombre"),
  U23 ("Sala"), U17 ("afiliación"). Afecta sobre todo a Carmen y al abuelo, las personas con más
  intención de compra en diciembre.
- **P-D. Móvil con red mala**: U6, U7, U8, U26. Raíz: la especificación supone carga rápida y una
  sola capa a la vez.
- **P-E. Falta "No lo sé" o equivalente en puntos de decisión**: U13 (P4), U15 (talla en el botón),
  U2 (campo). Raíz: D13 se aplicó a la P2 pero no al resto.

---

## 6. Recomendaciones globales

1. **Regla única de "precio válido"** (resuelve P-A): un precio se usa para filtrar, ordenar y
   prometer solo si tiene fuente, cifra y comprobación dentro del umbral; si no, se muestra en su
   fila con su estado y no cuenta. Una única función en el código decide esto para colecciones,
   tramos, asistente, tabla, tarjetas y comparador.
2. **Componente "Oferta" con estados cerrados** para el design system: reciente · sin comprobar
   recientemente · sin precio en nuestra web (Amazon) · agotada. Cada estado con su texto fijo.
3. **Contexto de origen** (resuelve P-B): enlace "Volver a…", modo regalo, cabecera de vista
   compartida y botón Compartir como piezas del mismo sistema.
4. **Glosario de interfaz** en lenguaje de campo (resuelve P-C): campo antes que sigla en todas las
   pantallas ("Césped artificial (AG)"), etiquetas de talla nuevas, "Fútbol sala", texto de
   afiliación. El ux-writing lo fija una vez y se usa en todos los componentes.
5. **Presupuesto de capas en móvil** (resuelve P-D): una capa inferior a la vez, ofertas en el HTML
   inicial, filtros por panel en móvil.
6. **Salida "No lo sé" en toda decisión** que una persona principal pueda no saber (resuelve P-E).
7. **Validar con personas reales antes del diseño visual final**: ya pendiente (5-8 entrevistas o
   test). Esta simulación da el guion: tareas T4, T5, X1 y X4 son las de más riesgo.

---

## 7. Qué conviene resolver ya (antes del design system)

Afectan a componentes, estados o reglas que el design system y la arquitectura heredarán; cambiarlos
después cuesta más.

| Orden | Problema | Qué hay que fijar ahora | Quién |
| --- | --- | --- | --- |
| 1 | U1 🔴 | Regla de productos sin cifra en vías de precio + estado "sin precio en nuestra web" | Usuario (P1) → ux, dev |
| 2 | U2 🔴 | Estructura del resultado "No lo sé" / "Juega en varios" | Usuario (P2) → ux, ui |
| 3 | U4 🟠 | Segundo umbral de antigüedad y grupos de la tabla | Usuario (P3) → ux, dev |
| 4 | U6 🟠 | Fila de oferta apilada y formato único de fecha | ui, design-system |
| 5 | U3 🟠 | Etiquetas de talla nuevas y atributo "tipo de talla" por producto | Usuario (P5) → ux, dev |
| 6 | U7 🟠 | Una sola capa inferior y su prioridad | ux, design-system |
| 7 | U5 🟠 | Componente "Volver a origen" | ux, ui, dev |
| 8 | U10 🟠 | Botón Compartir en ficha, colección, regalo y resultado | Usuario (P8) → ux, ui |
| 9 | U8 🟠 | Ofertas en el HTML inicial; fecha absoluta + relativa en cliente | architecture, dev |
| 10 | U9, U13, U14, U15, U27 🟡 | Historial de filtros; textos del asistente; bandas de regalos | Usuario (P4) → ux |

El resto de 🟡 y 🟢 se resuelve durante el diseño y el desarrollo (no requieren cambiar la
estructura) y no se aplaza a otra fase.

---

## 8. Riesgos

| Riesgo | Impacto | Mitigación |
| --- | --- | --- |
| Toda esta revisión es simulación, sin usuarios reales | Severidades mal calibradas; problemas reales no vistos | Test rápido con 5-8 personas antes del diseño visual final (pendiente), con las tareas T4, T5, X1 y X4 como guion |
| No hay UI ni wireframes | Problemas visuales (tamaños táctiles, contraste, jerarquía) sin evaluar | Revisión corta de usabilidad sobre wireframes + paso de accesibilidad (apuntado en PENDIENTES) |
| Lanzamiento sin feeds y con Amazon sin cifra | Colecciones de presupuesto vacías o con promesas sin respaldo | U1: no publicar colecciones de precio hasta tener 3+ productos con precio de feed; lanzar con vías sin precio (edad, receptor, superficie, guías) |
| Diciembre: el pico de regalos ya está en marcha | Las decisiones de regalos (U3, U19, U30) llegan tarde para Reyes 2027 en orgánico; valen para comunión y Navidad 2027 | Priorizar U3 y U19 en la primera versión de las landings de regalo |
| Fuente de tallas de balón por categoría | Sin fuente, los balones irán como "Hay que saber su talla" y se pierde el mejor regalo sin talla | Pregunta P5 |
| Condiciones de Amazon (precio, disponibilidad, frase obligatoria) sin revisar | U1, U17 y U24 pueden tener que cambiar | Pendiente ya apuntado (revisar condiciones del programa) + pregunta P6 |
| Navegadores integrados (WhatsApp, Instagram) | Listas y bandejas que "desaparecen" | U12 + medir su peso real tras el lanzamiento (PENDIENTES) |
| Menores que usan la web solos | Alta en newsletter sin edad mínima; enlaces a tiendas | U21 + revisión legal |

---

## 9. Preguntas para el usuario

Cada pregunta lleva su contexto; se pueden responder por número.

**P1. ¿Qué hacemos con los productos que no tienen precio en nuestra web (Amazon sin API y
productos sin feed) en las páginas que prometen un precio?**
Contexto: decidisteis mostrar Amazon con el botón "Ver precio en Amazon", sin cifra, hasta tener la
API (exige 10 ventas en 30 días), y al lanzar quizá no haya feeds aprobados. Pero muchas páginas
P1 prometen un precio: "Las N mejores botas por menos de 30 €", los tramos de regalo (hasta 10 €,
10-20 €, 20-40 €…), "Regalos de fútbol baratos" y la pregunta de presupuesto del asistente. Si un
producto sin cifra entra ahí, no podemos demostrar que cumple; si no entra, esas páginas pueden
quedar vacías al principio. Opciones: A) **[recomendada]** los productos sin cifra no entran en
ninguna página o filtro por precio; sí entran en las páginas por edad, receptor, superficie, "Más
vendidos en Amazon" y "Nuestra selección", con "Precio: consúltalo en Amazon"; las páginas de
precio se publican cuando tengan 3+ productos con precio de feed. B) Entran con la etiqueta "Precio
sin confirmar" (riesgo de promesa incumplida). C) El equipo apunta a mano el precio de Amazon con
fecha (depende de lo que permitan las condiciones de Amazon, aún sin revisar). ¿Cuál elegís?

**P2. ¿Cómo mostramos el resultado del asistente cuando la respuesta sobre el campo es "No lo sé" o
"Juega en varios"?**
Contexto: aprobasteis mostrar botas de todos los tipos de suela con una etiqueta de campo y
recomendar informarse en el club. En la simulación, quien no sabe el campo (una abuela, una tía,
una madre novata) elige por la foto o el precio y no mira la etiqueta: compra la suela equivocada,
justo el error que el asistente quiere evitar. Propuesta: mantener vuestra decisión (todos los
tipos), pero con esta estructura: primero un bloque "Antes de elegir: ¿en qué campo juega?" con 3
pistas para saberlo en un minuto y un botón para cambiar la respuesta; después una sección por
campo (Césped artificial · Hierba natural · Tierra · Pista) con 1 bota cada una, el nombre del
campo delante de la sigla ("Para césped artificial (AG)") y en el botón; al final "Guardar las 4" y
"Compartir". Y para "Juega en varios" (que sí sabe dónde juega), destacar primero las botas que la
marca vende para varios terrenos (MG o FG/AG) y después el resto. ¿Aprobáis la estructura? ¿Y el
trato distinto para "Juega en varios"?

**P3. ¿A partir de cuántos días un precio antiguo deja de contar para "por menos de X €", los
tramos de regalo y el "precio desde"?**
Contexto: decidisteis que la cifra nunca se oculta y se muestre con "Precio consultado hace X días,
puede haber cambiado" a partir de 24 h. El problema es que ese precio antiguo sigue decidiendo si
un producto está "por menos de 30 €", en qué tramo de regalo cae y cuál es el "desde"; un precio
barato de hace dos semanas acaba primero en la tabla. CLAUDE.md pide que el precio mostrado coincida
con el de la tienda. Propuesta: la cifra sigue visible en su fila, pero pasados **7 días** sin
comprobar deja de contar para listas de precio, filtros, asistente y "precio desde", y en la tabla
va detrás de los precios recientes. ¿Os vale 7 días u otro número?

**P4. ¿El botón "Atrás" del navegador debe deshacer cada filtro o salir de la página?**
Contexto: el UX aprobado dice que "Atrás" vuelve al estado anterior de los filtros. Eso significa
que quien llega desde Google y aplica 4 filtros tiene que pulsar Atrás 5 veces para volver a Google;
a una persona mayor le parece que la web no le deja salir. Propuesta: los filtros cambian la URL
(se puede compartir), pero **sin** crear un paso de historial por cada uno; para quitar filtros
están los botones de cada filtro activo y "Quitar todos". Atrás sale de la página. ¿Lo cambiamos?

**P5. ¿Tenéis o aprobáis una fuente para la talla de balón según la edad o la categoría?**
Contexto: en regalos, los balones aparecen como "sin talla", pero un balón sí tiene talla (3, 4, 5)
y la adecuada depende de la categoría de juego del niño (las federaciones la fijan en sus normas por
categoría). Sin una fuente aprobada no podemos decir "talla 4 para tal edad", y el balón tendría que
ir como "Hay que saber su talla", que lo aparta de los primeros puestos en regalos. Propuesta: usar
la norma de la federación (RFEF o territorial) con enlace y fecha como fuente, revisada por el
equipo. ¿Quién la consigue o la aprueba? También proponemos cambiar las etiquetas a "No necesita
talla" / "Elige según su edad" / "Hay que saber su talla", porque "Sin talla" se confunde con
"agotado". ¿De acuerdo?

**P6. ¿Cómo encajamos la frase obligatoria de Amazon con la regla de no revelar cuántos somos?**
Contexto: Amazon Afiliados exige una frase de afiliado visible; la versión habitual en España está
en primera persona del singular, y vuestra regla de texto público es no revelar cuántas personas
forman el equipo. Ya está pendiente "verificar la frase de afiliado de Amazon". Propuesta: al
revisar el acuerdo, comprobar si se admite en plural ("En calidad de Afiliados de Amazon,
obtenemos ingresos…"); si no, usarla tal cual solo donde Amazon la exige (página de afiliación y
pie), no junto a cada botón. ¿Quién lo revisa?

**P7. ¿Aprobáis un bloque "Si no sabes cuál elegir" en las landings de regalo?**
Contexto: en la simulación, quien regala sin saber de fútbol (sobre todo personas mayores) se
bloquea ante muchas ideas. Propuesta: arriba de cada landing de regalo y para cada tramo de precio,
1 idea "No necesita talla" elegida por el equipo, con su motivo en una línea. Es recomendación en
nombre de la marca, así que necesita aprobación humana (unas 5 landings × 5 tramos = hasta 25
elecciones, revisables por temporada). ¿Lo hacemos al lanzar?

**P8. ¿Añadimos el botón "Compartir" en fichas, colecciones, landings de regalo y resultado del
asistente desde el lanzamiento?**
Contexto: hoy solo se puede compartir la selección de regalos y el comparador. Pero un niño que
encuentra unas botas no puede comprarlas: lo que hace es mandárselas a su familia; Marta pregunta
al grupo de familias; Carmen pregunta la talla a la madre del niño. Propuesta: botón "Compartir"
que abre la hoja de compartir del móvil (WhatsApp, etc.) con la URL limpia, sin datos personales.
Es poco trabajo y no afecta al SEO. ¿De acuerdo?

---

## 10. Aplazado (apuntado en docs/PENDIENTES.md, sección 8)

- Repetir una revisión corta de usabilidad sobre wireframes y UI cuando existan (ui-agent).
- Incluir en el test con usuarios reales (ya pendiente) las tareas T4, T5, X1 y X4 y perfiles de
  personas mayores y de niños con su familia.
- "Avísame si vuelve" (stock o talla, E5 del UX): fase 2, junto a los avisos de precio.
- Medir tras el lanzamiento: uso de navegadores integrados (WhatsApp, Instagram), abandono por
  pregunta del asistente, uso real del comparador y de "Compartir".
- Lista "Carta a los Reyes" o lista de deseos que crea el propio niño y comparte con su familia
  (oportunidad, fase 2, junto a la lista con cuenta).
- Página o estado sin conexión (versión ligera cuando falla la red): fase 2, según datos de
  rendimiento reales.

---

## Validación del usuario (05-12-2026) — PASO 4 APROBADO

1. **P1:** opción A. Sin precio con fuente no entran en páginas, filtros ni asistente por precio; sí en edad/receptor/superficie con "Precio: consúltalo en Amazon". Páginas de precio con 3+ productos con precio de feed.
2. **P2:** aprobada la estructura del resultado con "No lo sé" / "Juega en varios".
3. **P3:** 7 días: la cifra sigue visible, pero deja de contar para listas, filtros y "desde".
4. **P4:** "Atrás" sale de la página; los filtros no crean pasos de historial.
5. **P5:** fuente RFEF/territorial para talla de balón; etiquetas "No necesita talla" / "Elige según su edad" / "Hay que saber su talla".
6. **P6:** la frase de Amazon puede ir en singular ("Como afiliado de Amazon, obtengo ingresos…"): excepción aceptada a la regla de no revelar cuántos somos.
7. **P7:** aprobado el bloque "Si no sabes cuál elegir" (≈25 ideas seguras elegidas por el equipo). **Nuevo:** botón "Ruleta de regalos" para indecisos: gira y muestra una idea al azar, elegida solo entre las ideas seguras aprobadas por el equipo (respetando el tramo de precio y la edad elegidos si los hay).
8. **P8:** botón "Compartir" (menú nativo del móvil) en fichas, colecciones, regalos y resultado del asistente desde el lanzamiento.
