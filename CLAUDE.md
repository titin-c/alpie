# Cortita y al pie — contexto del proyecto

Fuente: documento de traspaso del proyecto (29-11-2026). Antes de cambiar una decisión de este
archivo, confirmarlo con el equipo.

## Qué es

Cortita y al pie (nombre de trabajo anterior: ALPIE) es una web de comparación y recomendación de productos de fútbol
financiada con enlaces de afiliación, escalable a tienda. El valor diferencial es el criterio
editorial: recomendar el producto adecuado a cada jugador, familia o entrenador, no listar
productos.

- Público: fútbol base masculino y femenino y sus familias, jugadores amateur y semiprofesionales.
- Alcance (decisión del 05-12-2026): todo el fútbol, sin cerrarse a botas; el proyecto puede
  evolucionar (lo de botas era solo un ejemplo), así que el modelo y la navegación deben admitir
  nuevos tipos de producto y categorías sin reestructurar. Botas, ropa (tops de
  mujer, medias, camisetas), balones, material de entrenamiento (conos, pizarras de entrenador),
  arbitraje (silbatos), regalos… Priorizar nichos y productos que más se venden.
- Landings y categorías por nicho e intención de búsqueda: p. ej. "regalos de fútbol para niños
  de 12 años", "las 10 mejores botas por menos de 30 €".
- Objetivos: tráfico orgánico, marca y ventas de afiliación. Se busca vender cantidad.
- Navegación por varias vías a la vez: un mismo producto aparece en varias categorías y
  colecciones (p. ej. mujer > botas, "las botas más compradas", "botas por menos de 30 €",
  "regalos para 12 años"). Modelo de productos con categorías múltiples, no solo botas.
- Primeras páginas: botas por presupuesto, botas de niño y niña, regalos de fútbol por edad,
  guantes de portero de niño, espinilleras, zapatillas de fútbol sala, guías de talla, balones
  (con guía de tallas y balón del Mundial 2026), camisetas (incluidas las de mujer) y botas por
  jugador. Criterio del equipo: "todo lo bueno para SEO es bueno para nosotros".
- Datos de palabras clave en docs/data/ (Keyword Planner, rangos de volumen).
- Se recomiendan también marcas blancas de Amazon si se venden bien.
- Camisetas de club y selección: se enlazan sin restringir a tiendas oficiales; la autenticidad
  es responsabilidad de la tienda y se indicará en los textos legales.
- Norma de trabajo: no inventar ni presuponer datos; si falta información, preguntar al equipo
  y proponer opciones antes de decidir.
- Prioridad: marca y confianza antes que volumen.
- Automatización máxima desde el inicio; revisión humana solo para excepciones.
- Marca (decisión del 05-12-2026): "Cortita y al pie" (sustituye a ALPIE), no del todo
  definitiva: el nombre, el dominio y el logo deben poder cambiarse desde una única
  configuración, sin tocar el código ni los textos uno a uno. Dominio principal
  previsto: cortitayalpie.com, provisional y casi seguro; aún no comprado. Pendiente comprobar
  marcas registradas "Cortita y al pie" en OEPM y EUIPO (clases 25, 28 y 35): el autocompletar
  de Google muestra otros usos (radio, libro, podcast, fútbol 5, una tienda de camisetas).
- Idiomas (decisión del 05-12-2026, tras el research): lanzar solo en castellano, pero con la
  web preparada desde el principio para añadir catalán/valenciano, gallego y euskera sin
  reestructurar (rutas por idioma, textos fuera del código, hreflang listo).
- Contenido SEO: las categorías funcionan como blog o lo acompañan, para posicionar por términos
  y nichos (comparativas, "las 10 mejores…", por superficie, por perfil, etc.).

## Stack

- Next.js desplegado en Vercel; base de datos Supabase (Postgres).
- Jobs programados (cron de Vercel o Supabase) para tareas periódicas.
- Código propio: nada de WordPress ni plugins de afiliación.
- Claves y credenciales solo en variables de entorno del servidor, nunca en el repositorio.
- Preferir feeds y APIs al scraping.

## Funcionalidades

(Detalle aprobado en docs/pipeline/02-ux.md; prevalece sobre esta lista.)
Orden de prevalencia: CLAUDE.md > tabla de errata de docs/pipeline/05-qa-early.md (sección 3) >
validación final de cada informe > cuerpo de los informes 01-04.

- Portada con tres accesos: "Para mi hijo o hija", "Para regalar", "Para mí", y bloque estacional.
- Buscador con sinónimos reales y colecciones de nicho. Las páginas "más vendidos" no se
  publican hasta tener una fuente válida.
- Asistente "Encuentra tu bota": 4 preguntas; la talla va después del resultado.
- Catálogo con filtros y ficha de cada producto con tabla de ofertas por tienda.
- Comparador de hasta 3 productos del mismo tipo.
- Regalos: bloque "Si no sabes cuál elegir" y botón "Ruleta de regalos" (idea al azar entre las
  ideas seguras aprobadas por el equipo; solo aparece con más de 6 ideas para esa edad y tramo,
  no repite la anterior, giro de 1 s como máximo y sin animación si se pide reducir movimiento). Botón "Compartir" en fichas, colecciones, regalos y
  resultado del asistente.
- Guías (primeras botas, talla, superficies, cuidado).
- Páginas legales y banner de cookies.
- Panel interno para revisar y publicar borradores, multiusuario (varias personas del equipo
  con su propio acceso): cola de revisión, aprobación de textos y paso de fichas a indexables.
- SEO técnico: metadatos, sitemap, datos estructurados.

## Modelo de datos

| Tabla | Quién la rellena | Contenido |
| --- | --- | --- |
| productos (todo el material, ampliable) | Equipo con ayuda de agentes; borrador desde feeds | tipo (jerárquico, ampliable sin cambiar el código), marca, modelo, atributos definidos por tipo, categoría principal y colecciones |
| variantes | Importador | talla, color, EAN/GTIN, ASIN, referencias |
| ofertas (por variante y tienda) | Importador automático | tienda, precio, enlace de afiliado, disponibilidad, fecha y hora de actualización |

### Importador de feeds

1. Consultar la lista de feeds y descargar solo los que han cambiado.
2. Normalizar campos (nombre, marca, talla, precio, imagen, enlace).
3. Cruzar en cascada (EAN/GTIN → ASIN → referencia del fabricante → referencia de la tienda):
   si el producto existe, crear o actualizar su oferta; si no, crear ficha en borrador. El cruce
   es automático; solo los casos dudosos van a revisión.
4. Marcar como no disponibles las ofertas que desaparecen del feed.
5. Aplicar las reglas de publicación y generar el resumen diario.

### Reglas de publicación

| Caso | Qué pasa |
| --- | --- |
| EAN, marca, modelo, imagen y precio del feed, campos técnicos con alta confianza | Se publica sola |
| Faltan datos no críticos | Se publica como "ficha básica" y un agente la completa |
| Precio anómalo, datos contradictorios, producto fuera del alcance, texto valorativo | Cola de revisión |
| Recomendaciones, guías nuevas, textos en nombre de la marca | Nunca sin aprobación humana |

Salvaguardas: registro de cada cambio con deshacer; límite diario de fichas publicadas al
principio; pausa automática si hay muchas alertas; el sistema nunca inventa datos (sin fuente,
el campo queda vacío).

## Afiliación

- Primero redes de afiliación (Awin, Tradedoubler, Webgains…) con feeds CSV/XML, importación
  al menos diaria. El precio mostrado debe coincidir con el de la tienda.
- Amazon Afiliados España después: fase manual con SiteStripe; la Creators API exige 10 ventas
  cualificadas en 30 días. Antes de la API: sin cifra ("Ver precio en Amazon") y fuera de todo
  filtro o lista por precio. Con la API: precio con fecha y hora de consulta. Imágenes servidas
  desde Amazon y frase de afiliado visible.
- Precio válido: una sola regla para toda la web. Más de 24 h sin comprobar: se muestra con
  "puede haber cambiado"; más de 7 días: sigue visible en su fila pero no cuenta para listas,
  filtros, asistente, "desde" ni datos estructurados.
- Los programas exigen web publicada con contenido antes de aprobar el alta.

## SEO (decisiones del paso 3, 05-12-2026)

- Estrategia completa en docs/pipeline/03-seo-strategy.md.
- Fichas automáticas del importador: publicadas pero noindex hasta tener texto propio aprobado.
- Colecciones: se publican con 3+ productos; se indexan con 5+ (hubs con 6+ o texto propio).
- Regalos por presupuesto como filtros + una página "Regalos de fútbol baratos".
- Navidad dentro del hub de regalos (título estacional); comunión y Día del Padre con página propia.
- Firma de contenidos: "Equipo Cortita y al pie", sin revelar cuántos somos.
- robots.txt: permitir rastreadores de búsqueda y respuesta de IA (OAI-SearchBot, ChatGPT-User,
  PerplexityBot, Claude-SearchBot, Claude-User…); bloquear los de entrenamiento (GPTBot,
  ClaudeBot, Google-Extended, CCBot…).
- Sin camisetas "réplicas"; guía de camisetas baratas y fiables.

## Rediseño "sport" (usuario, 06-12-2026) — PREVALECE sobre la sección siguiente

El usuario ve el diseño actual "muy pop" para el público, que espera algo más sport. Se mantienen
la estructura de las páginas, los flujos, los componentes (qué hay y cómo funcionan) y la
accesibilidad (WCAG 2.2 AA, foco visible). Cambia la estética:
- Referencia principal: bouncewear.es (lo más parecido posible). Para algunas piezas, Nike,
  Decathlon y Puma: imágenes de fondo muy dinámicas en secciones de categorías o de texto, y
  productos muy limpios sobre blanco.
- Tipografía: una sans serif gratuita lo más parecida a Gilroy (Google Fonts); el usuario elige
  entre 3 candidatas. Sustituye a Fredoka + Atkinson.
- Color: negro y blanco con el verde como único acento; nada de fondos de color salvo casos muy
  excepcionales (adiós a los bloques verdes y naranjas).
- Fotos: de bancos gratuitos con licencia comercial (Unsplash, Pexels), sin marcas visibles; pueden
  ser algo artísticas, pero las más deportivas posibles.
- Logo: solo el nombre, "Cortita y al pie" (sin el balón con patitas). Sin ilustraciones.
- Formas (botones, campos, etiquetas, iconos, tarjetas): las propone design-system-agent lo más
  parecidas a bouncewear, y el usuario elige viendo la versión actual y la nueva lado a lado.
- Validado el 06-12-2026 (detalle en 06-design-system.md, "Validación del usuario (v2.0)"):
  tipografía Outfit (sustituida después por Plus Jakarta Sans, ver abajo); formas nuevas (esquinas rectas), revisadas caso a caso; iconos más finos y
  modernos (juego por elegir); naranja de vuelta solo como color de alerta (aviso de precio, con
  #A63A00 en texto); bloques destacados con foto oscurecida o negros; cabecera blanca; negro
  #111111; fotos de banco también donde había ilustraciones; listado en filas; "Disponible" en
  negro. Iconos: Phosphor Light (06-12-2026). Favicon: el icono del balón (soccer-ball), grosor Light.
  Fotos: de acción en el campo, con jugadoras y niñas; nada de estadios vacíos ni posados.
  Tipografía con la escala y los grosores de bouncewear (titulares 700, no 800; "tanta negrita
  queda basto"). Corazones de Guardar en naranja. Portada: Regalos sobre foto, "Por tipo de
  producto" sobre blanco, "Ideas por edad" en negro.
  v4.2: "como bouncewear todo, grosores, tamaños y mayúsculas": títulos de página y preguntas del
  asistente en MAYÚSCULAS 700; botones 400; menú 14 px 700. Colecciones en bloques oscuros sin imagen.
  Tipografía definitiva (usuario, 06-12-2026, tras probarla en el boceto; sustituye a Outfit y a los
  grosores anteriores): Plus Jakarta Sans; títulos seminegrita 600; menú 500; texto fino 300.
- Las reglas de la sección siguiente sobre colores de fondo, Fredoka/Atkinson, ilustraciones, logo
  dibujado, píldoras, tritono y bloques verde/naranja quedan en revisión hasta que el usuario
  valide el design system v2.

## Design system (paso 6, aprobado el 05-12-2026)

- Detalle en docs/pipeline/06-design-system.md. Blanco y negro; verde #22B35B y naranja #FF6A13
  solo en ilustración y rellenos (texto: #0A6A30 y #A63A00); rojo #B42318 solo para errores.
- Tipografías: Fredoka (títulos) + Atkinson Hyperlegible Next (texto).
- Títulos: H1 de SEO arriba como antetítulo y título comercial debajo, en grande, sin etiqueta de
  encabezado. Ambos los aprueba el usuario.
- Ilustraciones: bocetos pulidos con agentes y revisión humana de originalidad.
- Logo provisional por probar: el dibujo de la portada "Fútbol sin rodeos.": en grande con el fondo naranja, en pequeño solo el balón con sus patitas (descartado con el rediseño sport; el archivo se borró el 06-12-2026 y queda en el historial de git).
- Sin modo oscuro en el lanzamiento.
- Botones redondeados (con borde o fondo negro); etiquetas redondeadas sin borde, solo relleno.
- Iconos: Phosphor (MIT), en tritono por piezas: la pieza mayor (o la única) en blanco, solo las
  pequeñas en naranja o verde, siempre separadas por línea negra; sin diagonales; mejor poco color.
  En botones y tamaños pequeños, solo línea negra.
- Logo pequeño: dibujo propio simplificado con el mismo grosor de trazo que el texto bold; nunca
  la versión grande reducida.
- Botones con icono a la derecha según el contexto (flecha, carrito,
  rueda dentada…), visible al pasar el ratón o enfocar y siempre en móvil.
- Campos (buscador, formularios) en píldora como los botones; al enfocarlos el fondo se tiñe de
  muy claro: verde #F3FBF6 (buscar y filtrar) o naranja #FFF7F2 (formularios).
- Foco: una sola línea, sin doble raya: el borde se engrosa a 4 px. Negro en todo (el verde y el
  naranja se confundían con éxito y aviso). Excepciones: botón negro, foco naranja #C84A00;
  campo con error, foco rojo #B42318 y fondo rojo muy claro #FBF3F2.
- Icono de botón: el texto se desliza y el icono entra por la derecha (con movimiento), dentro de
  un hueco siempre reservado: el botón nunca cambia de tamaño ni empuja nada.
- Regla de los botones (usuario, 05-12-2026): un botón nunca crece ni empuja lo que tiene al lado
  (hueco del icono reservado). Es solo para botones: NO es una regla general de "nada se mueve".
- Animaciones y carruseles: bienvenidos, sobre todo en móvil (con pausa si se mueven solos más de
  5 s y respetando "reducir movimiento").
- Acciones en drawer que entra de derecha a izquierda (también en móvil); excepción: los filtros,
  en un drawer que entra de izquierda a derecha (usuario, 06-12-2026, "estoy acostumbrado a ver
  los filtros a la izquierda"). Avisos en modal con fondo oscuro.
- Paso 8 validado (06-12-2026, respuestas en docs/pipeline/08-ui.md): cabecera verde oscuro con
  el logo "sobre verde"; respuestas del asistente y lo aplicado como etiquetas en una línea, con el
  icono de ajustes pegado a ellas (no al extremo derecho en escritorio); el panel "Cambiar
  respuestas" entra por la izquierda, como los filtros; Compartir con "Copiar enlace", WhatsApp y
  correo, cada uno con su icono y su nombre a la vista; botón de pausa solo en el carrusel que
  avanza solo.
- Pantallas (feedback del 06-12-2026): menos sosas (probar cabecera verde; fondo negro para algo
  especial como los modales); alternar fondos de bloque (blanco lo principal, algunos en verde y
  otros en naranja); botones siempre en una línea (más pequeños o texto más corto); grupos sí/no
  pegados; los productos deben verse en la primera pantalla del móvil; menos información a
  primera vista (el resto tras una interacción); migas, etiquetas y metadatos más pequeños.
  Textos secundarios (migas, etiquetas, metadatos): 12-13 px, peso ligero, gris #595959; siguen
  cumpliendo AA (decisión A del usuario, 06-12-2026: todo el texto cumple AA).
- Fondos de bloque (06-12-2026): nada de tintes claritos verdes o naranjas, sobre todo en
  secciones grandes y de productos. Bloques destacados en color con letra blanca: verde #198443 y
  naranja #C84A00 (blanco 4,75:1 y 4,73:1, cumplen AA); los vivos solo en ilustración y detalles.
- Botones en varios tamaños; los controles de carrusel (flechas, pausa) pequeños.
- Todos los carruseles usan el mismo componente y la misma animación de entrada.
- Composición (06-12-2026): un único criterio de márgenes para todos los bloques; nunca un bloque
  naranja junto a uno verde (siempre uno blanco entre medias; ante la duda, blanco); footer negro;
  sin iconos ni logo dentro de círculos blancos; líneas del mismo grosor que el trazo de las
  flechas de los iconos; sin líneas bajo los títulos ni en el menú principal; en carruseles, línea
  vertical a la izquierda de cada item.
- Logo: un solo SVG con variantes por fondo (colores con variables CSS; sin invertir ni poner
  círculo): sobre verde, contorno negro con rellenos blanco y naranja; sobre blanco o naranja,
  contorno negro con adornos verdes; sobre negro, sin contorno, cara y piernas blancas, ojos y
  boca negros, zapatos verdes.
- En escritorio, botones con el ancho de su texto (nada de botones a todo el ancho).
- Palabras sustituibles por icono ("Cerrar" → X) se sustituyen, con nombre accesible y tooltip.
  Etiquetas que no aportan, fuera o como icono + tooltip; textos informativos largos, acortados o
  icono + tooltip (que también se abra con el dedo y con el teclado).
- Un solo elemento de navegación hacia atrás: las migas de pan (pequeñas, una línea; en móvil,
  si no caben, solo "‹ nivel anterior"). Sin enlace "Volver a…" aparte.

- Componentización (usuario, 06-12-2026): diseño atómico (átomos, moléculas, organismos,
  plantillas). Todo lo que se repita 2 o más veces en la web es un componente; ningún estilo
  suelto. Cambiar un componente o un token del design system lo cambia en todas partes. Se avanza
  y se ajusta después sobre los componentes.

## Calidad y legal

- Accesibilidad: WCAG 2.2 nivel AA.
- Menores: ningún texto invita a menores a comprar ni a pedir que les compren; el botón se
  llama solo "Compartir".
- Métrica principal de los 3 primeros meses: clics desde Google que acaban en una tienda.

## Herramientas de palabras clave (gratuitas)

Sugerencias de Google (autocompletar), Google Trends, Google Keyword Planner (CSV exportado por el
equipo) y Google Search Console cuando la web esté publicada.

## Cómo trabajar con el equipo

- REGLA: todo lo que se aplace ("para luego", "fase 2/3", "en seguimiento", "pendiente") se
  apunta en docs/PENDIENTES.md en el momento en que se decide, con su origen. Ningún agente
  aplaza nada sin añadirlo ahí.

- Cada pregunta al equipo debe entenderse sola: incluir el resumen o el dato necesario junto a
  la pregunta. Nunca "mira arriba" ni "ver sección X" como única explicación.

## Reglas para todo texto público

- No revelar cuántas personas forman el equipo ni quién hace qué; hablar del equipo en conjunto.
- Se puede decir que el equipo es apasionado del fútbol, ha jugado en categorías inferiores y
  sigue vinculado al fútbol. Frase aprobada: "Entre nosotros también hay padres de jugadores de
  fútbol base".
- Tono: consejo breve, claro y directo. El bloque de resumen se llama "Respuesta corta".
- Imágenes (decisión del 05-12-2026): las de los feeds de afiliación (cedidas por el anunciante)
  y las servidas por Amazon (SiteStripe/API). No descargar ni copiar fotos de tiendas ni marcas.
  Mientras no haya feeds, ilustración genérica o iconos por categoría.
- Nunca inventar datos técnicos ni precios.
- Excepción aceptada: la frase obligatoria de Amazon puede ir en singular ("Como afiliado de
  Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos aplicables").

## Próximo hito de desarrollo

Web real en vista previa con una primera selección de productos reales y guías, lista para pedir
el alta en las redes de afiliación.
