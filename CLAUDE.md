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
  previsto: cortitayalpie.com (sin www; la forma con www redirige, usuario 14-12-2026), provisional y casi
  seguro; aún no comprado. Pendiente comprobar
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
- Node 26 (LTS; `.nvmrc`), también en el proyecto de Vercel.
- Panel: cada persona entra con correo, contraseña y código de un solo uso obligatorio (TOTP de
  Supabase Auth; usuario, 13-12-2026). Límite diario de publicación automática 20 y pausa con 10
  alertas abiertas; lo que aprueba una persona no cuenta (usuario, 13-12-2026), ni lo que carga la hoja de productos
  (usuario, 14-12-2026); la pausa por alertas sí frena la hoja (usuario, 14-12-2026).
- Analítica: GA4 solo tras aceptar las cookies y solo con ID en variable de entorno, sin Tag
  Manager; la elección de cookies se recuerda 6 meses (usuario, 13-12-2026).
- Newsletter y correos del panel: Brevo (servidores en la UE; usuario, 13-12-2026). Clave solo
  como variable de entorno en Vercel.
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
- Frase de Amazon (usuario, 12-12-2026): oculta hasta el alta en Amazon Afiliados. Al darnos de alta,
  poner `amazonAssociatesEnrolled: true` en packages/brand/src/brand.ts y, a la vez, el ajuste
  `amazon.associates_enrolled` de la base de datos (que bloquea publicar ofertas de Amazon), y comprobar
  la frase exacta con el acuerdo vigente. Si hay ofertas reales de Amazon con la frase apagada, la CI falla
  (scripts/check-amazon-disclosure.mjs): es el recordatorio que pidió el usuario.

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
- Una URL = una palabra clave principal (usuario, 08-12-2026, "memoriza siempre esto"): la portada no
  compite con ninguna otra página; la principal va en H1, H2, H3, alts, textos, preguntas frecuentes,
  schema, meta title y description. Regla también en .claude/agents/seo-agent.md.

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

## Design system (v3.0, 06-12-2026; detalle en docs/pipeline/06-design-system.md)

- Sustituye al design system pop del paso 6 (05-12-2026); el historial está en git y en el anexo B
  de 06-design-system.md.
- Referencia visual: el boceto aprobado docs/pipeline/08-ui-pantallas.html. Tokens en inglés en el
  código (tabla de equivalencias en 06-design-system.md, sección 9.2).
- Tipografía: Plus Jakarta Sans. Títulos 600, menú 500, botones 400, texto 300. Escala, tamaños y
  mayúsculas como bouncewear: título comercial, títulos de página y de sección, preguntas del
  asistente, menú, rótulos y migas en MAYÚSCULAS (siempre con CSS); logo, nombres de producto,
  botones y párrafos en caja normal.
- Color: negro #111111 y blanco. Verde como único acento (regla de "Respuesta corta", progreso,
  barra del carrusel automático, rótulos del pie sobre negro). Naranja solo para alerta y corazones de Guardar (ver abajo). Rojo #B42318 solo para errores.
  Texto pequeño (12-13 px: migas, metadatos) en negro, no en gris ("si no da para aa hacerlo negro").
  Avisos (error, falta de precio, talla agotada, fallo del feed, agotado), opción C del usuario
  (08-12-2026; el fondo negro le pareció "muy invasivo"): sin fondo. Avisos cortos ("Hace 3 días",
  "Agotado"): icono y texto naranja oscuro #A63A00 (icono #C84A00). Mensajes largos: línea naranja
  #C84A00 de 3 px a la izquierda, icono naranja y texto negro. Rojo solo para errores. Corazón de Guardar: contorno negro; naranja relleno al pulsarlo.
  Antetítulos SEO a 300. Portada: cabecera transparente en blanco sobre la foto. Fotos en WebP.
- Formas: esquinas rectas, líneas de 1 px, sin sombras. Foco de una sola línea: borde de 4 px en
  controles de contorno; anillo separado 2 px en lo relleno de negro; blanco sobre negro o foto.
- Iconos Phosphor Light (negro, o blanco sobre negro). Favicon: balón (soccer-ball) Light. Logo: solo
  el nombre configurado, en texto. Sin ilustraciones.
- Fotos de banco (Unsplash, Pexels) de acción en el campo, con jugadoras y niñas, sin marcas, con
  velo oscuro bajo el texto. Créditos fuera de la foto, en un anexo de los textos legales (usuario,
  12-12-2026; las licencias no exigen atribución).
- Composición: fondo blanco; bloques destacados a sangre, negros o con foto; dos oscuros seguidos
  van pegados, sin margen blanco entre ellos (usuario, 08-12-2026, PENDIENTES §18.4). Portada: Regalos sobre foto, "Por tipo de producto" sobre blanco, "Ideas por edad" en
  negro. Colecciones en bloques oscuros sin imagen. Listado en filas. Productos en bloques del panel:
  carrusel, rejilla o filas (09b, pregunta 4). Pie negro.
- Drawers por la derecha; filtros y "Cambiar respuestas" por la izquierda. Avisos en modal negro.
  Un botón nunca crece ni empuja a sus vecinos; en escritorio, con el ancho de su texto. Migas como
  único "volver". Un solo carrusel, con pausa solo en el que avanza solo. Sin modo oscuro al lanzar.
- Títulos: en las páginas interiores el H1 de SEO es el único título, en grande ("la gente espera
  leer justo el texto seo", 06-12-2026). Solo la portada lleva antetítulo SEO + título comercial.
- Menos ruido (06-12-2026): "hay demasiada info y ruido visual"; quitar de las páginas lo obvio
  (p. ej. "¿Cuánto quieres gastar?" sobre los tramos de precio).
- Componentización (usuario, 06-12-2026): diseño atómico; todo lo que se repite 2 o más veces es
  componente y ningún estilo va suelto; cambiar un componente o token lo cambia en todas partes.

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

- REGLA (usuario, 12-12-2026): cada error cometido y corregido, y cada corrección del usuario, se
  apunta en la sección "Lecciones aprendidas (errores corregidos)" del agente que corresponda
  (.claude/agents/*.md), para no repetirlo en este ni en otros proyectos. Lo propio de este proyecto
  (rutas, comandos, gustos, trampas del código) va en docs/APRENDIZAJE.md; en los agentes, solo lo
  que sirve en cualquier proyecto (usuario, 12-12-2026). Leer docs/APRENDIZAJE.md antes de empezar.

- REGLA (usuario, 12-12-2026): cada petición tiene un porqué. Si no se entiende el motivo, se
  pregunta antes. Si se conoce, todo lo que se haga al respecto debe servir a ese fin, sin perjudicar
  los fines de otras peticiones. Si un fin choca con otro, se le explica al usuario antes de hacer
  nada.

- REGLA (usuario, 12-12-2026): al dar comandos para ver la web en local, incluir siempre la ruta de la
  carpeta y la alternativa por si el puerto 3000 está ocupado (comandos en docs/APRENDIZAJE.md).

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
  Mientras no haya feeds, iconos por categoría (sin ilustraciones; usuario, 14-12-2026).
- Nunca inventar datos técnicos ni precios.
- Excepción aceptada: la frase obligatoria de Amazon puede ir en singular ("Como afiliado de
  Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos aplicables").

## Próximo hito de desarrollo

Web real en vista previa con una primera selección de productos reales y guías, lista para pedir
el alta en las redes de afiliación.
