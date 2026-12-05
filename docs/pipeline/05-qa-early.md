# Cortita y al pie: QA temprano (paso 5 del pipeline)

Fecha: **05-12-2026**. Autor: qa-agent, modo **[early] / [definition]**. Estado: **propuesta
pendiente de validación del usuario**.
Marca de trabajo: "Cortita y al pie" (no definitiva). En este documento, **{marca}** significa "el
nombre que esté configurado", no un texto fijo.
Entradas leídas completas: `CLAUDE.md`, `docs/PENDIENTES.md`, `docs/pipeline/01-research.md`,
`02-ux.md`, `03-seo-strategy.md`, `04-usability.md` (cada uno con su validación final, que prevalece
sobre el cuerpo), `docs/data/README.md`, skills `wcag-aaa-reference` y `heuristics-nielsen`, y el
orden de pasos de `.claude/agents/orchestrator.md`.
Respuesta del usuario al PRE: "El proyecto puede evolucionar; lo de botas era solo un ejemplo. El
nombre no es del todo definitivo."
Consumido por: design-system-agent (paso 6), accessibility-agent [system] (paso 7), ui-agent,
architecture-agent, dev-agent, qa-agent [final].

Este informe no cambia `CLAUDE.md` ni los informes aprobados: **propone** cambios. Lo que se aplaza
se ha añadido a `docs/PENDIENTES.md` (sección 9) con su origen.

---

## MODO: [early] / [definition]

### 1. Estado general

**⚠️ APROBADO CON CONDICIONES.**
Motivo: research, UX, SEO y usabilidad son coherentes en lo esencial (producto, personas,
arquitectura multivía, reglas de precio y de indexación) y bastan para empezar el design system,
pero los cuerpos de los documentos aprobados contradicen sus propias validaciones en una veintena
de puntos, la marca está escrita a fuego en decisiones de SEO y de URL, y el modelo de producto
todavía arrastra supuestos de "botas". Hay que cerrar 6 condiciones (sección 9) antes del paso 6.

Recuento: 🔴 1 · 🟠 14 · 🟡 14.

---

### 2. Problemas detectados

Formato: identificador · origen (agente) · documento y sección · descripción · impacto · solución
requerida. "Antes del 6" = condición para empezar el design system.

#### 🔴 Bloqueantes

**QA-01. No hay una fuente única de decisiones vigentes: los cuerpos de los informes aprobados dicen
lo contrario que sus validaciones** · Antes del 6
- Origen: ux-agent, seo-agent, usability-agent (las validaciones se añadieron al final sin corregir
  el cuerpo); orchestrator (no exige errata al aprobar).
- Dónde: 02-ux 3.1, 3.2, 3.4, 6.4, 6.5, D7, D9, Persona 2, 9.4; 03-seo cabecera, 3.x, 5.1, 7.4, 7.6,
  7.8, 9, 10 (R12), Q1; 04-usability cabecera; 01-research cabecera; CLAUDE.md (importador,
  afiliación); PENDIENTES 1 y 8. Detalle completo en la sección 3.
- Descripción: ejemplos de lo que un agente posterior leería y aplicaría mal: etiquetas "Sin talla /
  Talla por edad orientativa / Necesita talla" (sustituidas en el paso 4), "una oferta antigua sigue
  contando para precio desde" (sustituido por la regla de 7 días), "Atrás vuelve al filtro anterior"
  (sustituido: Atrás sale de la página), cinco páginas de regalos por presupuesto y
  `/regalos/navidad/` (sustituidas en el paso 3), robots.txt "sin bloqueos para rastreadores de IA"
  (sustituido: se bloquean los de entrenamiento), " | ALPIE" en todos los títulos y datos
  estructurados, `/mi-alpie/`, firma "Equipo ALPIE".
- Impacto: design-system, UI, arquitectura y desarrollo leen el cuerpo de los documentos. Sin
  errata, se diseñan componentes y textos con reglas ya descartadas (precio, tallas, historial),
  justo lo que la validación del paso 4 quería evitar.
- Solución requerida: (1) aprobar la **tabla de errata de la sección 3** como anexo normativo: donde
  un cuerpo contradiga la tabla, manda la tabla; (2) añadir a `CLAUDE.md` una línea en "Cómo
  trabajar con el equipo": "Decisiones vigentes por paso: `docs/pipeline/05-qa-early.md` sección 3;
  en caso de conflicto prevalece sobre el cuerpo de los informes"; (3) regla nueva para el
  orchestrator: cada validación que cambie el cuerpo de un informe añade su línea a esa tabla en el
  mismo momento. Pregunta Q2.

#### 🟠 Altos

**QA-02. La marca está fijada como texto en decisiones de SEO, URL y textos públicos** · Antes del 6
- Origen: seo-agent (03), ux-agent (02), usability-agent (04); `CLAUDE.md` exige configuración única
  pero ningún documento la especifica ni tiene dueño.
- Dónde y qué afecta a decisiones (no solo a texto histórico): ver la sección 5.1 (inventario).
  Las más delicadas: plantillas de title con " | ALPIE" y límite de 60 caracteres (03 §7.4);
  `og:site_name`, `WebSite.name`, `alternateName`, `slogan`, `Organization`, autor "Equipo ALPIE"
  (03 §7.4, §7.6); URL `/mi-alpie/` y `Disallow: /mi-alpie/` (02 §3.2, 03 §3.11, §7.8); rótulo
  público "Los más elegidos en ALPIE" (02 §9.4); textos "Mira esto en Cortita y al pie…" y
  "Cortita y al pie compara precios…" (04 U10, U11); tono "en línea con «Cortita y al pie»" y bloque
  "respuesta cortita y al pie" (CLAUDE.md, 01 §11, 03 §5.1).
- Impacto: un cambio de nombre obligaría a tocar plantillas, URLs (con redirecciones), datos
  estructurados, textos aprobados y almacenamiento local de los usuarios; en una web ya indexada y
  dada de alta en redes de afiliación eso cuesta posiciones y re-aprobaciones.
- Solución requerida: aprobar el requisito **R-MARCA** (sección 5.2) y las neutralizaciones de la
  sección 5.1 (`/mi-cuenta/`, `/mi-lista/`, "Equipo {marca}", "Respuesta corta", etc.). Fijar una
  **fecha límite** para el nombre definitivo: antes de comprar el dominio y antes de pedir el alta
  en redes y en Amazon (pregunta Q3).

**QA-03. El límite de 60 caracteres del title se calculó con " | ALPIE" (8 caracteres); con
" | Cortita y al pie" (19) muchos títulos aprobados no caben** · Antes del 6 (regla), ejecución en dev
- Origen: seo-agent, 03 §7.4 y tablas de §3.
- Ejemplos medidos: "Botas de fútbol sin cordones para niños y adultos | Cortita y al pie" = 68
  caracteres (con ALPIE eran 57); "Balón de fútbol talla 5: para quién es y cuál elegir | Cortita y
  al pie" = 71; "Regalos de fútbol para Navidad y Reyes 2026 | Cortita y al pie" = 62.
- Impacto: títulos cortados en la SERP o, si se aplica la regla "quitar el complemento", títulos
  peores que los aprobados. Y vuelve a cambiar si cambia el nombre.
- Solución: el sufijo se lee de la configuración de marca; la plantilla calcula el espacio con la
  longitud real del sufijo; orden de recorte: complemento → sufijo de marca (Google muestra el nombre
  del sitio aparte) → nunca la palabra clave. El panel avisa con la longitud real. Los títulos de
  ejemplo de 03 §3 se tratan como orientativos.

**QA-04. El modelo de datos todavía está pensado para botas y no sirve para "todo el material,
ampliable"** · Principios antes del 6; esquema en el paso 9
- Origen: CLAUDE.md (importador y reglas de publicación), seo-agent (03 §3.11, §7.1, §7.6),
  ux-agent (02 §3.1).
- Dónde sigue atado a "botas":
  1. CLAUDE.md, importador paso 3: "si **la bota** existe"; reglas de publicación: "**no es una
     bota**" → cola de revisión. Con el alcance nuevo, una espinillera o una pizarra irían a revisión
     por no ser botas.
  2. CLAUDE.md, tabla productos: **EAN/GTIN en el producto**. En calzado, ropa, guantes y
     espinilleras el EAN es **por talla y color** (cada variante tiene el suyo). Cruzar ofertas
     "por EAN" contra el producto crearía una ficha por talla, o no encontraría coincidencias. UX
     (02 §3.1) ya dice "producto = modelo con variantes de talla y color" y SEO C16 "una ficha por
     versión"; el modelo de CLAUDE.md no tiene la tabla de variantes.
  3. Productos **sin EAN**: personalizados (espinilleras con nombre), marcas blancas de Amazon (solo
     ASIN), material genérico (conos, petos). La regla "si no hay EAN, ficha en borrador" duplica
     fichas en cada importación.
  4. Slug de ficha `{marca}-{modelo}-{version}-{suela}-{publico}` (03 §3.11, §7.1): "suela" solo
     existe en calzado.
  5. "Tipo" demasiado grueso en 02 §3.1: "material de entrenamiento" agrupa pizarras, conos, petos y
     escaleras; "árbitro" agrupa silbatos, tarjetas y camisetas; "ropa" contiene camisetas, pero
     SEO hace de camisetas un hub propio. Como el comparador compara "productos del mismo tipo" (D12)
     y los filtros dependen del tipo, la granularidad del tipo es una decisión de producto.
  6. Campo "valoración" en la tabla productos sin definir: SEO prohíbe copiar valoraciones de Amazon
     o tiendas (03 §7.6, R7). ¿Es la puntuación editorial propia? Si no se define, alguien la
     rellenará con datos de terceros.
  7. "Categoría principal + colecciones múltiples" está bien definido en UX (D3) y SEO (§7.1, §7.3);
     falta la **regla para elegir la categoría principal** (ver QA-17).
- Impacto: rehacer el esquema y el importador después de tener datos; duplicados; fichas mal
  clasificadas; incumplir "nuevos tipos sin reestructurar".
- Solución: aprobar los principios **R-MODELO** (sección 6.2) y la redacción propuesta para
  CLAUDE.md (sección 6.3). El esquema detallado lo hace architecture-agent en el paso 9 (apuntado en
  PENDIENTES).

**QA-05. Componentes y navegación definidos como listas fijas de botas o de tipos actuales** · Antes
del 6 (para el design system)
- Origen: ux-agent (02 §3.4 menú, F5 asistente, E13 iconos), seo-agent (§7.7 menú).
- Descripción: el menú es una lista fija; el asistente "Encuentra tu bota" tiene sus preguntas
  escritas como flujo; los filtros transversales son una lista cerrada; el icono de sustitución de
  imagen es "por categoría". Nada de eso está mal para el lanzamiento, pero si se diseña y programa
  como lista fija, cada tipo nuevo exige tocar código y diseño.
- Solución: el design system diseña componentes **dirigidos por datos**: lista de atributos de ficha,
  grupo de filtros, fila del comparador, etiqueta de talla y chip de atributo se alimentan de la
  definición del tipo (nombre, valores, unidad, si filtra, si compara, si exige fuente). Menú, accesos
  de portada, preguntas del asistente e icono por tipo, configurables desde datos. Ver 6.4.

**QA-06. Lanzamiento sin fuente de productos ni de precios** · No bloquea el 6; decidir antes del 9
- Origen: research (§9, P4), SEO (P1 de §3 y calendario §5.3), usability (P1 aprobado), CLAUDE.md
  (hito y afiliación).
- Descripción: el hito es "web en vista previa con productos reales, lista para pedir el alta". Pero
  (a) las redes y Amazon exigen web publicada antes del alta, así que al principio no hay feeds ni
  precios de Amazon; (b) la usabilidad aprobada (P1) impide publicar listas de precio sin 3 productos
  con precio de feed; (c) las imágenes solo pueden venir de feeds o de Amazon. Ningún documento dice
  de dónde salen los productos y precios de la vista previa (¿fichas manuales con enlace no
  afiliado? ¿precio apuntado a mano con fecha? ¿solo guías y hubs?). Varias páginas P1 de SEO (listas
  "por menos de X €", "más vendidas", fichas) no pueden existir en la vista previa.
- Impacto: el plan P1 y el calendario "al lanzar" no son ejecutables tal cual; riesgo de publicar
  páginas vacías o con precios sin fuente.
- Solución: decidir la fuente de la vista previa (pregunta Q6) y separar "vista previa para el alta"
  de "P1 con feeds" en el plan de SEO.

**QA-07. "Más vendidas" en P1 sin fuente válida al lanzar** · Decidir antes del 8
- Origen: seo-agent (03 §3.2 `/botas-de-futbol/mas-vendidas/` P1, §3.11 `/mas-vendidos/`), ux-agent
  (9.4).
- Descripción: la fuente A (Amazon) llega después del alta en Amazon, que exige web publicada; la
  selección manual a partir del ranking público de Amazon está marcada en el UX como "revisar si las
  condiciones lo permiten" y esa revisión no estaba en PENDIENTES; la fuente B (clics propios) mide
  clics, no ventas. Una URL y un H1 "más vendidas" que muestren "Nuestra selección" serían
  engañosos.
- Impacto: confianza y riesgo de práctica comercial engañosa; posible incumplimiento con Amazon.
- Solución: (1) `/…/mas-vendidas/` y `/mas-vendidos/` no se publican hasta tener fuente A o C; (2)
  mientras tanto, "Nuestra selección" vive dentro del hub, sin URL propia; (3) la fuente B se rotula
  "Los más elegidos" (nunca "más vendidos") y sin nombre de marca; (4) revisar en el acuerdo de Amazon
  el uso de sus rankings y de imágenes SiteStripe en componentes propios (añadido a PENDIENTES).
  Pregunta Q7.

**QA-08. Los datos estructurados de precio no siguen la regla aprobada de "precio válido" (7 días)**
· Antes del 9
- Origen: seo-agent (03 §7.6) frente a usability-agent (04 P3 aprobado).
- Descripción: SEO calcula `lowPrice`, `highPrice` y `offerCount` con todas las ofertas con precio;
  la validación P3 dice que una oferta sin comprobar en 7 días deja de contar para el "desde". Si el
  JSON-LD usa la oferta antigua, el precio marcado no coincide con el "desde" visible.
- Solución: una sola función "precio válido" (04 §6.1) alimenta "desde", colecciones, asistente,
  orden de la tabla **y** `offers` del JSON-LD; las ofertas de más de 7 días y las de Amazon sin cifra
  no entran en `offers`; `availability` sale del dato real del feed.

**QA-09. "Ruleta de regalos" aprobada sin especificación** · Antes del 6 (es un componente)
- Origen: usuario (validación 04 P7); no pasó por ux-agent.
- Descripción: falta definir: dónde aparece; qué pasa si el conjunto de ideas seguras para la edad
  y el tramo elegidos está vacío o tiene 1 idea; si repite la idea anterior; qué muestra (tarjeta con
  motivo, etiqueta de talla, precio válido o "consúltalo en Amazon"); "otra vez"; si se puede
  compartir o guardar; animación (WCAG 2.3.3 y `prefers-reduced-motion`); anuncio del resultado a
  lectores de pantalla; uso con teclado; medición. Las ~25 ideas seguras aún no existen.
- Solución propuesta (a validar, pregunta Q4): botón "Ruleta de regalos" solo en landings de regalo,
  junto al bloque "Si no sabes cuál elegir", visible solo si hay **2 o más** ideas seguras para la
  edad y el tramo activos; al pulsar, muestra una idea distinta de la anterior en una tarjeta normal
  (motivo, etiqueta de talla, precio válido o "Precio: consúltalo en Amazon") con "Otra idea",
  "Guardar" y "Compartir"; giro de 1 segundo como máximo, sustituido por un cambio sin movimiento si
  el sistema pide reducir movimiento; el resultado se anuncia en una región `aria-live="polite"`; el
  foco va al título de la idea; si no hay ideas, el botón no aparece (nunca deshabilitado sin
  explicación). Evento de analítica "ruleta". El conjunto de ideas es una colección curada con
  aprobación humana (R-MODELO).

**QA-10. Nivel de accesibilidad objetivo sin decidir antes de fijar la paleta** · Antes del 6
- Origen: orchestrator (la pregunta AA/AAA está en el PRE del paso 7, después del paso 6);
  accessibility-agent trabaja por defecto en AAA.
- Descripción: el contraste AAA (7:1 texto normal, 4,5:1 grande) restringe mucho la paleta y los
  textos pequeños que el UX ya prevé ("puede haber cambiado", filas agotadas "atenuadas"). Las
  personas incluyen mayores con poca soltura y móvil con letra grande (04 X1).
- Solución: preguntar ahora (Q1) y pasar la respuesta al PRE del paso 6.

**QA-11. Riesgo legal con menores en textos y funciones de compartir** · Regla antes del 8; revisión
legal antes de publicar
- Origen: usability-agent (04 X3, U10 texto "Mira esto en…", U21; PENDIENTES 8 "carta a los Reyes").
- Descripción: la Directiva 2005/29/CE (Anexo I, punto 28) y su transposición española (Ley 3/1991 de
  Competencia Desleal, art. 30) consideran desleal en todo caso la exhortación directa a los niños
  para que compren o pidan a sus padres que les compren un producto. El escenario X3 ("lo que quiere
  es mandárselo a su madre"), la lista "carta a los Reyes" y cualquier texto tipo "pídeselo a tus
  padres" o "compártelo con tu familia para que te lo regalen" pueden caer ahí. Además, la edad mínima
  de 14 años para la newsletter (04 U21, LOPDGDD art. 7) está "a confirmar en la revisión legal", y
  esa revisión no estaba apuntada.
- Solución: regla de texto público: "Ningún texto se dirige a menores invitándoles a comprar o a
  pedir que les compren; Compartir es neutro ('Compartir')". "Carta a los Reyes" (fase 2) solo tras
  revisión legal. Revisión legal de newsletter y de comunicación con menores añadida a PENDIENTES.
  Pregunta Q8.

**QA-12. El panel interno acumula requisitos sin especificación ni dueño**
· No bloquea el 6; antes del 9
- Origen: CLAUDE.md, ux-agent, seo-agent, usability-agent.
- Requisitos dispersos: cola de revisión y aprobación de textos (CLAUDE.md); multiusuario (SEO Q11);
  paso de fichas a indexables; campos SEO editables con aviso de longitud y bloqueo de principales
  duplicadas (03 §6, §7.4); slugs reservados (§7.1); tabla de redirecciones (§7.9); sinónimos del
  buscador (04 U22); ideas seguras y "Si no sabes cuál elegir" (04 P7); "¿El precio no coincide?" (E8);
  registro de cambios con deshacer y pausa por alertas (CLAUDE.md). No hay flujos, roles, permisos ni
  estados del panel. Un panel usado a diario también debe ser accesible y rápido (orchestrator, notas
  de wpo-agent).
- Solución: encargar una especificación corta del panel (roles, colas, estados, auditoría) a ux-agent
  como paso menor antes del 9, o dentro del 9. Pregunta Q9.

**QA-13. Correspondencia campo de juego → suela sin fuente ni aprobación** · Antes del 11
- Origen: ux-agent (F5, D14, A1), usuario (A1: "FG: hierba natural, AG: césped artificial, TF:
  tierra/moqueta, IC: pista"), usability (U2 "Juega en varios" → MG o FG/AG).
- Descripción: el filtro de superficie, las colecciones por superficie, el asistente y sus etiquetas
  dependen de una tabla "qué suelas valen para cada campo". Es criterio editorial (aprobación humana)
  y tiene que salir de fuente (marcas). Hoy está repartida en textos de ejemplo, con huecos (SG, HG,
  "tierra" frente a "multitacos").
- Solución: tabla única aprobada por el equipo, con fuente por fila, como dato del tipo "calzado"
  (R-MODELO). Añadida a PENDIENTES.

**QA-14. PENDIENTES no recogía todo lo aplazado** · Resuelto en este paso
- Origen: research-agent, ux-agent, seo-agent, usability-agent (regla de CLAUDE.md).
- Faltaban, entre otros: métrica principal (research P1), vídeo (P8), revisión manual de Decathlon,
  El Corte Inglés y Sprinter (P14), dato de venta de ropa femenina (P7), atribución del pico de mayo
  (P6); newsletter segmentada, invitación de temporada, contenido automático e inicio con Google/Apple
  (02 §9.1); asistente de regalos y comparativas "X vs Y" (01 §7, §10); carrusel ItemList+Product,
  revisión a 3 meses, términos en seguimiento y herramienta de posiciones (03 §7.6, §8, §4.2); slug de
  ficha en otros idiomas (03 §7.5); revisión legal de la newsletter (04 U21).
- Solución aplicada: añadidos en `docs/PENDIENTES.md` sección 9, con origen. Anotados además dos
  puntos que han quedado viejos (redirección alpiefutbol, frase de Amazon en plural).

**QA-15. Carga de aprobación humana del lanzamiento sin dimensionar**
- Origen: seo-agent (P1 ≈ 60 URL con texto propio; Q15 "las páginas que hagan falta"), usability (≈25
  ideas seguras), CLAUDE.md ("recomendaciones, guías nuevas, textos de marca: nunca sin aprobación
  humana"; "automatización máxima").
- Impacto: si el equipo no puede revisar ese volumen, o se retrasa el lanzamiento o se publica sin
  aprobación (contra CLAUDE.md).
- Solución: orden de publicación por lotes (primero las páginas de la vista previa, QA-06) y una cifra
  orientativa de páginas por semana que el panel muestre como cola. Se resuelve con Q6.

#### 🟡 Medios

**QA-16. Mínimos de colección: falta histéresis y la definición de "producto activo"**
- Origen: ux-agent (E11), seo-agent (§7.3), usability (P1).
- Descripción: una colección que pasa de 5 a 4 productos cambia a `noindex` al momento y vuelve a
  `index` al recuperar uno: indexación intermitente. Tampoco está definido qué cuenta como producto:
  ¿con oferta disponible? ¿con precio válido (7 días)? ¿solo Amazon sin cifra?
- Solución: "producto activo" = al menos una oferta disponible; en colecciones de precio, además
  precio válido. Cambio a `noindex` solo tras 30 días por debajo del umbral (como SEO ya hace para el
  mínimo de 3) y vuelta a `index` al superar el umbral.

**QA-17. Falta la regla para elegir la categoría principal**
- Origen: ux-agent (D3), seo-agent (§7.6 BreadcrumbList).
- Ejemplos sin respuesta: bota unisex adulta (¿Botas › Mujer o Botas › Hombre?); bota infantil
  multitacos sin cordones (¿Niños, Multitacos o Sin cordones?). En 04 §2.1 se da por hecho "Botas de
  fútbol › Niños".
- Solución: regla determinista y editable: subcategoría de público si el producto es infantil; si es
  adulto unisex, la raíz del tipo; nunca una colección de precio. Se puede corregir a mano en el panel.

**QA-18. Vistas compartidas y listas locales sin URL ni reglas**
- Origen: ux-agent (F2b, F4), usability (U10, U11, P8), seo-agent (§7.2).
- Descripción: no están definidas la URL de "Compartir selección" ni la del resultado del asistente
  compartible (hoy sus respuestas viven en la sesión del navegador), su indexación, su imagen OG (U11
  pide título con número y tipo de productos) ni la URL de la lista local de fase 1 (la cuenta es
  fase 2 en `/mi-alpie/`). `Disallow: /comparar` no impide la vista previa de WhatsApp, que no usa
  robots.txt: correcto, pero hay que generar OG propia.
- Solución: `/mi-lista/` (fase 1, local, `noindex`), `/mi-cuenta/` (fase 2); selección compartida y
  resultado del asistente con los identificadores o respuestas en la URL, `noindex, follow`, OG
  generada sin precios. Definirlo en architecture (paso 9).

**QA-19. Cambios de textos ya aprobados que llegaron "por arrastre" en la usabilidad**
- Origen: usability-agent (U13, U14, U15, U23, U27); la tabla 7 de 04 los asigna a "Usuario (P4)",
  pero la P4 solo preguntaba por el botón Atrás.
- Descripción: cambian textos que el usuario aprobó literalmente en el paso 2 (opciones de la P1 y P4
  del asistente, botón "Elegir talla y ver precios") y etiquetas de menú y tramos.
- Solución: confirmación explícita (pregunta Q5). Si no hay objeción, se dan por aprobados.

**QA-20. "Criterio de vestuario" no está definido en ningún documento**
- Origen: CLAUDE.md (Funcionalidades); ningún agente lo desarrolla.
- Solución: definirlo (pregunta Q10) o retirarlo de CLAUDE.md.

**QA-21. Métrica principal sin decidir**
- Origen: research P1 (sin respuesta en la validación); SEO §8 da indicadores, no objetivo.
- Solución: decidir la métrica del primer trimestre (pregunta Q11). Apuntado en PENDIENTES.

**QA-22. Analítica y consentimiento de cookies sin herramienta ni dueño**
- Origen: seo-agent (§8.4 eventos), ux-agent (banner de cookies), usability (U31).
- Descripción: no se ha decidido herramienta de analítica, gestor de consentimiento ni qué se mide
  sin cookies (el clic saliente por `/ir/` puede contarse en servidor sin cookies).
- Solución: architecture-agent (paso 9). Apuntado en PENDIENTES.

**QA-23. Precio de Amazon y frase obligatoria: CLAUDE.md dice dos cosas**
- Origen: CLAUDE.md (Afiliación: "Precio con fecha y hora de consulta") frente a 02 A2 y 04 P1
  ("sin cifra hasta la API"); frase de Amazon.
- Descripción: la línea de Afiliación de CLAUDE.md parece permitir precio de Amazon en fase manual.
  Además, el texto literal de la frase obligatoria debe copiarse del acuerdo de Amazon.es: la
  redacción de CLAUDE.md ("Como afiliado de Amazon, obtengo…") no se ha contrastado con el acuerdo
  (la verificación ya estaba pendiente).
- Solución: redacción propuesta para CLAUDE.md en la sección 3 (fila "Amazon sin cifra"); la frase
  se guarda en la configuración de textos legales, no en el código.

**QA-24. Aviso legal: identificar al titular frente a "no revelar quiénes somos"**
- Origen: CLAUDE.md (reglas de texto público) y PENDIENTES 1 (completar aviso legal).
- Descripción: la LSSI (art. 10) obliga a identificar al prestador (nombre o razón social, NIF,
  dirección, email). Si el titular es una persona física, su nombre será público.
- Solución: decisión del equipo (titular persona física o sociedad) en la revisión legal; la regla
  de texto público se aplica a textos editoriales, no al aviso legal. Apuntado en PENDIENTES.

**QA-25. Precio mostrado hasta 7 días frente a las condiciones de los anunciantes**
- Origen: usability P3 / UX D9.
- Descripción: algunos programas de afiliación exigen que el precio mostrado esté actualizado; la
  regla aprobada muestra cifras de hasta varios días con aviso.
- Solución: comprobarlo al solicitar cada programa; si un anunciante exige menos, su umbral manda
  (umbral por tienda en el modelo). Apuntado en PENDIENTES.

**QA-26. Filtros sin JavaScript frente a "Atrás sale de la página"**
- Origen: usability U26 (formulario GET) frente a P4 aprobado (sin pasos de historial).
- Descripción: un formulario GET sin JavaScript crea una entrada de historial por envío.
- Solución: aceptar esa excepción solo sin JavaScript (caso de fallo) y documentarla; con
  JavaScript se sustituye la entrada.

**QA-27. Títulos y cabeceras de estado de los documentos desactualizados**
- Origen: todos. Títulos "ALPIE: …" y cabeceras "pendiente de validación" en 01, 03 y 04, ya
  aprobados.
- Solución: histórico, no afecta a decisiones; se recoge en la errata para que nadie lo lea como
  estado actual.

**QA-28. Calendario estacional con páginas P2 que el bloque de portada anuncia**
- Origen: ux-agent (3.3 bloque de marzo y abril-mayo), seo-agent (comunión y Día del Padre en P2 con
  fechas 01-02-2027 y 01-03-2027).
- Solución: el estado ya definido "bloque de temporada sin contenido → no se muestra" lo cubre;
  apuntar en PENDIENTES las fechas límite de esas dos páginas (hecho).

**QA-29. La etiqueta "Elige según su edad" depende de una fuente que aún no existe**
- Origen: usability P5 (fuente RFEF o territorial, pendiente).
- Solución: hasta tener la fuente, balones como "Hay que saber su talla" con enlace a la guía (ya
  decidido en 04 U3); el design system debe prever las 3 etiquetas desde el principio.

---

### 3. Inconsistencias entre agentes (tabla de errata propuesta como anexo normativo)

Lectura: columna "Vigente" = lo que manda. Todas las filas son propuestas para que el usuario las
apruebe en bloque (Q2).

| # | Tema | Dónde dice lo antiguo | Vigente (fuente) | Acción |
| --- | --- | --- | --- | --- |
| E-01 | Marca | 01 título y §1; 02 título y §9.4 "ALPIE no vende", "Los más elegidos en ALPIE"; 03 entero (133 menciones), §9 recomienda opción B | "Cortita y al pie" no definitiva, configurable (CLAUDE.md, 03 Q1) | Texto público y técnico usa {marca} (R-MARCA). §9.2 y §9.3 de 03 quedan sin efecto salvo 9.3.5 (perfiles con el mismo nombre) y 9.3.9 (marcas registradas) |
| E-02 | Dominio | 03 §7.8 y PENDIENTES 1: redirección `alpiefutbol.com/.es` | cortitayalpie.com provisional, no comprado (CLAUDE.md) | Dominio en configuración; ¿se mantiene la idea de comprar alpiefutbol? (Q3) |
| E-03 | Idiomas | 01 §6.3 "abrir catalán primero" | Castellano al lanzar; ca/gl/eu preparados sin reestructurar (CLAUDE.md, D19) | Coherente. El orden de apertura se decide con datos (PENDIENTES 4) |
| E-04 | Alcance | CLAUDE.md importador "si la bota existe", reglas "no es una bota"; 03 slug de ficha con `{suela}` | Todo el material, ampliable (CLAUDE.md) | Redacción en 6.3; slug de ficha genérico (6.2) |
| E-05 | Regalos por presupuesto | 02 §3.2 (5 URL `/regalos/por-menos-de-…`), F2 | Tramos como filtro no indexable + una página `/regalos-de-futbol/baratos/` (03 Q4; CLAUDE.md) | Bandas rotuladas "Entre 20 y 40 €" también en la página "baratos" (04 U27, Q5) |
| E-06 | Navidad | 02 §3.2 `/regalos/navidad/` | Dentro del hub `/regalos-de-futbol/` con título de temporada (03 Q5; CLAUDE.md) | — |
| E-07 | Precio antiguo | 02 §6.4 "una oferta antigua sigue contando para precio desde"; colecciones "se queda con la indicación" | > 24 h: cifra + "puede haber cambiado"; > 7 días: sigue visible en su fila pero no cuenta para listas, filtros, asistente, "desde", orden ni JSON-LD (04 P3; QA-08) | Añadir la regla de 7 días a CLAUDE.md (hoy no está) |
| E-08 | Amazon sin cifra | CLAUDE.md Afiliación "Precio con fecha y hora de consulta" | Sin cifra ("Ver precio en Amazon" / "Precio: consúltalo en Amazon") hasta la API; fuera de toda vía por precio y de `offers` (02 A2, 04 P1, 03 §7.6) | Redacción CLAUDE.md: "Con la API: precio con fecha y hora de consulta; antes, sin cifra" |
| E-09 | Etiquetas de talla | 02 Persona 2, §3.1 atributo "sin talla", D7, F2; 03 §5.1 | "No necesita talla" · "Elige según su edad" (solo con fuente) · "Hay que saber su talla"; atributo "tipo de talla" por producto (04 P5) | — |
| E-10 | "Más vendidos" | 02 §9.4 B "Los más elegidos en ALPIE"; 03 §3.2 `/mas-vendidas/` P1; PENDIENTES 2 "Fase 1 usa Amazon…" | A (Amazon con fuente y fecha) → B → C; sin fuente, "Nuestra selección" (02 validación 4) | Sin URL "más vendidas" hasta tener fuente; B = "Los más elegidos" (QA-07, Q7) |
| E-11 | Fichas noindex | — | Fichas del importador publicadas con `noindex` hasta texto propio aprobado (03 Q11; CLAUDE.md) | Coherente |
| E-12 | Mínimos de colección | 02 E11 "[PROPUESTA: 3]" | Publicar con 3+, indexar con 5+, hubs 6+ o texto propio (03 Q12); listas de precio: 3+ con precio de feed (04 P1) | Añadir histéresis y "producto activo" (QA-16) |
| E-13 | Robots IA | 03 §7.8: "Sin bloqueos específicos para rastreadores de IA" y robots.txt de ejemplo sin esos bloques | Permitir búsqueda y respuesta (OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot, Claude-User…); bloquear entrenamiento (GPTBot, ClaudeBot, Google-Extended, CCBot…) (03 Q13; CLAUDE.md) | Lista de agentes en configuración, no en código, para poder actualizarla |
| E-14 | Firma | 03 §7.6 "Equipo ALPIE", Q9 | "Equipo {marca}" (03 Q9; CLAUDE.md) | En configuración de marca |
| E-15 | Frase de Amazon | 04 U17 y PENDIENTES 8 (comprobar si admite plural) | Puede ir en singular; excepción aceptada (04 P6; CLAUDE.md) | Queda solo verificar el literal del acuerdo y la disponibilidad sin API |
| E-16 | Ruleta de regalos | No está en 02 | Aprobada en 04 P7; CLAUDE.md | Especificación en QA-09 (Q4) |
| E-17 | Compartir | 02: solo selección de regalo (F2b) y comparador | En fichas, colecciones, regalos y resultado del asistente, con el menú nativo del móvil (04 P8; CLAUDE.md) | Texto neutro, sin exhortar a menores (QA-11); URLs en QA-18 |
| E-18 | Botón Atrás | 02 §6.5 "Atrás del navegador vuelve al estado anterior" | Los filtros cambian la URL sin crear pasos de historial; Atrás sale de la página (04 P4) | Excepción sin JavaScript (QA-26) |
| E-19 | Slugs y URLs | 02 §3.2 (`/botas/`, `/regalos/`, `/entrenador/`, `/mi-alpie/`…) | 03 §3 y §7.1 (`/botas-de-futbol/`, `/regalos-de-futbol/`, `/material-de-entrenamiento/`…); 02 ya delegaba el slug final en SEO | `/mi-alpie/` → `/mi-cuenta/` (fase 2) y `/mi-lista/` (fase 1) |
| E-20 | Resultado "No lo sé" | 02 A1 (todas las suelas mezcladas con etiqueta) | Estructura de 04 U2 aprobada (P2): bloque "Antes de elegir", una sección por campo con 1 bota, campo antes que sigla; "Juega en varios" destaca multiterreno | Tabla campo → suela pendiente (QA-13) |
| E-21 | Tabla de ofertas y textos de estado | 02 F1 paso 6, F3, E6, E9, §7 | Bloques apilados en móvil, formato único de fecha, "¿El precio no coincide?" una vez, grupos de orden, textos de agotado/descatalogado, complementos antes de la tabla (04 U6, U24, U18; aprobado con el paso 4) | — |
| E-22 | Capas inferiores | 02 §9.5 (solo separa invitación y cookies) | Una sola capa inferior a la vez, con prioridad (04 U7) | Añadir: ninguna capa tapa el elemento con foco (WCAG 2.4.11) |
| E-23 | Textos del asistente | 02 F5 (texto aprobado en el paso 2) | Propuestas 04 U13, U14, U15 | Confirmar (Q5) |
| E-24 | Menú | 02 §3.4 y 03 §7.7 ("Sala", "Porteros", camisetas en "Más") | Propuesta 04 U23 ("Fútbol sala", "Guantes de portero", "Camisetas" en primer nivel) | Confirmar (Q5); menú configurable (QA-05) |
| E-25 | Estado de los documentos | 01, 03 y 04: "propuesta pendiente de validación" en la cabecera | Los cuatro pasos están aprobados (validaciones finales) | Histórico |
| E-26 | 03 Q1 | "Resto de preguntas (Q2-Q15) pendientes" | Q2-Q15 respondidas en las líneas siguientes | Histórico |
| E-27 | Tono | CLAUDE.md "en línea con «Cortita y al pie»"; 01 §11 y 03 §5.1 bloque "respuesta cortita y al pie" | Tono definido por sí mismo: consejo breve, claro y directo; el bloque se llama "Respuesta corta" | Propuesta de redacción para CLAUDE.md |

---

### 4. Validación por área

**Research (01): ok, con huecos menores.** Base real (Trends, autocompletar, Amazon, competidores
leídos con URL), suposiciones marcadas como pendientes. Huecos: métrica principal (P1) sin respuesta;
P6, P7, P8 y P14 no estaban en PENDIENTES (ya añadidos). Las personas salen de búsquedas, no de
entrevistas (pendiente aceptado). El research ya era genérico (todo el material) y ya pedía pasar de
la tabla `botas` a `productos` (P11): coherente con el alcance nuevo.

**UX (02): ok en flujos y estados, con errata pendiente.** Flujo principal completo para las tres
personas, alternativos y estados E1-E13 por pantalla, decisiones justificadas con alternativa
descartada. La arquitectura (tipo + categoría principal + colecciones múltiples, filtros no
indexables) es la correcta para un catálogo genérico. Problemas: el cuerpo no recoge los cambios de
los pasos 3 y 4 (QA-01); la ruleta no está especificada (QA-09); menú y asistente definidos como
listas fijas (QA-05); vistas compartidas sin URL (QA-18); el panel interno no tiene flujos (QA-12).

**SEO (03): ok en estrategia, con dos acoplamientos peligrosos.** Mapa con una principal por URL,
canibalización resuelta, reglas de indexación y multi-idioma bien preparadas (D19, tabla por
idioma, slugs traducibles). Problemas: marca literal en plantillas, límite de title y datos
estructurados (QA-02, QA-03); robots.txt del cuerpo contrario a la decisión (E-13); `offers` contra
la regla de 7 días (QA-08); P1 incluye páginas que no pueden existir sin feeds (QA-06, QA-07); slug
de ficha con `{suela}` (QA-04).

**Usabilidad (04): ok.** Simulación declarada como tal, heurísticas aplicadas por pantalla, problemas
con persona, heurística, impacto y destinatario. Sus decisiones resuelven los mayores riesgos de
confianza (precio válido, sin cifra, tallas). Problemas: textos de componentes aprobados cambiados sin
pregunta explícita (QA-19); riesgo con menores en X3 y "carta a los Reyes" (QA-11).

**Coherencia research → UX → SEO → usabilidad: ok.** Las oportunidades del research (regalo por edad
y receptor, "por menos de X €" vivo, material infantil con criterio de talla, entrenador y árbitro,
jugador con alternativa) están en el UX, tienen URL en SEO y han pasado por la usabilidad. No hay
decisiones que contradigan el research; sí hay decisiones posteriores que contradicen los cuerpos
anteriores (sección 3).

**Coherencia con un modelo de productos genérico: parcial.** UX y SEO ya piensan en tipos, atributos
por tipo, categoría principal y colecciones múltiples; lo que sigue atado a botas está en CLAUDE.md
(importador, reglas de publicación, EAN en producto), en el slug de ficha y en listas fijas de
navegación (sección 6.1).

---

### 5. Marca no definitiva: inventario y requisito

#### 5.1 Menciones de "ALPIE" y de la marca que afectan a decisiones

| Dónde | Qué decide | Cómo neutralizarlo |
| --- | --- | --- |
| 02 §3.2; 03 §3.11 y §7.8 | URL de cuenta `/mi-alpie/` y `Disallow: /mi-alpie/` | `/mi-cuenta/` (fase 2) y `/mi-lista/` (fase 1, local). Ninguna URL contiene la marca |
| 03 §7.4 y todos los ejemplos de §3 | Sufijo " \| ALPIE" y límite de 60 caracteres | Sufijo y separador en configuración; recorte calculado con la longitud real (QA-03) |
| 03 §3.1, §7.4 | Title y H1 de portada "ALPIE, cortita y al pie: …"; palabras clave de marca "alpie", "alpie futbol" | `{marca}: material de fútbol con criterio`; palabras clave de marca generadas desde la configuración (nombre, nombre sin espacios, dominio) |
| 03 §7.4 | `og:site_name`, plantilla `og:image` "con logo" | Desde la configuración; las OG se regeneran si cambia el logo o el nombre |
| 03 §7.6 | `WebSite.name`, `alternateName` (["Cortita y al pie", "cortitayalpie.com"]), `Organization.slogan`, `logo`, `sameAs`, autor "Equipo ALPIE", `Review.author` | Todo desde la configuración. `slogan` deja de tener sentido si coincide con el nombre: opcional |
| 03 §3.11, §9.3.4 | Página "Quiénes somos" con "ALPIE viene de «cortita y al pie»" | Texto aprobado que usa {marca}; sin etimología del nombre mientras no sea definitivo |
| 03 §8.5, §9.3.6 | Consultas de marca a vigilar | Lista generada desde la configuración |
| 03 §9.3.7 | Remitente de correo "ALPIE" | Remitente y dominio de envío en configuración (SPF/DKIM dependen del dominio) |
| 03 Q3; PENDIENTES 1 | Perfiles sociales "alpie/alpiefutbol" → "cortitayalpie" | Reservar cuando el nombre sea definitivo (fecha límite, Q3) |
| 03 §7.8; PENDIENTES 1 | Dominio de redirección alpiefutbol.com | Lista de dominios secundarios en configuración (301 por ruta); decidir si sigue (Q3) |
| 02 §9.4 | Rótulo público "Los más elegidos en ALPIE" | "Los más elegidos" (sin marca) |
| 04 U10, U11 | "Mira esto en Cortita y al pie: {título}"; "Cortita y al pie compara precios…" | Plantillas de texto con {marca} |
| CLAUDE.md (reglas de texto) | Firma "Equipo Cortita y al pie"; tono "en línea con «Cortita y al pie»" | "Equipo {marca}"; tono descrito sin el nombre (E-27) |
| 01 §11; 03 §5.1 | Bloque "respuesta cortita y al pie" | "Respuesta corta" |
| Implementación futura | Claves de almacenamiento local, nombres de cookies, prefijos de tablas o eventos | Nombres neutros (`lista`, `comparador`), nunca con la marca: si cambian, los usuarios pierden su lista |

Menciones solo históricas (no afectan a decisiones): títulos de 01, 02 y 03; "Para ALPIE el problema
es…" (01 §1); "ALPIE no vende" (02 D8, §9.4) como explicación interna; 03 §9.1 (datos del
autocompletar de "alpie", útiles si se vuelve a elegir nombre).

#### 5.2 Requisito R-MARCA (propuesto)

1. **Un único origen** para: nombre, nombre corto (para el sufijo del title), titular legal y datos
   del aviso legal, dominio principal, dominios secundarios con 301, eslogan (opcional), logos
   (horizontal, símbolo, monocromo, favicon y app, plantilla OG), colores de marca como tokens
   `brand-*`, remitente y direcciones de correo, perfiles sociales (`sameAs`), firma ("Equipo
   {marca}"), frase de Amazon y textos legales con variables. architecture-agent decide el formato
   (archivo versionado, tabla o ambos); el dominio de cada entorno puede venir de variables de entorno.
2. **Ningún texto, plantilla, URL, clave de almacenamiento ni nombre de cookie contiene la marca
   literal**; los textos (que ya van fuera del código por los idiomas) usan la variable {marca}.
3. **Comprobación automática** en integración continua: falla si "Cortita", "cortitayalpie" o "ALPIE"
   aparecen fuera de la configuración y de `docs/` (testing-agent, paso 12).
4. **Design system**: identidad visual en tokens `brand-*` separados de los tokens funcionales; el
   logo es un hueco con proporciones y zona de respeto, no un dibujo fijo; nada del sistema depende de
   la longitud del nombre (cabecera, OG y pie probados con un nombre corto y uno largo).
5. **Fecha límite del nombre definitivo**: antes de comprar el dominio y antes de pedir el alta en
   redes y en Amazon (los programas aprueban sitios concretos; cambiar de dominio después obliga a
   avisar o volver a solicitar). Un cambio posterior exige plan de 301, Search Console (cambio de
   dirección) y aviso a los programas.

---

### 6. Modelo de productos genérico

#### 6.1 Dónde sigue atado a "botas"

| Documento | Sección | Atadura | Gravedad |
| --- | --- | --- | --- |
| CLAUDE.md | Importador, paso 3 | "si la bota existe" | 🟠 (QA-04) |
| CLAUDE.md | Reglas de publicación | "no es una bota" → revisión | 🟠 (QA-04) |
| CLAUDE.md | Tabla productos | EAN en el producto, sin variantes; "valoración" sin definir | 🟠 (QA-04) |
| 03 | §3.11, §7.1, §7.5 | Slug de ficha `{marca}-{modelo}-{version}-{suela}-{publico}` | 🟡 |
| 02 | §3.1 | Lista cerrada de tipos y tipos demasiado gruesos (material de entrenamiento, árbitro, ropa/camisetas) | 🟠 (QA-04) |
| 02 / 03 | §3.4 / §7.7 | Menú como lista fija | 🟡 (QA-05) |
| 02 | F5 | Asistente con preguntas escritas como flujo; nombre "Encuentra tu bota" (aunque devuelve zapatillas de sala para pista) | 🟡: válido para lanzar; motor configurable para otros tipos |
| CLAUDE.md | Funcionalidades | Guías "primeras botas, talla, superficies, cuidado" | Sin efecto: SEO ya amplía las guías a balón, guantes y espinilleras |
| 02 / 04 | E13 | Icono de sustitución "por categoría" | 🟡: icono por tipo, en datos |

Lo que **ya es genérico** y está bien: entidades producto / categoría / colección / guía / oferta (02
§3.1); categoría principal única + colecciones múltiples (D3); filtros transversales "se aplican a
los tipos que los tengan"; comparador "mismo tipo" (D12); colecciones por reglas con criterio y
mínimo; SEO por hub de tipo con slugs reservados en base de datos (§7.1); textos en tabla por idioma
(§7.5).

#### 6.2 Principios R-MODELO (propuestos; el esquema lo hace architecture-agent en el paso 9)

1. **Tipo de producto como dato**, con jerarquía (p. ej. Calzado › Botas, Calzado › Zapatillas de
   sala; Entrenamiento › Pizarras, Conos, Petos; Arbitraje › Silbatos, Tarjetas). Cada tipo declara
   sus **atributos**: nombre visible, valores o unidad, si filtra, si se compara, si exige fuente, y
   su **tipo de talla** por defecto (no necesita / según edad / hay que saber). Añadir un tipo es dar
   de alta datos, no programar.
2. **Producto → variante → oferta**: el producto es el modelo y versión (lo que tiene ficha y URL);
   la variante es talla y color (con su EAN/GTIN); la oferta es variante (o producto, si el feed no
   trae talla) + tienda + precio + fecha + disponibilidad.
3. **Claves de cruce en cascada**: GTIN de la variante → ASIN → referencia del fabricante → referencia
   de la tienda; si nada coincide, borrador con sugerencia de coincidencia para revisión, nunca un
   duplicado publicado.
4. **Categoría principal única** (regla determinista de QA-17, corregible en el panel) y **colecciones
   múltiples**, de dos clases: por reglas (precio, edad, superficie, "más vendidos" con fuente) y
   curadas (Nuestra selección, ideas seguras de regalo, "Si no sabes cuál elegir", ruleta).
5. **Precio válido**: una sola función (fuente, cifra, comprobación ≤ 7 días, umbral por tienda si un
   programa exige menos) usada por colecciones, filtros, asistente, tabla, tarjeta, comparador y
   JSON-LD.
6. **Valoración**: solo puntuación editorial propia con criterio publicado; nunca valoraciones de
   terceros (03 R7).
7. **Slug de ficha genérico**: `{marca}-{modelo}-{atributos que distinguen la versión según el
   tipo}`; en calzado esos atributos son suela y público.
8. **Imágenes**: de feed o de Amazon; si no hay, icono del tipo (dato del tipo).

#### 6.3 Redacción propuesta para CLAUDE.md (no aplicada; para validar)

- Importador, paso 3: "Cruzar por GTIN de la variante (después ASIN, referencia del fabricante y de
  la tienda): si el producto existe, crear o actualizar su oferta; si no, crear ficha en borrador."
- Reglas de publicación: "Precio anómalo, datos contradictorios, **tipo de producto no reconocido o
  dudoso**, texto valorativo → cola de revisión."
- Tabla productos: "tipo (con jerarquía y atributos definidos por tipo), marca, modelo, versión,
  variantes (talla, color, GTIN), ASIN, atributos por tipo, tipo de talla, puntuación editorial
  propia".
- Afiliación (Amazon): "Con la API: precio con fecha y hora de consulta. Antes de la API: sin cifra."
- SEO: "Precio válido: una oferta sin comprobar en más de 7 días se sigue mostrando con su aviso,
  pero no cuenta para listas, filtros, asistente, 'desde' ni datos estructurados."
- Marca: "Ninguna URL, plantilla ni texto contiene la marca literal: se lee de la configuración de
  marca."

#### 6.4 Consecuencias para el design system

Componentes alimentados por la definición del tipo: lista de atributos de la ficha, grupo de filtros,
filas del comparador, chip de atributo, etiqueta de talla (3 valores), etiqueta de motivo, icono de
tipo. Ningún componente con textos de botas incrustados ("suela", "tacos") salvo los del asistente de
botas.

---

### 7. Preparación para accesibilidad (WCAG) en lo ya definido

Lo que ya ayuda: una pregunta por pantalla con progreso y "Volver"; "No lo sé" en el asistente;
errores en la sección con "Reintentar"; formulario de newsletter con validación al salir del campo y
doble confirmación; filtros con chips y "Quitar todos"; "se abre en otra pestaña" en el botón de
salida; sin ventanas modales al entrar; campo antes que sigla; fecha absoluta disponible; no depender
del color para las etiquetas (texto explícito); `lang="es-ES"`.

Requisitos que el design system y la UI deben incorporar (accessibility-agent los validará en el paso
7):

| # | Requisito | Criterio | Origen |
| --- | --- | --- | --- |
| A-1 | Nivel objetivo decidido antes de la paleta | 1.4.3 / 1.4.6 | QA-10, Q1 |
| A-2 | Opciones del asistente como **botones** (activar = avanzar), no como radios que cambian de pantalla al seleccionar | 3.2.2 (A), 3.2.5 (AAA) | 02 F5 avance automático |
| A-3 | Contador de resultados al filtrar, resultados del autocompletar, "Guardado en tu lista", resultado de la ruleta y "Enlace copiado" anunciados como mensajes de estado | 4.1.3 | 02 F1, F6; 04 P7, P8 |
| A-4 | Buscador con patrón combobox y lista agrupada (Páginas, Productos, Guías) navegable por teclado | 2.1.1, 4.1.2 | 02 F6 |
| A-5 | Capa inferior única y que **nunca tape el elemento con foco** ni la tabla de ofertas | 2.4.11 (WCAG 2.2 AA), 1.4.10 | 04 U7 |
| A-6 | "Deshacer" sin límite de tiempo corto: el aviso de guardado permanece hasta que se cierra o se navega | 2.2.1, 2.2.3 (AAA) | 02 F2 paso 4 |
| A-7 | Ruleta sin movimiento si se pide reducir movimiento; animación ≤ 1 s; nada que parpadee | 2.3.3 (AAA), 2.2.2 | QA-09 |
| A-8 | Textos pequeños ("puede haber cambiado", "comprobado…") y filas "atenuadas" de agotado con el contraste del nivel elegido; agotado indicado también con texto | 1.4.3 / 1.4.6, 1.4.1 | 02 §6.4, E6 |
| A-9 | Tamaño táctil de 44 × 44 px (AAA) en todo control, por las personas mayores del escenario X1 | 2.5.5 (AAA), 2.5.8 (AA) | 04 X1 |
| A-10 | Comparador en móvil: etiqueta encima de cada valor (no columnas) y tabla de datos con cabeceras en escritorio; ofertas en bloques apilados con estructura de lista | 1.3.1, 1.4.10 | 04 U6, U25 |
| A-11 | Fechas relativas con `<time datetime>` absoluto; sin JavaScript, fecha absoluta | 1.3.1 | 04 U8 |
| A-12 | Banner de cookies con "Aceptar" y "Rechazar" del mismo peso, operable por teclado, sin atrapar el foco | 2.1.2, 2.4.3 | 04 U31 |
| A-13 | Ningún carrusel automático en "Más vendidos", temporada o selección; si hay desplazamiento, con controles | 2.2.2 | 02 §3.3 |
| A-14 | Nivel de lectura sencillo en textos de regalo y asistente (personas mayores y niños) | 3.1.5 (AAA) | 04 P-C |
| A-15 | Imagen de producto con `alt` (marca, modelo, versión); icono de tipo decorativo con `alt=""` si el nombre ya está en texto | 1.1.1 | 03 §7.4 |
| A-16 | El panel interno también cumple el nivel elegido | todo | QA-12 |

---

### 8. ¿Hay definición suficiente para empezar el design system?

**Sí, con condiciones.** Están definidos con estados cerrados los componentes que más pesan:
tarjeta de producto (precio válido, antiguo, sin cifra, agotado, sin imagen, etiqueta de talla,
motivo), oferta (4 estados de 04 §6.2), filtros (chips, panel móvil con "Ver N resultados"),
comparador y bandeja, asistente (pregunta, progreso, resultado con secciones), estados E1-E13 y
esqueletos, aviso de afiliación en línea, capa inferior única, "Volver a origen", Compartir, buscador
con grupos, banner de cookies, newsletter.

Falta, y es condición: nivel de accesibilidad (Q1), errata aprobada (Q2), R-MARCA (identidad visual
como tokens sustituibles y logo como hueco), principios R-MODELO para que los componentes sean
dirigidos por datos, especificación de la ruleta (Q4) y confirmación de los textos de componentes
(Q5). No hay colores ni tipografía de marca: el PRE del paso 6 los preguntará; con un nombre no
definitivo conviene que la identidad sea fácil de cambiar.

---

### 9. Qué hay que cerrar antes del paso 6

1. **QA-01**: aprobar la tabla de errata (sección 3) como anexo normativo y la línea propuesta para
   CLAUDE.md (Q2).
2. **QA-10**: decidir el nivel de accesibilidad objetivo (Q1).
3. **QA-02 / QA-03**: aprobar R-MARCA (5.2), las neutralizaciones (5.1) y la regla de recorte del
   title; fijar la fecha límite del nombre (Q3).
4. **QA-04 / QA-05**: aprobar los principios R-MODELO (6.2) y la redacción para CLAUDE.md (6.3).
5. **QA-09**: aprobar la especificación mínima de la ruleta (Q4).
6. **QA-19**: confirmar los textos de componentes cambiados en la usabilidad (Q5).

Pueden seguir en paralelo (con dueño y fecha en PENDIENTES): QA-06 y QA-15 (antes del 9), QA-07
(antes del 8), QA-08, QA-12, QA-16, QA-17, QA-18, QA-22 (paso 9), QA-11, QA-24, QA-25 (revisión legal
antes de publicar), QA-13 (antes del 11), QA-20, QA-21.

---

### 10. Recomendaciones

- Mantener esta tabla de errata viva: cada validación de un paso añade sus filas.
- Tratar marca, tipos de producto, menú, preguntas del asistente, sinónimos, agentes de robots.txt y
  frase de Amazon como **configuración**, no como código.
- Una sola función de "precio válido" y una sola de "tipo de talla", probadas por testing-agent.
- En el PRE del paso 6, pedir al design-system-agent que pruebe cabecera, OG y pie con un nombre
  corto y uno largo.
- Repetir este QA en modo [design] (paso 7 del agente) contra la errata, no contra los cuerpos.

---

### 11. Preguntas para el usuario

Cada pregunta lleva su contexto; se pueden responder por número.

**Q1. ¿Qué nivel de accesibilidad queréis cumplir?**
Contexto: el design system (paso 6) fija la paleta y los tamaños, y el pipeline pregunta por el nivel
en el paso 7, cuando la paleta ya está hecha. El nivel AAA exige contraste 7:1 en texto normal (AA
pide 4,5:1), controles táctiles de 44 px y evitar animaciones no esenciales; restringe colores
claros y textos grises pequeños. Entre vuestro público hay personas mayores que regalan desde el
móvil con letra grande y niños que entran solos. Opciones: A) **[recomendada]** AA como mínimo en
todo, y AAA en contraste de texto, tamaño táctil y movimiento; B) AAA en todo lo posible; C) AA.

**Q2. ¿Aprobáis la tabla de errata como "decisiones vigentes" que prevalecen sobre el cuerpo de los
informes?**
Contexto: los informes de UX, SEO y usabilidad se aprobaron añadiendo vuestras decisiones al final,
sin corregir el texto anterior. Hay una veintena de puntos donde el cuerpo dice lo contrario que vuestra decisión
(por ejemplo, el UX todavía dice que el botón Atrás deshace filtros, el SEO que no se bloquea a ningún
rastreador de IA y las etiquetas de regalo siguen siendo "Sin talla"). Los siguientes agentes leen el
cuerpo. Propuesta: la tabla de la sección 3 de este informe manda sobre los cuerpos, y CLAUDE.md
remite a ella con una línea. ¿De acuerdo?

**Q3. ¿Cuándo tiene que estar decidido el nombre definitivo, y seguimos con alpiefutbol.com?**
Contexto: habéis dicho que "Cortita y al pie" no es del todo definitivo. Proponemos que nombre,
dominio, logo y textos de marca se cambien desde una única configuración (sección 5.2), pero hay
cosas que no se cambian gratis después: los programas de afiliación (Awin, Tradedoubler, Webgains,
Amazon) aprueban sitios concretos y un cambio de dominio con la web posicionada exige redirecciones y
avisos. Propuesta: fecha límite = antes de comprar el dominio y antes de pedir el alta en redes. Por
otro lado, PENDIENTES conserva comprar alpiefutbol.com/.es para redirigir, una idea de cuando la
marca era ALPIE. ¿Fijamos esa fecha límite? ¿Quitamos alpiefutbol de la lista?

**Q4. ¿Aprobáis esta forma de funcionar de la "Ruleta de regalos"?**
Contexto: la aprobasteis en el paso 4 (idea al azar entre las ideas seguras elegidas por el equipo,
respetando edad y tramo), pero no se definió qué pasa en los casos límite. Propuesta: solo en
landings de regalo, junto a "Si no sabes cuál elegir"; aparece si hay 2 o más ideas seguras para esa
edad y tramo (si no, no aparece); muestra una idea distinta de la anterior, con su motivo, su
etiqueta de talla y su precio (o "Precio: consúltalo en Amazon"), y botones "Otra idea", "Guardar" y
"Compartir"; el giro dura como mucho 1 segundo y desaparece si el móvil tiene activado "reducir
movimiento"; los lectores de pantalla anuncian la idea. ¿De acuerdo?

**Q5. ¿Confirmáis estos cambios de texto que propuso la revisión de usabilidad?**
Contexto: en el paso 2 aprobasteis el texto exacto del asistente y en el paso 4 se propusieron
cambios que no se os preguntaron uno a uno: (a) pregunta 1 del asistente: "Un niño o una niña · Una
chica o una mujer · Un chico o un hombre" (en lugar de "Una mujer · Un hombre"), porque a quien regala
a un chaval de 12 años "Un hombre" le suena raro; (b) pregunta 4: añadir "No lo sé / me da igual",
porque una abuela no sabe si su nieto se ata los cordones; (c) botón del resultado: "Ver precios y
tallas" en lugar de "Elegir talla y ver precios", para que quien no sabe la talla no se pare; (d)
tramos de regalo rotulados "Entre 20 y 40 €" también en la página "Regalos de fútbol baratos"; (e)
menú: "Fútbol sala" en lugar de "Sala", "Guantes de portero" en lugar de "Porteros" y "Camisetas" en
el primer nivel. Si no decís nada, se dan por aprobados.

**Q6. ¿De dónde salen los productos y precios de la web en vista previa?**
Contexto: el hito es una vista previa con productos reales para pedir el alta en las redes, pero las
redes y Amazon solo aprueban webs ya publicadas, así que al principio no habrá feeds ni precios de
Amazon, y decidisteis que las páginas "por menos de X €" solo se publican con 3 productos con precio
de feed. Opciones: A) **[recomendada]** vista previa con hubs, guías, regalos y fichas manuales de
productos reales sin cifra y con enlace normal a la tienda ("Ver en [tienda]"), sin listas de precio
ni "más vendidas"; al llegar los feeds, se activan; B) además, precios apuntados a mano con fecha y
hora (habría que revisarlos cada 7 días o dejan de contar); C) solo guías y hubs, sin fichas. También:
¿cuántas páginas por semana podéis revisar y aprobar? (el plan P1 tiene unas 60 páginas con texto
propio más unas 25 ideas seguras de regalo).

**Q7. ¿Retrasamos las páginas "más vendidas" hasta tener una fuente?**
Contexto: aprobasteis que "más vendidos" siempre lleve fuente (primero Amazon) y, sin fuente,
"Nuestra selección". Al lanzar no habrá cuenta de Amazon Afiliados (se pide tras publicar) y copiar a
mano su ranking puede no estar permitido por sus condiciones (no lo hemos podido comprobar). Una
página con dirección y título "más vendidas" que en realidad muestre nuestra selección sería
engañosa. Propuesta: no publicar `/botas-de-futbol/mas-vendidas/` ni `/mas-vendidos/` hasta tener
fuente; "Nuestra selección" dentro de cada hub; y cuando se usen nuestros clics, rotularlo "Los más
elegidos", nunca "más vendidos". ¿De acuerdo?

**Q8. ¿Aceptáis una regla de textos para no dirigirse a menores?**
Contexto: la ley considera desleal en todo caso pedir directamente a los niños que compren o que
convenzan a sus padres de que les compren algo (Directiva europea de prácticas comerciales desleales
y Ley de Competencia Desleal, art. 30). La revisión de usabilidad simuló a un niño que quiere
mandarle unas botas a su madre y propuso para más adelante una "carta a los Reyes". Propuesta: ningún
texto invita a menores a comprar ni a pedir que les compren; el botón se llama solo "Compartir"; la
"carta a los Reyes" solo tras revisión legal; y que esa revisión legal incluya también la edad mínima
de 14 años de la newsletter. ¿De acuerdo?

**Q9. ¿Quién especifica el panel interno?**
Contexto: varios pasos han ido pidiendo cosas al panel (aprobar textos, pasar fichas a indexables,
campos SEO con aviso de longitud, slugs reservados, redirecciones, sinónimos del buscador, ideas
seguras de regalo, avisos de "el precio no coincide", varias personas con su acceso), pero nadie ha
definido sus pantallas, roles ni permisos. Opciones: A) **[recomendada]** una especificación corta
por ux-agent como tarea menor antes de la arquitectura (paso 9); B) que lo resuelva architecture-agent
en el paso 9.

**Q10. ¿Qué es el bloque "Criterio de vestuario"?**
Contexto: aparece en la lista de funcionalidades de CLAUDE.md, junto a las guías, pero ningún paso lo
ha definido. Opciones: A) un bloque fijo en hubs y fichas con consejos breves del equipo ("lo que
diríamos en el vestuario"), con aprobación humana; B) una sección de artículos de opinión; C)
quitarlo. ¿Cuál era la idea?

**Q11. ¿Cuál es la métrica principal de los tres primeros meses?**
Contexto: el research lo preguntó y quedó sin respuesta. El SEO mide muchas cosas (páginas indexadas,
clics orgánicos, clics hacia tiendas), pero sin una principal no se puede decidir qué priorizar.
Opciones: A) clics salientes a tiendas desde orgánico (lo más cercano a la venta); B) clics orgánicos
sin marca; C) páginas indexadas con tráfico.

---

## Validación del usuario

(Pendiente.)

### Respuestas del usuario (05-12-2026)

1. Accesibilidad: AA.
2. Tabla de errata (sección 3, E-01 a E-27): APROBADA. Prevalece sobre el cuerpo de los informes 01-04.
3. Marca: se queda como está, sin cambio desde el panel; no es definitiva. Decidir antes de comprar el dominio.
4. Modelo genérico aprobado, con cruce automático; el equipo no quiere revisar constantemente.
5. Ruleta: solo con más de 6 ideas para esa edad y tramo.
6. Textos de usabilidad (a-e): aprobados.
7. Vista previa: opción A, sin dedicar mucho tiempo a esta primera fase.
8. "Más vendidas": no se publica de momento.
9. Regla de menores: aprobada.
10. Panel: especificación corta por ux-agent antes del paso 9.
11. "Criterio de vestuario": el equipo no sabe qué es; se quita (anotado en PENDIENTES).
12. Métrica principal: clics desde Google que acaban en una tienda.

**PASO 5 APROBADO.**
