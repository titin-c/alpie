# Paso 9b · Panel interno, páginas editables por bloques y automatización (ux-agent)

Versión 1.0 (06-12-2026). Autor: ux-agent. Estado: **propuesta pendiente de decisión del usuario**
(preguntas en la sección 12).

Origen: el usuario decidió en el paso 5 (Q10) que ux-agent hiciera una especificación corta del
panel antes del paso 9; no se hizo (QA-12, pregunta 5 del paso 9). Su respuesta del 06-12-2026, copiada
íntegra en `02-ux.md`, "Anexo: panel interno y landings editables (06-12-2026)", amplía el encargo:

> "a piensa, recomienda y decido. piensa que ha de ser escalable a tienda online aunque ahora solo
> llevemos landings. en las landings que se editen los textos y se puedan incrustar querys.
> imaginate que hacemos una landing solo de silvatos, que añadamos los titulos, las cosas de seo, los
> textos y unos slides con 2 o 3 diseños con querys de categorias. todo esto se me acaba de ocurrir
> sobre la marcha si tienes algo mejor pensado me lo propones. la idea es que esto se acabe
> automatizando y te encargues tu solo de buscar kw y hacer posts y landings con enlaces a productos
> y a otras landings de la web"

Consumido por: architecture-agent (cambios al esquema y a `ARCHITECTURE.md`), design-system-agent
(componentes del panel), ui-agent, qa-agent, dev-agent.

Alcance: cómo funciona el panel (pantallas, roles, estados, flujos) y el modelo de páginas, consultas
de productos y automatización. Sin diseño visual. Los cambios al esquema de datos (`09-architecture.md`
§6) y a `ARCHITECTURE.md` se describen aquí como **propuestas**; esos dos archivos no se han tocado.

Vocabulario de este documento:
- **Página**: cualquier URL editorial de la web (hub, subcategoría, colección, regalo, jugador, guía,
  estática). Lo que el usuario llama "landing" es una página de tipo hub, subcategoría, colección o
  regalo. Lo que llama "post" se trata en la pregunta 5.
- **Consulta** (la "query" del usuario): una regla que elige productos (tipo, atributos, precio…).
- **Agente**: Claude trabajando con las herramientas del panel.
- **Revisión**: una versión de los textos y bloques de una página, que se aprueba y se publica.

---

## 1. Validación de las entradas

**Estado: correcciones aplicadas; una contradicción se plantea como pregunta.**

| # | Gap o contradicción | Qué hace este documento |
| --- | --- | --- |
| V1 | "Te encargues tú solo" choca con CLAUDE.md, reglas de publicación: "Recomendaciones, guías nuevas, textos en nombre de la marca: **nunca sin aprobación humana**", y con 03 §5.1 y §7.5 (los agentes redactan borradores; publica una persona). A la vez, CLAUDE.md pide "automatización máxima desde el inicio; revisión humana solo para excepciones" y el usuario dijo en el paso 5 que "el equipo no quiere revisar constantemente" | No se resuelve aquí. El flujo se diseña para que la revisión humana cueste lo mínimo (un toque, con diferencias y comprobaciones a la vista) y el nivel de autonomía es la **pregunta 1** |
| V2 | La pregunta Q6 del paso 5 ("¿cuántas páginas por semana podéis revisar y aprobar?") no se respondió | Sin ese dato no se puede fijar cuánto produce el agente. **Pregunta 2**; mientras tanto, el límite es un ajuste del panel |
| V3 | La web no tiene sección de "posts": hay guías (`/guias/`) y "contenido de atracción" (03 §5.2); CLAUDE.md dice que "las categorías funcionan como blog o lo acompañan" | **Pregunta 5** (dónde viven los posts) |
| V4 | El ejemplo del usuario, "una landing solo de silbatos", ya existe en el mapa SEO: `/material-de-arbitro/` tiene como palabra clave principal "silbato de árbitro" (rango 500, 03 §3.9). Una página nueva de silbatos competiría con ella (canibalización, 03 §6) | Se usa como ejemplo completo en la sección 6.5 y se pregunta cómo resolverlo (**pregunta 7**). Sirve también para mostrar que el panel debe detectar este choque solo |
| V5 | El esquema del paso 9 guarda `review_status` dentro de cada traducción de página y `products.indexable` como casilla. Con eso no se puede tener una versión publicada y otra en revisión a la vez, ni deshacer una publicación entera, ni saber por qué algo no es indexable | Se propone un modelo de revisiones y una indexabilidad calculada con motivo (secciones 5 y 10) |
| V6 | 03 §6 pide un "registro de frases clave" (`seo_keywords`) y que el panel **bloquee** principales duplicadas; el esquema del paso 9 no tiene esa tabla | Se añade (sección 10) |
| V7 | El rediseño "sport" cambió los bloques destacados (foto oscurecida o negro; naranja solo como alerta). Los bloques de color verde/naranja de 08-ui.md C-09 quedan en revisión | Los bloques editables remiten a **las variantes vigentes del design system**, sin fijar colores aquí |
| V8 | Las normas de Google sobre contenido generado a gran escala no se han podido consultar en fuente oficial en esta sesión (developers.google.com no es accesible desde aquí) | No se describen. Queda en `docs/PENDIENTES.md` §15 comprobarlas antes de activar la publicación de contenido del agente |

**Suposiciones** (marcadas donde se usan):
- [SUPUESTO S1] No sabemos cuántas personas usarán el panel ni desde qué dispositivo. Se diseña para
  ordenador y se exige que la **revisión y aprobación** funcionen también en el móvil.
- [SUPUESTO S2] El agente tiene acceso a las mismas fuentes de palabras clave que CLAUDE.md declara
  gratuitas (autocompletar, Trends, CSV de Keyword Planner exportado por el equipo, Search Console
  cuando la web esté publicada). Qué parte se puede leer de forma automática se comprueba al montarlo.

---

## 2. Personas del panel

### Persona P1: quien decide (responsable del proyecto)
- **Objetivo principal**: que la web crezca en páginas y tráfico sin dedicarle horas; decidir lo
  importante (qué se publica en nombre de la marca) y nada más.
- **Contexto de uso**: ratos sueltos, a menudo fuera del ordenador [S1]. Entra cuando le avisan de
  que hay algo que aprobar.
- **Nivel de conocimiento**: alto del negocio y del fútbol; medio de SEO; no quiere tocar código.
- **Frustraciones** (de los informes): "no quiere revisar constantemente" (paso 5); quiere que "se
  acabe automatizando".
- **Comportamiento clave**: aprueba o rechaza en bloque si confía; entra en detalle solo si algo le
  chirría.
- **Impacto en diseño**: pantalla "Hoy" con solo lo que le toca; aprobar en un toque con las
  diferencias y las comprobaciones resumidas; revisión usable en móvil; avisos agrupados (un resumen
  diario, no un aviso por cosa) (D-P2, D-P3, D-P4).

### Persona P2: quien edita (persona del equipo que mantiene contenidos)
- **Objetivo principal**: crear y ajustar páginas (títulos, textos, bloques de productos, enlaces),
  resolver la cola (cruces dudosos, "el precio no coincide", fichas) y corregir lo que propone el
  agente.
- **Contexto de uso**: ordenador, sesiones largas, a veces a la vez que otra persona [S1].
- **Nivel de conocimiento**: medio-alto del producto; conoce las reglas SEO por el panel, no de
  memoria.
- **Frustraciones** (previsibles por los requisitos): reglas SEO que hay que recordar (longitud de
  title, principal duplicada, umbrales de indexación); no saber si un cambio rompe otra página;
  pisarse con otra persona.
- **Comportamiento clave**: trabaja por lotes; quiere ver la página como en la web antes de publicar;
  necesita deshacer sin miedo.
- **Impacto en diseño**: el editor aplica las reglas SEO y de composición por sí mismo (bloquea o
  avisa con el motivo); vista previa real; aviso de edición simultánea; deshacer por cambio y por lote
  (D-P5, D-P6, D-P9, D-P10).

### Actor A: el agente (Claude)
No es una persona, pero es quien más va a escribir en el panel y condiciona permisos y estados.
- **Objetivo**: encontrar huecos de palabras clave y convertirlos en borradores de páginas y posts
  con productos y enlaces.
- **Restricciones**: nunca inventa datos (CLAUDE.md); no puede saltarse comprobaciones; sus cambios
  quedan firmados como "agente" y se deshacen igual que los de una persona.
- **Impacto en diseño**: rol propio con permisos limitados (sección 3); propuestas y borradores
  entran en la cola como cualquier otro; interruptor de pausa y límites de volumen (D-P11, D-P12).

---

## 3. Roles y permisos

Propuesta (la alternativa es la **pregunta 6**):

| Acción | Administración | Edición | Agente | Importador |
| --- | --- | --- | --- | --- |
| Ver todo el panel | Sí | Sí | Solo lo que usa | No (no entra al panel) |
| Crear y editar borradores de páginas, fichas, consultas | Sí | Sí | Sí | Fichas en borrador o "básicas" (reglas de CLAUDE.md) |
| **Aprobar y publicar** textos en nombre de la marca (páginas, guías, recomendaciones, texto propio de fichas) | Sí | Sí | **No** (según la regla actual; ver pregunta 1) | No |
| Aprobar cruces dudosos, ideas de regalo, "el precio no coincide" | Sí | Sí | Puede proponer la resolución | No |
| Redirecciones, sinónimos, menú de la web | Sí | Sí | Proponer | Redirecciones automáticas al cambiar un slug |
| Retirar una página (con redirección) | Sí | Sí | No | No |
| Deshacer cambios propios | Sí | Sí | — | — |
| Deshacer cambios de otros | Sí | Sí | No | — |
| Ajustes (umbrales, límites del agente, pausa del importador y del agente) | Sí | Solo pausar | No | — |
| Equipo (altas, bajas, roles) | Sí | No | No | — |

Reglas:
- Cada persona entra con su propia cuenta (multiusuario, SEO Q11). Nada de cuentas compartidas: el
  registro de cambios tiene que decir quién hizo qué.
- Inicio de sesión (usuario, 13-12-2026, opción A): correo y contraseña **más un código de un solo uso de una app de
  autenticación** (MFA TOTP de Supabase Auth), obligatorio para todo el equipo. Una sesión sin el
  segundo factor verificado (nivel `aal2`) no entra. Si alguien pierde el móvil, una persona con
  Administración le borra el factor y vuelve a darlo de alta al entrar (procedimiento en
  docs/PENDIENTES.md §15). La entrada de ejemplo sin contraseña sigue existiendo solo en `next dev`.
- Mínimo una persona con Administración; el panel no deja quitar el último administrador.
- El agente y el importador no tienen contraseña ni sesión de navegador: actúan con permisos de
  servidor limitados a lo que dice esta tabla (lo detalla security-agent en el paso 13).
- Quien publica algo escrito por otra persona o por el agente queda como "aprobado por".

---

## 4. Pantallas del panel

Menú (en este orden): **Hoy · Revisar · Páginas · Productos · Selecciones · Palabras clave ·
Regalos · Importaciones · Registro · Ajustes**. Redirecciones, sinónimos, menú de la web y equipo
viven dentro de Ajustes (se tocan poco).

| Pantalla | Para qué | Qué contiene |
| --- | --- | --- |
| **Hoy** (inicio) | Lo que necesita a esta persona ahora | Contadores por tipo de la cola (con enlace filtrado); alertas (importador en pausa, agente en pausa, muchas alertas de precio); resumen del día (importación: productos nuevos, ofertas actualizadas, retirados; agente: propuestas y borradores); fechas límite estacionales próximas (03 §5.3) con su página y estado |
| **Revisar** (cola) | Una sola cola para todo lo que espera a una persona | Lista con tipo, motivo, origen (persona, agente, importador, aviso de la web), antigüedad, fecha límite si la hay, asignado a. Filtros por tipo y por "lo mío". Tipos: revisión de página, texto de ficha, cruce dudoso, precio que no coincide, idea de regalo, propuesta del agente, alerta del importador |
| **Revisión de un elemento** | Decidir con todo a la vista | Vista previa como en la web (móvil y ordenador); diferencias con lo publicado; comprobaciones automáticas (sección 6.4) con su resultado; quién lo hizo y por qué (en las del agente, la palabra clave, su fuente y la página que deja de competir); acciones: **Aprobar y publicar** (o programar), **Pedir cambios** (con comentario), **Descartar** |
| **Páginas** | Inventario de páginas | Tabla: título, tipo, URL, estado de publicación, indexable sí/no **con motivo**, palabra clave principal, enlaces entrantes, última modificación. Filtros por tipo, estado, "no indexable", "huérfana" (menos de 3 enlaces entrantes, 03 §7.7) |
| **Editor de página** | Crear o cambiar una página | Campos SEO; bloques (sección 6); vista previa; comprobaciones en vivo; historial de revisiones |
| **Productos** | Fichas | Tabla: producto, tipo, estado (borrador, básica, publicada, retirada), indexable con motivo, ofertas activas, colecciones. Ficha: atributos con su fuente, categoría principal, colecciones, texto propio (veredicto, para quién sí / no), que pasa por revisión como una página |
| **Selecciones** (consultas guardadas) | Reglas de productos reutilizables | Lista de consultas con nombre, nº de productos ahora y páginas que las usan. Editor de consulta con recuento y lista en vivo (sección 6.3) |
| **Palabras clave** | Registro de frases clave (03 §6) | Una fila por frase e idioma: rango de volumen, fuente y fecha, intención, página asignada y papel (principal o secundaria), estado (propuesta, asignada, en espera de productos, descartada con motivo). Vistas: huecos (sin página), choques (dos páginas para la misma búsqueda) |
| **Regalos** | Ideas seguras de regalo | Por edad y tramo: ideas aprobadas, contador (la ruleta solo aparece con más de 6, CLAUDE.md), aviso cuando un tramo baja de 7; proponer, aprobar, retirar |
| **Importaciones** | Feeds | Feeds con última ejecución y resultado; resumen diario; pausa y reanudación; enlace a los cruces dudosos de cada ejecución |
| **Registro** | Historial con deshacer | Cada cambio: qué, quién (persona, agente, importador), cuándo, antes y después; **Deshacer** por cambio y por lote (una publicación o una ejecución del agente entera) |
| **Ajustes** | Configuración | Umbrales (precio válido 24 h / 7 días, publicación e indexación de colecciones, límite diario de fichas, pausa por alertas), límites y pausa del agente, redirecciones, sinónimos del buscador, menú de la web, slugs reservados, equipo y roles |

Lo que no está: la marca no se cambia desde el panel (decisión del paso 5, Q3).

---

## 5. Estados

Se separan dos cosas que hoy se mezclan: **si una página está publicada** (lo decide una persona) y
**si es indexable** (lo calcula el sistema con las reglas de 03 §7.3).

### 5.1 Revisiones de una página (textos, campos SEO y bloques)

Cada página e idioma tiene como máximo **una revisión publicada** y **una revisión en curso**. La web
sigue mostrando la publicada mientras la nueva se escribe y se revisa.

| Estado | Qué significa | Quién lo cambia | Siguiente |
| --- | --- | --- | --- |
| Borrador | Se está escribiendo; se guarda solo | Persona o agente | En revisión |
| En revisión | Esperando aprobación en la cola | Al enviar | Aprobada / Cambios pedidos / Descartada |
| Cambios pedidos | Vuelve a quien la escribió con un comentario | Revisor | Borrador (el autor corrige) |
| Aprobada · programada | Se publicará en la fecha elegida | Revisor | Publicada (automático en la fecha) |
| Publicada | Es la que ve la web | Al aprobar o en la fecha | Sustituida (cuando se publica otra) |
| Sustituida | Versión anterior, guardada para deshacer | Automático | — (se puede restaurar como nueva revisión) |
| Descartada | No se publica | Revisor o autor | — |

Una página nueva no existe en la web hasta que se publica su primera revisión. Retirar una página
publicada es una acción aparte: pide redirección (a otra página) o 410 (03 §7.9); nunca se borra sin
más.

### 5.2 Indexación (calculada, con motivo)

| Resultado | Cuándo (reglas de 03 §7.3, sin cambios) |
| --- | --- |
| Indexable | Cumple su regla: hub y subcategoría con texto propio y ≥ 6 productos; colección por reglas con ≥ 5; ficha con texto propio aprobado y oferta activa o botón de Amazon; guía siempre |
| No indexable, con motivo visible | "4 de 5 productos", "sin texto propio aprobado", "0 productos desde hace 30 días", "página de entrada", "jugador sin fuente fechada"… |
| No indexable a mano | Una persona puede **quitar** la indexación (con motivo). No puede forzarla por debajo del umbral, salvo el caso que 03 §7.3 ya prevé: hub o subcategoría con menos de 6 productos cuyo texto aporta, marcado como "indexable por su texto" y aprobado |

La histéresis de 30 días (QA-16) se aplica sola. Cada cambio de indexable a no indexable (y al revés)
queda en el registro y aparece en el resumen del día.

### 5.3 Fichas

| Estado | Qué significa | Indexable |
| --- | --- | --- |
| Borrador | Creada por el importador sin datos suficientes, o cruce dudoso | No (no se publica) |
| Básica | Publicada con datos del feed; sin texto propio | No (noindex, follow) |
| Publicada | Tiene texto propio aprobado | Según 5.2 |
| Retirada | Sin ofertas; a los 90 días, redirección al sucesor o a la categoría (02 E9) | No |

"Pasar una ficha a indexable" (CLAUDE.md) = aprobar su texto propio. El texto de la ficha sigue el
mismo ciclo de revisiones que una página (5.1), así que el agente puede redactarlo y una persona
aprobarlo igual que una landing.

### 5.4 Palabras clave

Propuesta → Asignada (a una página, como principal o secundaria) / En espera de productos (no hay
bastantes para el umbral) / Descartada (con motivo: ya cubierta, fuera de alcance, sin producto,
prohibida por las reglas, como "réplicas" o "más vendidos" sin fuente).

---

## 6. Páginas editables por bloques

### 6.1 Propuesta: tipos de página con plantilla + bloques permitidos

Lo que pide el usuario (títulos, SEO, textos y carruseles con consultas de categorías) se resuelve
mejor con **tipos de página** que con páginas libres:

- Cada tipo (hub, subcategoría, colección, regalo, jugador, guía, estática) tiene su **plantilla**
  (las de 08-ui.md §7.4) con unos bloques **obligatorios** en un orden fijo y unos bloques
  **opcionales** permitidos.
- Quien edita (o el agente) rellena los obligatorios, añade, quita y ordena los opcionales dentro de
  las zonas que la plantilla permite.
- El editor aplica solo las reglas de composición del design system y de la UI aprobada (ver 6.2).

Motivo: las reglas SEO (contenido mínimo por tipo, un H1, criterio visible, productos en la primera
pantalla del móvil) y de diseño ("ningún estilo suelto", componentes atómicos) se cumplen por
construcción; el agente produce páginas coherentes sin tomar decisiones de diseño. La alternativa
(constructor libre o campos fijos sin bloques) es la **pregunta 4**.

### 6.2 Catálogo de bloques

Todos usan componentes ya definidos (08-ui.md §7; nombres de código de `ARCHITECTURE.md` §3.1).

| Bloque | Componente | Qué se edita | Dónde se permite | Reglas |
| --- | --- | --- | --- | --- |
| Título de página | `PageTitle` | H1 de SEO (antetítulo) y título comercial | Todas, primero, obligatorio | Un solo H1; contiene la principal (03 §7.4) |
| Respuesta corta | `ShortAnswer` | Texto de 2-3 líneas + "Qué mirar" opcional | Hub, subcategoría, guía (obligatorio); colección (como "criterio de selección", obligatorio) | Se llama "Respuesta corta" (CLAUDE.md) |
| **Listado principal** | `ProductRow` en filas + filtros, ordenar, comparar | Consulta (6.3), orden por defecto, filtros que se ofrecen | Hub, subcategoría, colección, regalo: uno y obligatorio | Define qué productos "están en" la página (para "También está en", umbrales e `ItemList`). En móvil, por encima de los textos largos |
| **Productos destacados** | 3 presentaciones: **carrusel** (`Carousel` de `ProductTile`), **rejilla** (`ProductGrid` de `ProductTile`) o **filas** (`ProductRow`) | Título del bloque, consulta, orden, número máximo (p. ej. 4-12), motivo por producto opcional | Todas salvo estática; varios por página | Escaparate: **no cuenta** para umbrales ni para "También está en". Si la consulta devuelve menos de 3, el bloque no se muestra en la web (y el editor lo avisa) |
| Nuestra selección | `ProductRow` o carrusel, con motivo obligatorio por producto | Productos elegidos y su motivo (40-80 palabras en colecciones, 03 §5.1) | Hub, subcategoría, colección | Curada; nunca rotulada "más vendidos" (D17) |
| Texto | Texto con H2/H3, listas y enlaces | Párrafos, subtítulos, enlaces internos | Todas | Sin estilos sueltos; sin precios escritos a mano; sin datos técnicos sin fuente |
| Tabla de guía | `GuideTable` | Filas, columnas y **fuente obligatoria** | Guía | Sin fuente, celdas "Pendiente" (como la tabla de tallas de balón) |
| Bloque destacado | `FeatureBlock` (variantes vigentes del design system: foto oscurecida o negro) | Título, texto, botón con enlace interno | Todas | Nunca con listas de productos dentro (C-09); las reglas de vecindad entre bloques las aplica el editor |
| Enlaces a otras páginas | Carrusel de `CollectionLink` o `EntryLink` en fila | Automático (relacionadas, 6.4) o elegidas a mano | Todas | Solo páginas publicadas e indexables; texto del enlace = principal de la página destino (03 §7.7) |
| Preguntas frecuentes | `FaqSection` | Pregunta y respuesta | Hub, subcategoría, colección, regalo, guía | Solo preguntas visibles (03 §7.6) |
| Si no sabes cuál elegir + Ruleta | `GiftRoulette` y bloque de ideas seguras | Nada: salen de las ideas de regalo aprobadas | Regalo | La ruleta solo con más de 6 ideas para esa edad y tramo |
| Firma y fecha | `Byline` | Nada: automática | Guía, colección | "Equipo {marca}"; fecha real de modificación (no cambia con cada importación de precios, 03 §7.4) |

Campos SEO de cada página (03 §7.4, sin cambios): slug, title, description, H1, principal,
secundarias, robots (calculado, ver 5.2), canonical opcional, imagen para compartir (generada, sin
precios), fecha de revisión. Title y description salen de la plantilla del tipo y se pueden editar.

### 6.3 Consultas guardadas ("Selecciones")

Una consulta es una regla con nombre que elige productos. Se guarda una vez y la usan varias
páginas y bloques.

Qué puede filtrar (todo sale del modelo de datos genérico, R-MODELO):
- Tipo de producto (con sus hijos: "Arbitraje" incluye silbatos y tarjetas).
- Atributos del tipo (superficie, cierre, talla de balón…), público, tramo de edad, marca.
- Precio "desde" máximo y mínimo (solo cuenta el **precio válido**: más de 7 días sin comprobar no
  entra; Amazon sin cifra no entra en reglas de precio, CLAUDE.md).
- Pertenencia a una categoría o a otra colección.
- Disponibilidad (por defecto, solo con alguna oferta activa).
- Incluir o excluir productos concretos a mano.
- Orden: precio, selección editorial (posición manual), novedades; "más elegidos" solo cuando exista
  esa fuente (PENDIENTES §2).

Mientras se edita, el panel muestra **cuántos productos cumple ahora y cuáles**, y avisa si la
página que la usa como listado principal quedaría por debajo de su umbral.

Relación con lo que ya está definido:
- Una **colección por reglas** es una página cuyo listado principal es una consulta guardada.
- Una **colección curada** es una página cuyo listado principal es una lista manual.
- Hubs y subcategorías usan una consulta por categoría.
- Por eso no hacen falta dos sistemas: colecciones y bloques de productos comparten las consultas.

### 6.4 Enlazado interno automático

Las reglas de 03 §7.7 se convierten en comportamiento del panel:

| Regla SEO | Qué hace el sistema |
| --- | --- |
| Hub → hijos; hijos → hub y laterales (edad ↔ presupuesto ↔ superficie ↔ guía ↔ regalos) | El bloque "Enlaces a otras páginas" se rellena solo con las páginas relacionadas publicadas e indexables, por categoría, tipo de producto y tramo de edad. Quien edita puede fijar, quitar u ordenar |
| Ficha → "También está en" | Automático desde los listados principales (6.2) |
| Guía ↔ categoría | Al escribir un texto, el panel **sugiere** enlazar la primera mención de la principal de otra página (con esa principal como texto del enlace). Una sugerencia aceptada pasa a ser parte del texto y se revisa con él |
| Sin huérfanas (≥ 3 enlaces entrantes) | La tabla de Páginas marca las huérfanas. Al publicar una página nueva, el sistema propone (como revisiones de esas páginas) añadir enlaces desde 3 páginas relacionadas; las páginas con bloque automático ya la enlazan sin revisión |
| Enlace a página no indexable o retirada | Los bloques automáticos la quitan solos; en un texto, la comprobación avisa |

### 6.5 Ejemplo del usuario: la landing de silbatos

Datos existentes: `/material-de-arbitro/` (P1, 03 §3.9) tiene como principal "silbato de árbitro"
(500) y como secundarias "silbato de arbitro", "silbato arbitro profesional", "pito de arbitro",
"silbatos fox 40 classic", "tarjetas arbitro" (500 cada una). Su title de ejemplo es "Silbato de
árbitro, tarjetas y material para arbitrar".

Qué pasa si alguien crea una página nueva "Silbatos de árbitro" en el panel:
1. Al escribir la principal "silbato de árbitro", el editor **bloquea** el guardado como principal:
   "Esta búsqueda ya es la principal de Material de árbitro (/material-de-arbitro/)". Ofrece: usar
   esa página, o reasignar (pregunta 7).
2. Si se resuelve con la opción recomendada (la página de árbitro **es** la de silbatos), se edita
   esa página así:

| Orden | Bloque | Contenido |
| --- | --- | --- |
| 1 | Título | H1 "Silbato de árbitro y material para arbitrar"; título comercial a elegir |
| 2 | Respuesta corta | Qué mirar en un silbato (texto propio; datos técnicos solo con fuente) |
| 3 | Listado principal (filas) | Consulta "Arbitraje" (silbatos y tarjetas), orden por precio |
| 4 | Productos destacados (carrusel) | Consulta "Silbatos": tipo Arbitraje › Silbatos |
| 5 | Productos destacados (rejilla) | Consulta "Tarjetas de árbitro" |
| 6 | Texto | Cómo elegir silbato (con y sin bola, con cordón o de dedo) **solo si** esos atributos están definidos para el tipo y tienen fuente |
| 7 | Preguntas frecuentes | De las búsquedas reales (autocompletar) |
| 8 | Enlaces a otras páginas | Automático: regalos para un árbitro, material de entrenamiento |

"Silbatos Fox 40": un carrusel por marca o modelo solo si hay productos de esa marca con oferta; si
no, el bloque no se muestra y el editor lo explica. No se escribe nada sobre un producto que no tiene
ficha.

---

## 7. Escalable a tienda online (sin construirla)

Principio: **el contenido nunca apunta a "dónde se compra"; apunta a productos.** "Dónde se compra"
es una capa aparte que hoy solo tiene afiliación y mañana podrá tener tienda propia.

| Capa | Qué contiene | Hoy | Con tienda propia |
| --- | --- | --- | --- |
| Catálogo | Tipo, producto, variante (talla, color, GTIN), atributos con fuente, imágenes | Ya en el esquema del paso 9 | Igual. Se añade una referencia interna por variante (SKU), que se puede dejar preparada ahora (sección 10) |
| Dónde comprar (ofertas) | Precio, disponibilidad, tienda, enlace | Solo tiendas afiliadas | Una tienda más, marcada como **propia**: su "oferta" lleva a añadir al carrito en lugar de salir a otra web. El componente de oferta (`OfferRow`) gana una variante; ninguna página cambia |
| Contenido | Páginas, bloques, consultas, palabras clave, enlaces | Este documento | Igual. Las consultas pueden filtrar "se vende aquí" como un atributo más |
| Venta (no existe) | Carrito, pedidos, pagos, envíos, devoluciones, clientes, stock | Nada | Módulo nuevo con tablas propias; no toca catálogo ni contenido |
| Personas | Equipo (panel) y público (cuenta de fase 2) | Equipo | Clientes dentro del público. **No mezclar** la cuenta de equipo con la de cliente desde ya |

Qué se hace ahora porque cuesta poco y evita rehacer:
1. Tipo de tienda (`affiliate` / `own`) en la tabla de tiendas.
2. SKU propio opcional por variante.
3. Reservar ya los slugs que usaría la tienda (`carrito`, `pedido`, `mi-cuenta` ya está) para que el
   panel no deje crear páginas con esos nombres.
4. Ninguna regla de negocio escrita como "la oferta siempre es de afiliado": la salida a tienda, el
   precio válido y los datos estructurados leen el tipo de tienda.

Qué no se hace: carrito, stock, pagos, pedidos, impuestos ni textos legales de venta. Cuando llegue,
habrá que revisar decisiones que hoy dependen de "no vendemos": D8 de 02-ux.md (el botón no se llama
"Comprar") y el texto de afiliación (anotado en PENDIENTES §15).

---

## 8. Automatización: el agente de palabras clave, posts y landings

### 8.1 Flujo propuesto

| # | Paso | Qué hace | Automático | Control humano |
| --- | --- | --- | --- | --- |
| 1 | Recoger palabras clave | Lee las fuentes gratuitas de CLAUDE.md: autocompletar, Trends, CSV de Keyword Planner que sube el equipo, Search Console cuando la web esté publicada [S2] | Sí | El equipo sube los CSV de Keyword Planner |
| 2 | Agrupar y comparar con el registro | Agrupa por intención; compara con el registro de frases clave (pantalla Palabras clave) | Sí | — |
| 3 | Decidir qué hacer con cada grupo | Ya cubierta (asigna como secundaria) / sección nueva en una página existente / página nueva / descartada con motivo | Sí, como **propuesta** | Visible en la cola; ver pregunta 1 |
| 4 | Detectar huecos y choques | Frases sin página; páginas con impresiones y mala posición (Search Console); dos URL que aparecen para la misma búsqueda (canibalización, 03 §6); principal ya usada | Sí | — |
| 5 | Comprobar que hay producto | Crea o reutiliza la consulta y cuenta productos con precio válido. Si no llega al umbral (3 para publicar, 5 para indexar; 6 en hubs), la frase queda "en espera de productos" y se revisa en cada importación | Sí | — |
| 6 | Redactar | Borrador con la plantilla del tipo de página: campos SEO, bloques, motivos por producto, preguntas frecuentes de búsquedas reales, enlaces internos (6.4). Nunca inventa: un dato sin fuente se deja fuera | Sí | — |
| 7 | Comprobar | Las mismas comprobaciones que el editor (8.2) | Sí | — |
| 8 | Revisar y aprobar | Entra en la cola con diferencias, comprobaciones, palabra clave y fuente | — | **Sí, según la regla actual** (textos en nombre de la marca). Es la pregunta 1 |
| 9 | Publicar | En la fecha elegida o al aprobar; respeta el límite semanal y diario; regenera la página y el sitemap | Sí | — |
| 10 | Enlazar desde otras páginas | Propone enlaces desde 3 páginas relacionadas (6.4) | Sí, como propuesta | Las que tocan textos, en la cola |
| 11 | Seguir y refrescar | A las semanas, mira Search Console; propone mejoras; 6-8 semanas antes de cada pico estacional (03 §5.3) prepara la actualización | Sí, como propuesta | Como el paso 8 |

Tareas que el agente **sí** puede hacer sin aprobación con las reglas actuales (no son textos en
nombre de la marca): proponer y asignar secundarias en el registro, completar datos con fuente en
fichas básicas (CLAUDE.md ya lo prevé), mantener consultas y listados, detectar huecos y choques,
rellenar bloques automáticos de enlaces, avisar de páginas huérfanas o por debajo del umbral.

### 8.2 Comprobaciones (en el editor y en el agente)

| Bloquean la publicación | Avisan |
| --- | --- |
| Principal ya usada por otra URL del mismo idioma (03 §6) | Title > 60 o description fuera de 120-155 caracteres |
| Slug reservado o ya en uso | Texto propio por debajo de la extensión orientativa del tipo (03 §5.1) |
| Precio escrito en title o description (03 §7.4) | "Mejores" en una página que no ordena con criterio editorial |
| "Más vendidos" sin fuente (D17) | Enlace a una página no indexable o retirada |
| Falta un bloque obligatorio del tipo | Página nueva con menos de 3 enlaces entrantes previstos |
| Tabla de guía sin fuente | Listado principal por debajo del umbral de indexación (se publicará como no indexable) |
| Texto que invita a menores a comprar o a pedir que les compren (regla aprobada en el paso 5) | Bloque de productos con menos de 3 (no se mostrará) |

La última de la izquierda no se puede detectar con total seguridad de forma automática: el agente la
revisa en sus textos y la revisión humana la confirma.

### 8.3 Salvaguardas

- **Límites**: páginas nuevas por semana y publicaciones por día, en Ajustes (valor según la
  pregunta 2).
- **Interruptor**: "Pausar agente" en Hoy y en Ajustes; se pausa solo si muchas propuestas suyas se
  rechazan seguidas (umbral en Ajustes).
- **Deshacer por lote**: todo lo que hace una ejecución del agente se puede deshacer de una vez.
- **Trazabilidad**: cada borrador guarda la palabra clave, su fuente y fecha, y las consultas usadas.
- **Normas de Google**: comprobar en la documentación oficial de Google Search Central qué dice sobre
  contenido generado a gran escala y con IA **antes de activar la publicación de contenido del
  agente** (no se ha podido consultar en esta sesión; PENDIENTES §15).

---

## 9. Flujos

### 9.1 Flujo principal FP1: aprobar un borrador del agente (P1)

| Paso | Acción usuario | Input | Output sistema | Decisión |
| --- | --- | --- | --- | --- |
| 1 | Recibe el resumen del día (correo o aviso) y abre Hoy | — | "3 páginas para aprobar" con enlace a la cola filtrada | — |
| 2 | Abre el primer elemento | — | Vista previa en móvil; arriba: palabra clave y fuente, página nueva o cambio, comprobaciones (todo en verde o con avisos) | Hay un bloqueo → no aparece "Aprobar"; aparece el motivo y "Pedir cambios" |
| 3 | Mira diferencias (si es un cambio) | — | Texto añadido y quitado marcado; bloques añadidos, quitados o movidos | — |
| 4 | Aprueba | "Aprobar y publicar" o "Programar" con fecha | "Publicada" con enlace a la web y "Deshacer"; pasa al siguiente elemento | Pide cambios → comentario obligatorio; vuelve al agente |
| 5 | Termina la cola | — | "No queda nada por revisar" | — |

### 9.2 Flujo principal FP2: crear una landing a mano (P2)

| Paso | Acción usuario | Input | Output sistema | Decisión |
| --- | --- | --- | --- | --- |
| 1 | Páginas → "Nueva página" | Tipo de página y página padre | Borrador con los bloques obligatorios del tipo, title y description de la plantilla | — |
| 2 | Escribe la principal | Frase | Comprueba el registro en vivo | Ya usada → bloqueo con enlace a la página que la tiene (6.5) |
| 3 | Elige slug | Texto | Slug normalizado (03 §7.1) | Reservado o en uso → bloqueo |
| 4 | Configura el listado principal | Consulta guardada o nueva | Recuento y lista en vivo; aviso si no llega al umbral | — |
| 5 | Añade bloques opcionales | Tipo de bloque, presentación (carrusel, rejilla, filas), consulta | Vista previa al lado | Bloque no permitido en ese tipo o en esa posición → no se ofrece |
| 6 | Escribe textos | Texto | Sugerencias de enlaces internos; comprobaciones en vivo | — |
| 7 | Envía a revisión o publica | — | Si tiene permiso de aprobar: "Publicar" (queda como autor y aprobador). Si no: a la cola | Bloqueos pendientes → no se puede enviar |

### 9.3 Flujos alternativos

**Error**
| Situación | Comunicación | Recuperación |
| --- | --- | --- |
| Falla el guardado | "No se ha podido guardar. Tus cambios siguen aquí." en la propia pantalla | Reintento automático y botón "Reintentar"; el borrador local no se pierde |
| Falla la publicación (regeneración de la página) | Elemento marcado "Publicación pendiente" en Hoy | Reintento automático; si falla 3 veces, alerta con "Reintentar" |
| Consulta que deja de cumplir el umbral tras una importación | Aviso en el resumen del día y en la página: "Ha bajado de 5 a 4 productos: no indexable" | Ampliar la consulta o esperar; la página sigue publicada (03 §7.3) |
| Deshacer imposible (otro cambio posterior tocó lo mismo) | "No se puede deshacer solo este cambio: después se cambió X" | Abrir el historial y restaurar una revisión anterior completa |

**Estado vacío**
| Situación | Qué ve | Acción sugerida |
| --- | --- | --- |
| Primera vez (sin páginas) | "Aún no hay páginas" | "Crear página" y "Ver propuestas del agente" |
| Cola vacía | "No queda nada por revisar" | Ninguna |
| Consulta sin productos | "Ningún producto cumple esta regla ahora" + qué filtro lo impide | Quitar filtros |
| Palabras clave sin datos | "Sube un CSV de Keyword Planner o espera a Search Console" | Subir CSV |

**Cancelación**
- El borrador se guarda solo cada pocos segundos; salir no pierde nada. "Descartar borrador" pide
  confirmación y queda en el registro.
- Cerrar una revisión sin decidir la deja en la cola, sin asignar a nadie.

**Edición simultánea**
- Al abrir una página que otra persona (o el agente) está editando: "{Persona} está editando esta página
  desde las 10:32". Se puede ver; para editar hay que esperar o pedirle que la suelte. Si alguien
  guarda sobre una revisión que cambió entretanto, el panel muestra las dos y pide elegir.

**Caminos alternativos**
- Desde un aviso de la web ("¿El precio no coincide?") → elemento en la cola con la oferta, la fecha
  de comprobación y el enlace a la tienda.
- Desde la tabla de Páginas, filtro "No indexable" → página con su motivo y cómo resolverlo.
- Desde Palabras clave, "Crear página para esta frase" → FP2 con la principal ya puesta.

---

## 10. Cambios propuestos al esquema (09-architecture.md §6) y a ARCHITECTURE.md

No se han editado esos archivos. Lo aplica architecture-agent si el usuario lo aprueba.

### 10.1 Esquema de datos

| Tabla | Cambio | Motivo |
| --- | --- | --- |
| `page_translations` | Quitar `review_status` y los campos de texto (`title`, `description`, `h1`, `commercial_title`, `body`); añadir `published_revision_id`. Se quedan `path`, `locale`, `canonical`, `date_modified` | Las versiones viven en revisiones (5.1) |
| **`content_revisions`** (nueva) | `id`, `page_translation_id`, `number`, `seo` (JSON: title, description, h1, título comercial, imagen), `blocks` (JSON validado: tipo, orden, propiedades, `query_id`), `status` (`draft` / `in_review` / `changes_requested` / `approved` / `published` / `superseded` / `discarded`), `author_kind` (`person` / `agent`), `author_id`, `reviewed_by`, `reviewed_at`, `publish_at`, `agent_run_id` | Una publicada + una en curso; deshacer = restaurar; los motivos por producto viajan con el texto |
| `pages` | `kind` incluye `product` (ya está): el texto propio de la ficha usa revisiones como cualquier página | "Fichas a indexables" = aprobar su revisión (5.3) |
| **`product_queries`** (nueva) | `id`, `name`, `type_id`, `filters` (JSON), `include_ids[]`, `exclude_ids[]`, `sort`, `max_items` | Consultas reutilizables (6.3) |
| `collections` | `rule` (JSON) pasa a `query_id`; `collection_items` se queda para las curadas | Un solo sistema de consultas |
| vista **`page_indexability`** (nueva) | `page_id`, `locale`, `indexable`, `reason` | Indexación calculada con motivo (5.2). Sustituye a `products.indexable` y al `robots` editable |
| `page_translations` | Añadir `index_override` (`none` / `force_noindex` / `indexable_by_text`) y `override_reason` | Únicos ajustes manuales permitidos (5.2) |
| **`seo_keywords`** (nueva) | `id`, `locale`, `phrase`, `volume_range`, `source`, `source_date`, `intent`, `page_id`, `role` (`primary` / `secondary`), `status`, `reason`. Único (`locale`, `phrase`); una sola principal por frase e idioma | Registro de frases clave y bloqueo de principales duplicadas (03 §6) |
| **`page_links`** (nueva, se rellena al publicar) | `from_page_id`, `to_page_id`, `locale`, `anchor`, `kind` (`text` / `auto_block` / `nav`) | Huérfanas, enlaces a páginas no indexables, enlazado al publicar (6.4) |
| `review_queue` | `kind` cerrado: `page_revision`, `match_candidate`, `price_report`, `gift_idea`, `agent_proposal`, `import_alert`; añadir `priority`, `due_at`, `created_by_kind` | Una sola cola (pantalla Revisar) |
| **`review_comments`** (nueva) | `queue_item_id`, `author_id`, `text`, `created_at` | "Pedir cambios" |
| `team_members` | `role` = `admin` / `editor` (según la pregunta 6) | Roles de la sección 3 |
| **`agent_runs`** (nueva) | `id`, `kind` (`keywords` / `draft` / `refresh`), `started_at`, `finished_at`, `stats` (JSON), `status`, `paused_reason` | Límites, pausa y deshacer por lote |
| `change_log` | Añadir `actor_kind` (`person` / `agent` / `importer`), `batch_id`, `undo_of` | Deshacer por lote y deshacer de un deshacer |
| **`edit_locks`** (nueva) | `entity`, `entity_id`, `held_by`, `since`, `expires_at` | Aviso de edición simultánea |
| `settings` | Claves nuevas: límite semanal y diario del agente, pausa del agente, umbral de rechazos para pausar | 8.3 |
| `stores` | Añadir `kind` (`affiliate` / `own`) | Tienda propia futura (sección 7) |
| `variants` | Añadir `sku` (nullable) | Tienda propia futura |
| `reserved_slugs` | Añadir `carrito`, `pedido` | Tienda propia futura |
| `redirects` | Añadir `source` (`manual` / `slug_change` / `retirement`) | Redirección automática al cambiar un slug o retirar una página |

Sin cambios: `search_synonyms`, `gift_ideas`, `navigation_items` (se editan desde Ajustes),
catálogo, ofertas, importación.

### 10.2 ARCHITECTURE.md

1. **§4.4 Panel**: confirmar carpetas en `apps/panel/src/app/(app)/`: `today/`, `review/`, `pages/`,
   `products/`, `product-queries/`, `keywords/`, `gift-ideas/`, `imports/`, `changes/` y
   `settings/` (con `redirects/`, `search-synonyms/`, `navigation/`, `team/` dentro). Sustituye a la
   lista provisional (que tenía `collections/` y `users/` sueltos: las colecciones son páginas).
2. **Bloques en `@repo/core`**: tipos de página, bloques permitidos, orden y reglas de composición,
   y la validación del JSON de bloques en `packages/core/src/content/`, porque las usan el panel
   (editar), la web (pintar) y el agente (escribir). Los tipos de página viven en código (versionados),
   no en una tabla.
3. **Pintar bloques en la web**: un componente que recorre los bloques y llama al organismo de cada
   uno. Dónde va (p. ej. una carpeta `blocks/` o dentro de `templates/`) lo decide architecture-agent.
4. **Vista previa**: la sirve la propia web en modo borrador con enlace secreto, para que el panel no
   duplique los componentes de la web.
5. **Paquete nuevo `packages/agent/`**: pasos del flujo 8.1, instrucciones y herramientas del agente.
   Lo usa solo el panel (tareas programadas). Depende de `core` y `db`; la web nunca lo importa. Si la
   respuesta a la pregunta 3 es B, empieza vacío.
6. **§4.1 Dependencias**: añadir `apps/panel → @repo/agent → @repo/core, @repo/db`.

---

## 11. Decisiones UX

| # | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| D-P1 | Publicado e indexable son dos cosas separadas; indexable se calcula con motivo | Las reglas de 03 §7.3 son automáticas; una casilla manual las saltaría y no diría por qué una página no posiciona | Casilla "indexable" editable |
| D-P2 | Pantalla "Hoy" como inicio, con solo lo pendiente | Quien decide entra poco y quiere saber qué le toca | Panel de estadísticas como inicio |
| D-P3 | Una sola cola de revisión para todo | Un único sitio que vaciar; menos olvidos | Una cola por pantalla |
| D-P4 | Aprobar en un toque con diferencias y comprobaciones a la vista, también en móvil | Cumple la aprobación humana con el mínimo esfuerzo ("el equipo no quiere revisar constantemente") | Revisar en el editor completo |
| D-P5 | Revisiones: una publicada y una en curso por página e idioma | La web no cambia hasta aprobar; deshacer = restaurar | Editar la página publicada directamente |
| D-P6 | Tipos de página con bloques obligatorios y opcionales | Reglas SEO y de diseño por construcción; el agente no decide diseño | Constructor libre (pregunta 4) |
| D-P7 | Consultas guardadas reutilizables; colecciones = páginas cuyo listado principal es una consulta | Un solo sistema; cambiar una regla actualiza todas las páginas que la usan | Consultas escritas dentro de cada bloque |
| D-P8 | Solo el listado principal cuenta para umbrales y "También está en"; los carruseles son escaparate | Evita inflar una página con productos ajenos para pasar el umbral | Contar todos los productos visibles |
| D-P9 | Bloqueo de principal duplicada y de slug reservado; el resto, avisos | 03 §6 lo pide; lo demás es criterio | Todo como aviso |
| D-P10 | Aviso de edición simultánea y elección ante conflicto | Varias personas y el agente escriben a la vez | Último que guarda gana |
| D-P11 | El agente tiene rol propio y no aprueba (con la regla actual) | CLAUDE.md: textos en nombre de la marca nunca sin aprobación humana | Agente con permisos de edición completos |
| D-P12 | Límites, pausa y deshacer por lote para el agente | Errores a escala se corrigen de una vez | Solo deshacer cambio a cambio |
| D-P13 | El contenido apunta a productos, no a ofertas; tipo de tienda en la tabla de tiendas | Añadir tienda propia sin rehacer páginas | Enlaces de afiliado dentro de los textos |
| D-P14 | Retirar en lugar de borrar, siempre con redirección o 410 | Conserva autoridad y evita 404 (03 §7.9) | Borrar páginas |

---

## 12. Preguntas para el usuario

**Pregunta 1. ¿Cuánta autonomía tiene el agente para publicar?**
Contexto: pediste que el agente "se encargue solo de buscar palabras clave y hacer posts y landings".
CLAUDE.md dice hoy que recomendaciones, guías nuevas y textos en nombre de la marca **nunca** se
publican sin aprobación humana, y también que la prioridad es "marca y confianza antes que volumen";
a la vez pide "automatización máxima, revisión humana solo para excepciones". Lo que no es texto de
marca (listas de productos, enlaces automáticos, datos con fuente en fichas) ya lo puede hacer solo.
- **A) [recomendada]** El agente lo hace todo hasta dejar la página lista y una persona la aprueba
  con un toque (vista previa, diferencias y comprobaciones a la vista, también desde el móvil). No
  cambia ninguna regla.
- B) Igual que A al principio; cuando el equipo haya aprobado un número de páginas sin cambios, el
  agente puede publicar solo las **actualizaciones** de páginas ya aprobadas (refrescos de temporada,
  nuevas preguntas frecuentes). Las páginas nuevas siguen con aprobación. Hay que cambiar esa regla de
  CLAUDE.md para ese caso.
- C) El agente publica páginas y posts nuevos sin aprobación y el equipo revisa después por muestreo.
  Hay que cambiar la regla de CLAUDE.md y choca con "marca y confianza antes que volumen".

**Pregunta 2. ¿Cuántas páginas nuevas podéis aprobar por semana?**
Contexto: se preguntó en el paso 5 y quedó sin respuesta. Con la opción A o B de la pregunta 1, el
agente no debe producir más de lo que el equipo revisa, o la cola crece sin fin. El plan SEO de
primera tanda tiene unas 60 páginas con texto propio y unas 25 ideas seguras de regalo. Aprobar una
página con la revisión rápida debería llevar pocos minutos (sin medir todavía).
- A) Unas 5 por semana.
- **B) [recomendada]** Unas 10 por semana al principio, como límite ajustable en el panel; se sube si
  la cola se vacía sola.
- C) 20 o más por semana.

**Pregunta 3. ¿Cómo trabaja el agente?**
Contexto: el agente puede funcionar de dos maneras. Una tarea programada en el panel que llama a la
API de Claude (todo automático; se paga por uso, el precio hay que comprobarlo antes) o sesiones de
Claude Code que alguien del equipo lanza cuando quiere (sin montar nada, pero no es automático).
- A) Tarea programada desde el lanzamiento.
- B) Solo sesiones lanzadas a mano.
- **C) [recomendada]** Empezar con sesiones a mano usando las mismas herramientas del panel, y pasar a
  tarea programada cuando el flujo funcione y se sepa el coste.

**Pregunta 4. ¿Cómo de libre es la edición de las landings?**
Contexto: pediste editar títulos, campos SEO y textos, e incrustar carruseles con consultas de
productos en 2-3 diseños. Las reglas SEO (contenido mínimo por tipo de página, un solo H1, productos
visibles en la primera pantalla del móvil) y de diseño (todo son componentes; reglas de qué bloque va
junto a cuál) tienen que cumplirse siempre, también cuando escribe el agente.
- **A) [recomendada]** Tipos de página (hub, subcategoría, colección, regalo, guía…) con bloques
  obligatorios en orden fijo y bloques opcionales que se añaden, quitan y ordenan: textos,
  preguntas frecuentes, bloque destacado, enlaces a otras páginas y productos en **carrusel, rejilla o
  filas** con una consulta guardada.
- B) Constructor libre: cualquier bloque en cualquier orden. Más flexible, pero las reglas SEO y de
  diseño quedan en manos de quien edita.
- C) Plantillas fijas: solo se rellenan campos (títulos, textos, consulta del listado), sin añadir
  bloques.

**Pregunta 5. ¿Dónde viven los "posts"?**
Contexto: la web tiene guías en `/guias/` (talla de balón, tipos de tacos…) y CLAUDE.md dice que las
categorías "funcionan como blog o lo acompañan". Las listas tipo "las 10 mejores botas por menos de
30 €" ya son colecciones con su propia URL. Falta decidir dónde va un artículo que no es guía ni
lista (por ejemplo, "material básico para entrenar a un equipo de fútbol base").
- **A) [recomendada]** Todo artículo es una guía, en `/guias/{tema}/`, con la plantilla de guía. Sin
  sección de blog.
- B) Sección nueva `/blog/` para artículos, aparte de las guías.
- C) Artículos dentro de cada hub (`/botas-de-futbol/{tema}/`), compartiendo los segmentos de URL
  con subcategorías y colecciones.

**Pregunta 6. ¿Qué roles tiene el equipo en el panel?**
Contexto: el panel es multiusuario, cada persona con su cuenta, y todo queda registrado con su nombre.
El agente tiene su propio rol limitado aparte.
- **A) [recomendada]** Dos roles: Administración (todo, incluidos equipo y ajustes) y Edición (crear,
  editar, aprobar y publicar; no toca equipo ni umbrales). Un tercer rol "Redacción" (escribe pero no
  publica) solo si algún día se incorpora alguien que no deba publicar.
- B) Tres roles desde el principio: Administración, Edición y Redacción.
- C) Un solo rol: todo el equipo puede hacerlo todo.

**Pregunta 7. La landing de silbatos: ¿página nueva o la de árbitro?**
Contexto: pusiste de ejemplo "una landing solo de silbatos". La página `/material-de-arbitro/` ya
está en el plan con la búsqueda principal "silbato de árbitro" (unas 500 búsquedas al mes) y su title
de ejemplo es "Silbato de árbitro, tarjetas y material para arbitrar". Dos páginas para la misma
búsqueda compiten entre sí en Google. No tenemos volumen medido de "material de árbitro".
- **A) [recomendada]** La página de árbitro **es** la de silbatos: H1 y principal "silbato de árbitro",
  listado de silbatos y tarjetas, un carrusel de silbatos y una rejilla de tarjetas.
- B) Página propia `/material-de-arbitro/silbatos/` con la principal "silbato de árbitro", y la página
  de árbitro pasa a "material de árbitro" (sin volumen medido) enlazando a silbatos y tarjetas.
- C) Esperar: primero ver cuántos silbatos hay con oferta en los feeds y decidir entonces.

---

## Validación del usuario

Respuestas del usuario (06-12-2026):

| Pregunta | Respuesta literal | Decisión |
| --- | --- | --- |
| 1. Autonomía del agente | "a" | A: el agente deja la página lista y una persona la aprueba con un toque. No cambia ninguna regla de CLAUDE.md. |
| 2. Páginas nuevas por semana | "b pero tiene que ser paginas con busquedas y que no canibalicen" | B: unas 10 por semana, límite ajustable. Regla añadida: el agente solo propone páginas con búsquedas medidas (fuente y volumen a la vista) y que no compitan con otra página por la misma búsqueda; si no se cumple, no se redacta. |
| 3. Cómo trabaja el agente | "b" (y en la 7: "en un futuro será automático") | B: de momento solo sesiones lanzadas a mano, con las mismas herramientas del panel. Pasar a tarea programada queda aplazado (PENDIENTES). |
| 4. Libertad de edición | "a si, que funcionen como plantillas y que se activen o no las secciones fijas y otros que se puedan añadir" | A con un cambio: las secciones fijas de cada plantilla se pueden activar o desactivar, y los bloques opcionales se añaden. Propuesta de aplicación (por confirmar con el usuario): las secciones que exigen las reglas SEO o legales (título/H1, listado principal en hubs y colecciones, aviso de afiliación) no se pueden apagar; el panel las muestra con candado y el motivo. |
| 5. Dónde viven los posts | "a si es mejor para seo" | A: todo artículo es una guía en `/guias/{tema}/`. Matiz: el nombre de la carpeta no hace posicionar mejor ni peor; la ventaja es una sola plantilla con contenido mínimo y enlazado, y no tener una sección de blog con páginas flojas. |
| 6. Roles | "a" | A: Administración y Edición; Redacción solo si hace falta más adelante. |
| 7. Landing de silbatos | "era solo un ejemplo, no hay que hacer nada de silbatos si no estaba planeado ya... era para explicar que se pueden hacer posts, guias, paginas de los x más no se que, hablar de un producto o una marca... y que en un futuro sera automatico" | Sin página de silbatos nueva; `/material-de-arbitro/` sigue como estaba en el plan SEO. Los tipos que pide el usuario ya existen: posts → guías; "las X mejores…" → colecciones; hablar de un producto → ficha con análisis; hablar de una marca → subcategoría de marca (p. ej. `/botas-de-futbol/nike/`). |
