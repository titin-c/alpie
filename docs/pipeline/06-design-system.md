# Cortita y al pie: design system (paso 6 del pipeline)

Fecha: **05-12-2026**. Autor: design-system-agent. Versión: **v1.4**. Estado: **aprobado por el usuario el
05-12-2026** (respuestas en "Validación del usuario", al final; prevalecen sobre el cuerpo).
v1.2: el cuerpo recoge los cambios posteriores aprobados (foco de una sola línea en color según
contexto, campos y botones en píldora, icono del botón a la derecha, Phosphor en tritono, logo grande y
pequeño, botones que no empujan a sus vecinos) y las correcciones de accesibilidad del paso 7
(`docs/pipeline/07-accessibility-system.md`: B1-B4, M1-M5, m1-m9 y respuestas Q1-Q3).
Marca de trabajo: "Cortita y al pie" (no definitiva). En este documento **{marca}** es "el nombre que
esté configurado", nunca un texto fijo.
Boceto visual obligatorio para revisar: `docs/pipeline/06-design-system-muestra.html` (abrir en el
navegador; incluye portada móvil y escritorio, trozo de ficha con ofertas, una pregunta del asistente,
la ruleta, paleta con ratios, tipografías, iconos de tipo y movimiento). Es una muestra, no la web.
Consumido por: accessibility-agent [system] (paso 7), ui-agent, architecture-agent, dev-agent,
testing-agent, qa-agent.

---

## 0. Entradas, prevalencia y respuestas del PRE

| Entrada | Estado | Qué aporta |
| --- | --- | --- |
| `CLAUDE.md` | Leído; manda | WCAG 2.2 AA, marca configurable, menores, imágenes, precio válido, ruleta (> 6 ideas, 1 s), Compartir |
| `05-qa-early.md` | Leído con validación (paso 5 aprobado) | Errata E-01 a E-27 (prevalece sobre los cuerpos), R-MARCA, R-MODELO, QA-05 (componentes desde datos), QA-09 (ruleta), A-1 a A-16 |
| `02-ux.md` | Leído con validación final | Flujos F1-F6, estados E1-E13, pantallas (sección 7), decisiones D1-D24 |
| `03-seo-strategy.md` | Secciones 5.1, 7.4, 7.7, 7.9 y validación | Qué texto lleva cada página, H1 único con la principal, OG generada, HTML en servidor |
| `04-usability.md` | Leído con validación (P1-P8) | Oferta apilada, grupos de la tabla, formato único de fecha, capa inferior única, "Volver a…", etiquetas de talla, "Si no sabes cuál elegir", Compartir |
| `docs/PENDIENTES.md` | Leído; ampliado (sección 11) | Lo aplazado aquí |
| Skills | `component-library-base`, `contrast-ratios`, `design-system-monochrome-accent` (base estructural), `frontend-design`, `design-systems` | Puntos de partida; adaptados abajo |

Orden de prevalencia aplicado: CLAUDE.md > errata de 05 (sección 3) > validaciones finales > cuerpos.
Consecuencias directas en este documento: etiquetas de talla "No necesita talla / Elige según su edad /
Hay que saber su talla" (E-09), "Más vendidos" no se diseña como página (CLAUDE.md, Q8 del paso 5:
solo "Nuestra selección" y, con fuente B, "Los más elegidos"), ruleta solo con **más de 6** ideas
(CLAUDE.md; sustituye a "2 o más" de QA-09), Atrás sale de la página (E-18), nivel **AA** (respuesta
Q1 del paso 5).

Respuestas del usuario al PRE de este paso (resumen):
1. Color: blanco y negro de base, toques e ilustraciones en verde y naranja.
2. Ilustración plana, contorno grueso, trazo basto y expresivo, como mucho tramas; referencia de
   rasgos generales (no de obras): murales de un dúo de muralistas. Lenguaje propio, sin imitar.
3. Texto legible; títulos comerciales grandes, bold y redondeados, distintos de los H1 de SEO.
4. Limpio tipo Zara (mucho blanco, negro, rejilla clara), nada de Bootstrap ni plantillas, nada de
   "todo en tarjetas", animación sutil.
5. Tecnología: sin respuesta; se propone Tailwind CSS con tokens propios + primitivas accesibles sin
   estilo.
6. Componentes: los previstos y los que salgan de los documentos.

---

## 1. Principios

1. **El blanco y el negro hacen el trabajo; el color es la sonrisa.** Toda la estructura, el texto y
   las acciones son negro sobre blanco. Verde y naranja viven en la ilustración, en rellenos con texto
   negro encima y en pocas marcas de estado. Nunca un botón verde ni un texto en verde vivo.
2. **La tipografía es la estructura.** Jerarquía por tamaño, peso y reglas de 1 px, no por cajas.
   Una sola "voz grande" por pantalla (título comercial o H1 en display, nunca los dos grandes).
3. **Filas antes que tarjetas.** Listas como filas con regla, rejilla editorial sin bordes e índices
   tipográficos. Un contenedor solo cuando es una capa (diálogo, panel, capa inferior) o un bloque con
   función única y nombrada (sección 6.3).
4. **Ilustración con carácter, interfaz sobria.** El gesto torpe y desenfadado está en los dibujos y en
   los títulos redondeados; los controles son píldoras previsibles: **un botón nunca crece ni
   empuja lo que tiene al lado** (5.0b). Las animaciones y los carruseles son bienvenidos (v1.4).
5. **Honestidad visible.** Cada precio con su comprobación; cada estado (sin cifra, antiguo, agotado,
   talla) con texto explícito, nunca solo con color.
6. **Pensado para quien tiene menos soltura.** Texto base de 16 px, letra de alta legibilidad, controles
   de 48 px de alto (mínimo táctil 44), campo antes que sigla, "No lo sé" siempre a mano.
7. **Todo lo que cambia con la marca o con el catálogo es dato.** Identidad en tokens `brand-*`;
   menú, accesos, preguntas del asistente, atributos, filtros, iconos de tipo e ideas de la ruleta se
   alimentan de datos, no de código (R-MARCA, R-MODELO, QA-05).
8. **Movimiento solo como respuesta.** Nada se mueve por su cuenta; lo que se mueve explica un
   cambio y desaparece con "reducir movimiento".

---

## 2. Auditoría de necesidades UX

**Acciones identificadas**
- Principal de salida: "Ver en [tienda]" (una por oferta; la primera oferta comprobada es la
  destacada), "Ver precio y disponibilidad en Amazon".
- Principales de flujo: elegir opción del asistente, "Ver precios y tallas" (resultado), "Ver N
  resultados" (panel de filtros móvil), "Comparar" (bandeja), "Ruleta de regalos", "Ver regalos"
  (temporada), "Suscribirme" (newsletter), "Aceptar" / "Rechazar" cookies.
- Secundarias: Guardar (lista local), Compartir, Comparar (en tarjetas de tipos comparables),
  "Otra idea", "Quitar todos", "Mostrar solo diferencias", "Elegir talla / No sé su talla",
  "Ya lo sé: cambiar la respuesta", "Reintentar", "Deshacer", "Haz tu propia lista", "Añadir a mi
  comparación", "Seguir / Empezar de nuevo".
- Terciarias (enlace): "Volver a…", migas, "Cómo elegimos", "¿El precio no coincide? Avísanos",
  "Plazos de entrega y cambios: consúltalos en la tienda", ayuda de siglas.
- Destructivas: ninguna irreversible para el público (quitar de la lista o del comparador tiene
  deshacer). No se necesita variante "danger" en la web pública.

**Estados que hay que representar** (por componente en la sección 5)
- Precio: comprobado (< 24 h) · comprobado hace > 24 h "puede haber cambiado" · > 7 días (visible, no
  cuenta) · sin cifra ("Precio: consúltalo en Amazon") · agotado · sin ofertas (E6b) · descatalogado
  (E9).
- Talla: No necesita talla · Elige según su edad (solo con fuente) · Hay que saber su talla; talla
  elegida "Mostrando talla 43 · Cambiar"; talla sin stock (E5).
- Carga y error: esqueleto por bloque, E1 por sección con Reintentar, E10 (404).
- Vacíos: E3 (filtros, con recuento por filtro), E4 (búsqueda), E7 (asistente), E11 (pocas opciones),
  E12 (lista/comparador vacíos), sin imagen (E13).
- Confirmaciones: "Guardado en tu lista" (con deshacer, sin caducar), "Enlace copiado", alta
  pendiente de confirmar, contador de resultados, resultado de la ruleta, relajación del asistente.
- Contexto: llegada desde colección/regalo ("Volver a…", modo regalo), vista compartida, navegador
  integrado (U12), bloque de temporada, aviso de plazos (U30).

**Jerarquías necesarias**
- Página editorial: título comercial (opcional) → H1 → Respuesta corta → contenido → FAQ y fecha.
- Listado: H1 → criterio y fecha → filtros/tramos → contador → filas.
- Ficha: Volver a / migas → H1 → etiquetas → Respuesta corta (veredicto) → resumen de ofertas →
  grupos de ofertas → complementos → atributos → "También está en", "Otras versiones".
- Asistente: progreso → pregunta → ayuda → opciones → salidas.
- Capas: una inferior a la vez, con prioridad (U7).

**Interacciones con respuesta visual**: pulsar botón, elegir opción (marca visible antes de avanzar),
activar filtro/chip, guardar (corazón relleno + mensaje), abrir panel o capa, girar la ruleta,
desactivar 2 s el botón de salida ("Abriendo la tienda…", U8), copiar enlace.

---

## 3. Tokens

Todos los valores viven en dos archivos: `tokens/brand.css` (identidad, sustituible) y
`tokens/funcionales.css` (lo que usan los componentes). Ningún componente usa un `brand-*` directo ni
un valor fuera de tokens.

### 3.1 Color

#### Tokens de marca (R-MARCA: el único sitio que se toca si cambia la identidad)

| Token | Valor | Uso |
| --- | --- | --- |
| `brand-ink` | #000000 | Tinta: texto, acción, reglas, contorno de ilustración |
| `brand-paper` | #FFFFFF | Papel: fondo, texto sobre negro |
| `brand-accent-1` | #22B35B | Verde vivo: ilustración y rellenos con texto negro encima |
| `brand-accent-1-ink` | #0A6A30 | Verde para texto o iconos sobre claro |
| `brand-accent-1-tint` | #E6F6EC | Fondo suave verde (banda de temporada, "No necesita talla", opción elegida) |
| `brand-accent-2` | #FF6A13 | Naranja vivo: ilustración y rellenos con texto negro encima |
| `brand-accent-2-ink` | #A63A00 | Naranja para texto: aviso de precio "puede haber cambiado" |
| `brand-accent-2-tint` | #FFEFE5 | Fondo suave naranja ("Hay que saber su talla") |
| `brand-font-display` | Fredoka (pareja A; ver 3.2) | Títulos comerciales y títulos de sección |
| `brand-font-text` | Atkinson Hyperlegible Next (pareja A) | Todo el texto y los controles |
| `brand-logo-*` | Hueco (horizontal, símbolo, monocromo, favicon, OG) | Ver Logo en 5.1 |

#### Tokens funcionales

| Token | Valor (referencia) | Uso |
| --- | --- | --- |
| `color-fondo` | brand-paper | Fondo de página |
| `color-fondo-sutil` | #F3F3F3 | Hueco de imagen, hover de filas, fondo del panel de filtros |
| `color-texto` | brand-ink | Texto principal |
| `color-texto-secundario` | #595959 | Fechas de comprobación, descripciones, migas |
| `color-borde-control` | #767676 | Borde de casillas y de botón desactivado (solo bordes, nunca texto). Los campos llevan borde negro de 2 px (5.0b) |
| `color-separador` | #D6D6D6 | Regla de 1 px entre filas (decorativa) |
| `color-separador-fuerte` | brand-ink | Regla de inicio de sección, de grupo y de accesos |
| `color-accion` / `color-accion-hover` | brand-ink / #1F1F1F | Botón primario |
| `color-sobre-accion` | brand-paper | Texto del botón primario |
| `color-destacado-1` / `-texto` / `-suave` | accent-1 / accent-1-ink / accent-1-tint | Ver tabla de uso |
| `color-destacado-2` / `-texto` / `-suave` | accent-2 / accent-2-ink / accent-2-tint | Ver tabla de uso |
| `color-aviso-texto` | brand-accent-2-ink | "Comprobado hace X días · puede haber cambiado" |
| `color-error` / `color-error-suave` | #B42318 / #FDECEA | Solo errores de formulario y de carga (E1) |
| `color-foco-verde` | #198443 | Sin uso desde v1.3 (se conserva el valor por si se recupera) |
| `color-foco-naranja` | #C84A00 | Foco del botón negro (primario): 4,44:1 sobre negro y 4,73:1 sobre blanco (v1.3) |
| `color-foco` | #000000 (`brand-ink`) | Foco de todo (botones blancos, campos, enlaces, opciones) salvo el botón negro y los campos con error (v1.3) |
| `color-foco-sobre-negro` | alias: `color-foco-naranja` | Foco del botón primario negro |
| `color-campo-foco-error` | #FBF3F2 | Fondo de un campo con error al enfocarlo (rojo muy claro, misma intensidad que los otros fondos de foco); la línea de foco es `color-error` #B42318 (6,01:1 sobre este fondo) |
| `color-campo-foco-verde` | #F3FBF6 | Fondo del buscador y de los campos de filtro al enfocarlos (tinte verde al 50 % con blanco, opaco) |
| `color-campo-foco-naranja` | #FFF7F2 | Fondo de los campos de formulario al enfocarlos (tinte naranja al 50 % con blanco, opaco) |
| Texto de ejemplo (placeholder) | `color-texto-secundario` | Siempre este token, con opacidad 1 (B4); nunca el gris por defecto del navegador |

No hay token de halo: el foco es una sola línea (sin doble raya). No hay token de "éxito" verde: la confirmación se comunica en negro con icono y texto (base
monocroma). Tampoco hay "info" azul: no hay ningún uso nombrado en los flujos.

#### Ratios de contraste (calculados con la fórmula WCAG; script en el anexo A)

| Par (texto o elemento / fondo) | Ratio | AA texto normal (4,5) | AA texto grande y UI (3) | Uso permitido |
| --- | --- | --- | --- | --- |
| #000000 / #FFFFFF | 21,00 | ✅ | ✅ | Todo |
| #FFFFFF / #000000 | 21,00 | ✅ | ✅ | Botón primario, chip activo |
| #000000 / #F3F3F3 | 18,93 | ✅ | ✅ | Texto sobre fondo sutil |
| #1F1F1F / #FFFFFF | 16,48 | ✅ | ✅ | Hover del botón primario (texto blanco sobre #1F1F1F: 16,48) |
| #595959 / #FFFFFF | 7,00 | ✅ | ✅ | Texto secundario |
| #595959 / #F3F3F3 | 6,31 | ✅ | ✅ | Texto secundario sobre fondo sutil |
| #595959 / #E6F6EC | 6,26 | ✅ | ✅ | Texto secundario en banda verde |
| #595959 / #FFEFE5 | 6,25 | ✅ | ✅ | Texto secundario sobre tinte naranja |
| #767676 / #FFFFFF | 4,54 | (✅) | ✅ | Solo borde de control |
| #767676 / #F3F3F3 | 4,09 | ❌ | ✅ | Solo borde de control (nunca texto aquí) |
| #D6D6D6 / #FFFFFF | 1,45 | ❌ | ❌ | Separador decorativo; no delimita nada que haya que identificar |
| #000000 / #22B35B | 7,67 | ✅ | ✅ | Texto negro sobre relleno verde vivo |
| #FFFFFF / #22B35B | 2,74 | ❌ | ❌ | **Prohibido** |
| #22B35B / #FFFFFF | 2,74 | ❌ | ❌ | **Prohibido como texto o icono informativo**; solo ilustración con contorno negro |
| #000000 / #FF6A13 | 7,32 | ✅ | ✅ | Texto negro sobre relleno naranja vivo |
| #FFFFFF / #FF6A13 | 2,87 | ❌ | ❌ | **Prohibido** |
| #FF6A13 / #FFFFFF | 2,87 | ❌ | ❌ | **Prohibido como texto**; solo ilustración y relleno de icono decorativo (corazón guardado lleva además contorno negro) |
| #0A6A30 / #FFFFFF | 6,74 | ✅ | ✅ | Verde para texto |
| #0A6A30 / #F3F3F3 | 6,07 | ✅ | ✅ | |
| #0A6A30 / #E6F6EC | 6,02 | ✅ | ✅ | |
| #FFFFFF / #0A6A30 | 6,74 | ✅ | ✅ | Reservado (sin uso hoy) |
| #A63A00 / #FFFFFF | 6,51 | ✅ | ✅ | Aviso de precio antiguo |
| #A63A00 / #F3F3F3 | 5,87 | ✅ | ✅ | |
| #A63A00 / #FFEFE5 | 5,80 | ✅ | ✅ | |
| #000000 / #E6F6EC | 18,76 | ✅ | ✅ | Banda de temporada, etiqueta "No necesita talla" |
| #000000 / #FFEFE5 | 18,73 | ✅ | ✅ | Etiqueta "Hay que saber su talla" |
| #B42318 / #FFFFFF | 6,57 | ✅ | ✅ | Error |
| #B42318 / #FDECEA | 5,75 | ✅ | ✅ | Error en bloque E1 |
| #22B35B / #E6F6EC | 2,45 | ❌ | ❌ | Solo decorativo (regla de "Respuesta corta" es decorativa: el título "Respuesta corta" lleva la información) |
| #22B35B / #FF6A13 | 1,05 | ❌ | ❌ | **Nunca** distinguen significados; siempre separados por contorno negro |
| #000000 / #F3FBF6 | 19,94 | ✅ | ✅ | Texto escrito en buscador o filtro enfocado |
| #000000 / #FFF7F2 | 19,84 | ✅ | ✅ | Texto escrito en campo de formulario enfocado |
| #595959 / #F3FBF6 | 6,65 | ✅ | ✅ | Texto de ejemplo (placeholder) en buscador enfocado (B4) |
| #595959 / #FFF7F2 | 6,62 | ✅ | ✅ | Texto de ejemplo en formulario enfocado (B4) |
| #757575 / #F3FBF6 y #FFF7F2 | 4,38 / 4,35 | ❌ | ✅ | Gris por defecto de Chrome para el placeholder: **prohibido** (por eso el token, B4) |
| #B42318 / #FFF7F2 | 6,21 | ✅ | ✅ | Error junto a un campo de formulario enfocado |
| Foco verde #198443 / #FFFFFF · #000000 | 4,75 · 4,42 | — | ✅ | Línea de foco sobre la página y junto al relleno del botón primario |
| Foco verde #198443 / #F3FBF6 · #F3F3F3 · #E6F6EC · #FFEFE5 | 4,51 · 4,28 · 4,24 · 4,23 | — | ✅ | Buscador enfocado, fondo sutil, banda de temporada, tinte naranja |
| Foco naranja #C84A00 / #FFFFFF · #000000 | 4,73 · 4,44 | — | ✅ | Campos de formulario |
| Foco naranja #C84A00 / #FFF7F2 · #F3F3F3 · #E6F6EC · #FFEFE5 | 4,47 · 4,27 · 4,23 · 4,22 | — | ✅ | Formulario enfocado o dentro de una capa o banda |
| Foco verde / foco naranja | 1,00 | — | — | Nunca distinguen nada entre sí: solo señalan dónde está el teclado |

Reglas que salen de la tabla:
- Verde y naranja vivos: **nunca** texto, nunca fondo de texto blanco. Con texto negro encima, sí.
- Verde y naranja tienen la misma luminosidad (1,05:1) y se confunden con daltonismo rojo-verde
  (deuteranopía): nunca codifican dos estados distintos; cada estado lleva texto e icono.
- Gris #767676 no se usa para texto (solo bordes); el gris de texto es #595959, también para el
  texto de ejemplo de los campos.
- Foco (v1.3): los píxeles de la línea pasan de blanco (o del fondo) a negro (≥ 19:1), a naranja
  #C84A00 en el botón negro (4,44:1 junto al negro, 4,73:1 sobre blanco) o a rojo #B42318 en campos
  con error (6,57:1 sobre blanco), ≥ 3:1 en todos los fondos permitidos (WCAG 1.4.11 y 2.4.7; también las cifras de 2.4.13, AAA, informativo).
- Modo oscuro: no se diseña al lanzar (sección 13).

### 3.2 Tipografía

#### Parejas propuestas (todas con licencia SIL Open Font License, gratuitas, en Google Fonts)

| Pareja | Títulos (display) | Texto | Por qué | Pesos a cargar | Riesgos |
| --- | --- | --- | --- | --- | --- |
| **A (recomendada)** | **Fredoka** (variable 300-700) | **Atkinson Hyperlegible Next** (variable 200-800, con cursiva) | Fredoka: redonda, gorda, amable y comercial sin ser infantil. Atkinson Hyperlegible Next: diseñada por el Braille Institute para baja visión (distingue 0/O, I/l/1, rn/m): encaja con las personas mayores del escenario X1 y con la letra grande del móvil | Fredoka 600, 700 · Atkinson 400, 700 (+ 400 cursiva) | Fredoka llega a 700 (no 800-900): el "bold" máximo es 700, suficiente a 40-80 px. Atkinson tiene cifras con rasgos muy marcados (cero con barra): comprobar que gusta en precios |
| B | **Baloo 2** (400-800) | **Figtree** (300-900) | Baloo 2 es más pesada y "de cartel"; Figtree, geométrica limpia y muy legible | Baloo 2 700, 800 · Figtree 400, 600 | Baloo 2 se lee más infantil en tamaños grandes; Figtree es menos específica para baja visión |
| C | **Lilita One** (solo 400, ya muy negra) | **Instrument Sans** (400-700, ancho variable) | La más deportiva y de póster; condensada, cabe más en móvil | Lilita One 400 · Instrument Sans 400, 600 | Un solo peso de display; Instrument Sans tiene espaciado apretado en tamaños pequeños |

Requisitos comunes: subconjuntos latin + latin-ext (ñ, ç, l·l del catalán, tildes del gallego y del
euskera; comprobar el punto volado de "l·l" con texto real antes de abrir /ca/, sección 13);
autoalojadas con `next/font` (sin peticiones a Google desde el navegador del usuario; evita ceder la IP
a un tercero); `font-display: swap` con métricas de respaldo ajustadas (`size-adjust`) para no mover la
maquetación; como mucho 4 archivos de fuente en la primera carga.

#### Escala

| Token | Tamaño / interlineado | Fuente y peso | Uso |
| --- | --- | --- | --- |
| `display-lg` | 80 px / 0,95 | display 700 | Título comercial de portada y campañas (≥ 1024 px) |
| `display-md` | 56 px / 0,95 | display 700 | Título comercial en tableta; título comercial de hub en escritorio |
| `display-sm` | 40 px / 0,95 | display 700 | Título comercial en móvil |
| `titulo-lg` | 32 px / 1,1 | display 700 (o texto 700 en H1 de ficha) | H1 sin título comercial (escritorio); H2 de sección en escritorio |
| `titulo-md` | 24 px / 1,15 | display 600-700 o texto 700 | H1 sin título comercial (móvil); H2 de sección en móvil; acceso de portada |
| `titulo-sm` | 20 px / 1,25 | texto 700 | H1 acompañante (con título comercial, móvil); H3 |
| `texto-lg` | 18 px / 1,5 | texto 400/700 | Respuesta corta, nombre de opción del asistente, precio |
| `texto-md` | 16 px / 1,55 | texto 400 / 700 | Texto base y controles (nunca menos de 16 px en campos: evita el zoom de iOS) |
| `texto-sm` | 14 px / 1,45 | texto 400 / 500 | Metadatos: comprobación, migas, etiquetas, aviso de afiliación |

Reglas: medida de línea ≤ 70 caracteres en texto corrido; sin MAYÚSCULAS para etiquetas (se leen
peor y es un tic de plantilla); cifras tabulares en precios; tamaño mínimo de texto público 14 px;
interlineado ≥ 1,5 en párrafos (WCAG 1.4.12 se cumple sin cortar texto si el usuario lo amplía);
todo en rem para respetar el tamaño de letra del sistema.

#### Títulos comerciales y títulos SEO: cómo conviven

- **H1 (SEO)**: uno por página, visible, con la palabra clave principal (03 §7.4). Es texto real,
  nunca imagen, nunca oculto, nunca reducido a tamaño ilegible.
- **Título comercial (display)**: frase de marca o de campaña ("Fútbol sin rodeos.", "Regalos que
  aciertan"). Es un elemento visual: se marca como párrafo (`<p class="display">`), **no** como
  encabezado, para que el árbol de encabezados sea el de SEO y el de accesibilidad a la vez. Se lee
  (no lleva `aria-hidden`): es contenido visible y los lectores de pantalla deben encontrarlo.
- **Orden (decisión del usuario, Q5)**: el H1 de SEO va **arriba como antetítulo** (texto 700,
  `texto-md` en móvil y `titulo-sm` en escritorio, color de texto principal, nunca gris claro ni
  mayúsculas) y el título comercial **debajo**, en grande. El orden del código es el orden visual
  (WCAG 1.3.2): primero el `<h1>`, luego el `<p class="display">`.
- **Una sola voz grande**: si la página no tiene título comercial (fichas, guías, la mayoría de
  colecciones), el H1 toma el estilo display (`titulo-lg`/`titulo-md`, display 700). Si coinciden,
  hay un solo elemento: el H1 con estilo display.
- **Prohibido**: H1 visualmente oculto con texto distinto del visible (engaña a buscadores y lectores);
  dos H1; título comercial dentro de una ilustración (texto en imagen); título comercial que prometa
  algo que la página no cumple ("Las mejores…" sin ranking, precios).
- Dónde hay título comercial: portada, hubs de primer nivel, landings de regalo y bloques de
  temporada. Es un texto en nombre de la marca: **aprobación humana** (CLAUDE.md), con un campo propio
  en el panel (`titulo_comercial`, por idioma), vacío por defecto. **Aprueba el usuario** tanto el
  título comercial como el antetítulo H1 de esas páginas (Q5).

### 3.3 Espaciado (base 4 px)

| Token | Valor | Uso típico |
| --- | --- | --- |
| `esp-1` | 4 px | Separación entre etiquetas apiladas, icono-texto en metadatos |
| `esp-2` | 8 px | Icono y texto en botón; dentro de grupos de etiquetas (6 px se redondea a 8 en código) |
| `esp-3` | 12 px | Entre líneas de una oferta; padding vertical de filas compactas |
| `esp-4` | 16 px | Margen lateral móvil; separación imagen-texto en fila; padding de fila |
| `esp-5` | 20 px | Padding horizontal de campo (buscador, formularios) |
| `esp-6` | 24 px | Padding horizontal de botón (a cada lado; el hueco del icono va aparte, 5.0b); separación entre grupos de ofertas; gutter de rejilla ≥ 640 px |
| `esp-8` | 32 px | Margen lateral escritorio; separación entre bloques de una sección |
| `esp-12` | 48 px | Entre secciones en móvil |
| `esp-16` | 64 px | Entre secciones en escritorio; padding del héroe |
| `esp-24` | 96 px | Antes del pie |

No hay otros valores. `esp-10` (40 px) se elimina respecto al boceto por no tener uso nombrado.

### 3.4 Rejilla y puntos de corte

| Punto | Ancho | Columnas | Gutter | Margen lateral | Notas |
| --- | --- | --- | --- | --- | --- |
| base | 320-639 px | 4 | 16 | 16 | Diseño de referencia: 360-375 px. Sin desplazamiento horizontal a 320 px (WCAG 1.4.10) |
| `md` | 640-1023 px | 8 | 24 | 24 | Rejilla editorial a 3 columnas |
| `lg` | 1024-1279 px | 12 | 24 | 32 | Menú horizontal; tabla de comparador; filtros en columna lateral (3 col) |
| `xl` | ≥ 1280 px | 12 | 24 | auto | Ancho máximo del contenido 1280 px; texto corrido máx. 70 caracteres (≈ 7 columnas) |

Composición: alineación a la izquierda siempre (nada centrado salvo iconos dentro de su hueco). En
escritorio, texto en 7 columnas y medios (ilustración, resumen de ofertas, filtros) en las otras 5.
Los componentes usan consultas de contenedor (`@container`) para cambiar de forma según el espacio
que tienen, no según la pantalla (lo que el boceto ya hace).

### 3.5 Bordes, radios, trazo, elevación y capas

| Token | Valor | Uso |
| --- | --- | --- |
| `borde-fino` | 1 px | Separadores |
| `borde-grueso` | 2 px | Botones, campos (buscador y formularios), inicio de sección, borde superior de capa |
| Línea de foco | `borde-grueso` + sombra de 2 px del mismo color | El borde de 2 px cambia a `color-foco` y se ve de 4 px; sin separación ni halo (una sola línea; 5.0b) |
| `regla-acento` | 6 px | Única regla gruesa: borde izquierdo de "Respuesta corta" |
| `radio-0` | 0 | Imágenes, paneles, capas, filas |
| `radio-boton` | 999 px | Píldora: botones primario y secundario, campos (buscador y formularios), tramos de precio (decisión del usuario, 05-12-2026) |
| `radio-pastilla` | 999 px | Etiquetas de dato (talla, motivo, atributo) y chips de filtro: **sin borde**, solo color de relleno, para distinguirlas de los botones |
| `trazo-ilustracion` | 6 px a 120 px de lienzo (5 % del lado) | Contorno de ilustración; nunca menos de 3 px renderizados |
| `trazo-icono` | Phosphor peso *bold* | Iconos funcionales de línea (4.2) |
| Sombra | ninguna | La separación se hace con reglas y con el fondo sutil |
| `z-capa-inferior` | 20 | Capa inferior única (cookies, bandeja, invitación) |
| `z-desplegable` | 30 | Sugerencias del buscador, ayuda de siglas |
| `z-dialogo` | 40 | Panel de filtros móvil, buscador a pantalla completa, menú móvil |

La cabecera **no** es fija al desplazar: así nunca tapa el elemento con foco (WCAG 2.4.11) y deja la
pantalla al contenido. El buscador está en la cabecera de todas las páginas (UX F6).

### 3.6 Objetivos táctiles

`tactil-min` 44 px (mínimo de cualquier objetivo, también enlaces de migas y "Volver a…" mediante
altura de línea o padding) y `control-alto` 48 px (botones, campos, opciones del asistente ≥ 72 px).
Separación mínima de 8 px entre objetivos adyacentes de menos de 48 px. WCAG 2.5.8 (AA) pide 24 px:
el sistema va más allá a petición del PRE y por la persona X1.

### 3.7 Movimiento

| Token | Valor | Qué se anima |
| --- | --- | --- |
| `dur-instante` | 80 ms | Botón al pulsar (baja 1 px) |
| `dur-rapida` | 120 ms | Cambio de color de botón, chip, opción elegida, fila al pasar el ratón |
| `dur-base` | 200 ms | Icono del botón que entra y texto que se desliza (solo `transform` y `opacity`); flecha de acceso que avanza 4 px; aparición (opacidad) del resultado de la ruleta |
| `dur-lenta` | 320 ms | Capa inferior y panel de filtros que entran desde abajo; menú móvil |
| `dur-ruleta` | 900 ms | Giro de la ruleta (≤ 1 s, CLAUDE.md) |
| `curva-salida` | cubic-bezier(.2,.8,.2,1) | Todo lo que entra o responde |
| `curva-entrada-salida` | cubic-bezier(.45,0,.2,1) | Lo que se va (cierre de capas) |

Reglas:
- Con `prefers-reduced-motion: reduce` todas las duraciones pasan a 0, también `dur-instante` (m8): las
  capas aparecen, la ruleta cambia la idea sin girar, el icono del botón aparece sin deslizarse.
  Ningún contenido depende de ver la animación.
- Animaciones y carruseles bienvenidos (decisión del usuario, v1.4), sobre todo en móvil: entradas al
  hacer scroll, carruseles de productos e ideas, ilustraciones con movimiento. Requisitos AA: todo lo
  que se mueva solo más de 5 s lleva botón de pausa visible (WCAG 2.2.2); nada parpadea más de 3 veces
  por segundo (2.3.1); con "reducir movimiento" se quitan desplazamientos y giros (se mantienen
  fundidos cortos); el carrusel se maneja también con teclado y con botones anterior/siguiente.
- Solo se animan `transform` y `opacity` (y colores en 120 ms): no mueven la maquetación. El icono del
  botón también: nunca se animan `width`, `margin` ni `padding` (m8).
- El avance del asistente espera 250 ms tras el toque para que se vea la opción marcada (U16); con
  reducir movimiento, también (es tiempo de lectura, no animación).

---

## 4. Ilustración e iconografía

### 4.1 Dirección de ilustración (lenguaje propio)

Rasgos de la dirección (tomados como rasgos generales de la referencia citada, nunca de obras
concretas): formas planas, contorno negro grueso y algo torpe, objetos del fútbol convertidos en
personajes deformados y de buen humor (un balón con ojos desiguales y patas cortas, una bota con
sonrisa), tramas en lugar de sombras. El lenguaje propio de {marca} lo fijan estas reglas:

| Regla | Detalle |
| --- | --- |
| Trazo | Contorno siempre negro, 6 px a 120 px (5 % del lado), extremos y uniones redondeados; líneas con ligera irregularidad (no compás ni regla perfecta); nunca contorno de color |
| Paleta | Cuatro tintas y nada más: negro, blanco, verde vivo (#22B35B), naranja vivo (#FF6A13). Sin degradados, sin transparencias de color, sin sombras, sin 3D |
| Tramas | Como mucho una por ilustración: rayas a 35° o puntos, siempre en negro, con densidad fija (rayas cada 9 px, puntos de 3,6 px). Sirven para volumen o para separar zonas del mismo color |
| Personajes | Objetos del fútbol con cara (ojos asimétricos, boca de una línea), proporciones exageradas (cabeza grande, patas cortas). Sin personas realistas, **sin menores identificables**, sin jugadores reales caricaturizados (derechos de imagen), sin escudos ni logos de clubes, marcas o competiciones |
| Composición | Figura grande que se sale un poco de su hueco, sobre mancha de color de forma irregular; mucho blanco alrededor |
| Texto | Ninguna ilustración lleva texto dentro (accesibilidad, traducción a otros idiomas) |
| Originalidad | Ninguna ilustración copia, calca ni imita una obra, mural o personaje de terceros; si se usan herramientas de generación, el resultado se redibuja y se revisa con este criterio (pregunta Q4) |
| Formato | SVG optimizado (SVGO), `viewBox` cuadrado de 120 para iconos de tipo y libre para cabeceras; icono ≤ 6 KB, cabecera ≤ 25 KB; en el HTML como `<symbol>` de un sprite para no repetir |

**Qué se ilustra**

| Uso | Tamaño | Notas |
| --- | --- | --- |
| Icono de tipo de producto | 48-120 px | Uno por tipo (dato del tipo, R-MODELO 8). Tipo nuevo sin dibujo → hereda el del tipo padre (cascada, sección 8) |
| Sustituto de foto de producto (E13) | Hueco 1:1 de la imagen | Icono del tipo centrado sobre `color-fondo-sutil`, a 70 % del hueco. Nunca texto "sin imagen". `alt=""` porque el nombre ya está en texto |
| Cabeceras de hub, landing de regalo y temporada | 160-420 px | Una por página como mucho |
| Estados vacíos y de error (E3, E4, E7, E10, E12) | 96-160 px | Siempre acompañada del texto del estado; decorativa |
| Ruleta | 96 px | Rueda con sectores verde, naranja, blanco y trama |
| Guías | ancho del texto | Dibujos explicativos (cómo reconocer el campo, cómo medir el pie). Si transmiten información, llevan texto equivalente al lado o `alt` completo |
| Opciones del asistente (campo) | 48 px | Ayudan a reconocer, nunca sustituyen la palabra |
| Plantilla de imagen OG | 1200 × 630 | Título + icono del tipo + logo, sin precios (03 §7.4) |

Accesibilidad: ilustración decorativa con `aria-hidden="true"` o `alt=""`; informativa con `alt` o texto
adyacente. Contraste de partes informativas (p. ej. trazos de un diagrama de guía) ≥ 3:1: el contorno
negro lo garantiza; el color nunca es la única pista.

### 4.2 Iconos funcionales (interfaz)

Conjunto: **Phosphor** (licencia MIT), peso *bold*, `currentColor` (decisión del usuario,
05-12-2026; comparativa en `06-iconos-comparativa.html`). Lista cerrada: buscar, menú, cerrar, volver
(chevron), flecha, salida a otra pestaña, carrito, rueda dentada (ajustes), regalo, reloj (comprobado),
aviso (triángulo), corazón (guardar), compartir, comparar, filtro, check, regla (talla), información,
recargar. Icono suelto (sin texto) solo en buscar, menú, cerrar y guardar, siempre con nombre
accesible; el resto acompaña a un texto y lleva `aria-hidden="true"`.

**Dos formas de pintarlo**
- **Solo línea negra**: en botones (icono de 20 px), en tamaños pequeños y en cualquier icono de
  interfaz que acompañe a un texto. Nunca de color.
- **Tritono por piezas** (iconos grandes fuera de botones: categorías, estados, guías): cada pieza
  cerrada del dibujo es un relleno.
  - La pieza mayor, o la única, siempre en **blanco**.
  - Solo las piezas pequeñas llevan **naranja o verde**, como máximo tres; cada color siempre
    encerrado por línea negra (nunca verde tocando naranja: 1,05:1 entre sí).
  - Nunca diagonales; mejor poco color que todo coloreado: varios iconos se quedan solo en línea, a
    propósito.
  - El reparto de color se calcula automáticamente (algoritmo del boceto) y en los iconos importantes
    (por ejemplo el regalo) se revisa a mano en la fase de ilustraciones (PENDIENTES 11).
  - El color nunca es la única pista: el icono va con texto o es decorativo.

---

## 5. Componentes

Formato de cada ficha: propósito · anatomía · variantes · estados · accesibilidad · contenido. Los
tokens se citan por nombre. Los textos son los aprobados en 02/04 o propuestas marcadas.

### 5.0 Contrato de datos (QA-05, R-MODELO)

Los componentes marcados **[datos]** no tienen textos ni listas fijas: reciben la definición del tipo.

```ts
type TipoTalla = 'no_necesita' | 'segun_edad' | 'hay_que_saber';

interface DefinicionTipo {
  id: string;                         // 'calzado.botas'
  padre?: string;                     // 'calzado'
  nombre: { singular: string; plural: string };   // por idioma, desde la tabla de textos
  icono: IdIlustracion;               // si falta, el del padre
  tipoTallaPorDefecto: TipoTalla;     // el producto puede sobreescribirlo
  comparable: boolean;                // muestra "Comparar" en sus filas
  atributos: DefinicionAtributo[];
}

interface DefinicionAtributo {
  clave: string;                      // 'superficie'
  etiqueta: string;                   // 'Tipo de campo'
  tipoValor: 'enum' | 'numero' | 'booleano' | 'texto';
  valores?: { valor: string; etiqueta: string; sigla?: string; ayuda?: string }[];
  //          'AG'          'Césped artificial'  'AG'          'Hierba de plástico…'
  unidad?: string;
  filtra: boolean; compara: boolean; enFila: boolean;   // dónde aparece
  exigeFuente: boolean;               // sin fuente → no se muestra
  presentacionFiltro?: 'lista' | 'botones' | 'rango';
  orden: number;
}
```

Reglas: el valor se muestra siempre como "etiqueta (sigla)" (campo antes que sigla: "Césped
artificial (AG)"); un atributo sin dato no se pinta en la ficha y en el comparador dice "Sin dato";
`exigeFuente` sin fuente = no existe para la interfaz. Menú, accesos de portada, preguntas del
asistente, sinónimos e ideas de la ruleta son también datos (configuración editable en el panel).

### 5.0b Primitivas

**Regla de los botones: no empujan** (usuario, 05-12-2026; acotada en v1.4)
- Un botón nunca cambia de tamaño al pasar el ratón, enfocarlo o mostrar su icono, y nunca empuja lo
  que tiene al lado: el hueco del icono está reservado desde el principio. La regla se refiere solo a
  esto; el resto de la página puede animarse y moverse (v1.4: el usuario aclara que nunca pidió una
  regla general).
- Las reservas se hacen con **altura mínima** (`min-height` en `rem` o `em`), nunca con `height` fija
  en un elemento con texto, ni con `overflow:hidden`, `white-space:nowrap` o puntos suspensivos (M3).
- Excepción (Q2 del paso 7 = A): con la letra ampliada, zoom o pantalla muy estrecha, el texto del
  botón puede partir línea para no quedar cortado (WCAG 1.4.4, 1.4.10, 1.4.12).

**Foco** (v1.3: el usuario cambió la decisión de Q1 del paso 7; el verde y el naranja se
confundían con los estados de éxito y de aviso)
- **Una sola línea**, sin separación ni doble raya. En botones y campos: el borde de 2 px pasa a
  `color-foco` y una sombra de 2 px del mismo color lo engrosa a 4 px (`box-shadow`, no mueve nada).
- **Color**: negro (`color-foco`) en todo. Dos excepciones: el botón negro (primario), donde la
  línea es naranja `color-foco-sobre-negro` (#C84A00) para que se vea junto al relleno negro; y el
  campo con error, donde la línea es roja `color-error` (#B42318) y el fondo rojo muy claro
  `color-campo-foco-error` (#FBF3F2).
- **Enlaces, opciones del asistente, botones de icono y elementos con `tabindex="-1"`** (nombre de la
  idea de la ruleta, H1 de la pregunta): contorno de 3 px de `color-foco` separado 2 px, sin halo
  (sigue siendo una sola línea).
- **Contraste alto forzado (M1)**: nunca `outline:none`; en su lugar `outline:2px solid transparent`
  (no se ve en modo normal y el sistema lo pinta en el modo de contraste alto de Windows). Los estados
  que eran sombra (opción elegida) se hacen con borde.
- **Contenedores con desplazamiento (M2)**: todo contenedor con `overflow` distinto de `visible`
  (panel de filtros, capa inferior, menú y buscador a pantalla completa, tablas desplazables) deja al
  menos 4 px libres alrededor de botones y campos, para que la línea de foco no se recorte (o
  `overflow-clip-margin:4px` donde baste).
- Solo con teclado: `:focus-visible`. Ratón y dedo no muestran la línea.

**Botón**
- Variantes: **primario** (fondo negro, texto blanco, borde 2 px negro), **secundario** (fondo blanco,
  borde 2 px negro, texto negro), **enlace** (texto 600 subrayado, sin caja, 44 px de alto). Sin
  variante "peligro" en la web pública.
- Forma: **píldora** (`radio-boton`), 48 px de alto mínimo (`control-alto`), texto `texto-md` 600,
  padding `esp-2` arriba y abajo (si el texto parte línea no toca el borde) y `esp-6` a los lados.
  Ancho completo en móvil cuando es la acción del bloque.
- **Icono a la derecha** según el contexto (flecha, salida a otra pestaña, carrito, rueda dentada,
  regalo…), Phosphor en línea negra de 20 px. Hueco **siempre reservado** de 28 px (`esp-2` + 20 px) a
  la derecha del texto: el ancho del botón no cambia nunca.
  - En reposo (con ratón): el icono no se ve (opacidad 0, desplazado 8 px a la izquierda) y el texto
    está desplazado 14 px a la derecha, centrado en el botón.
  - Al pasar el ratón o enfocar con el teclado: el texto se desliza a su sitio y el icono entra por la
    derecha (`dur-base`, solo `transform` y `opacity`, m8).
  - Sin ratón (`hover: none`, móvil y tableta): el icono se ve siempre y el texto ya está en su sitio.
  - Botón sin icono: mismo padding, sin hueco; tampoco cambia de tamaño.
- Estados: normal · hover (primario #1F1F1F; secundario fondo #F3F3F3; icono que entra) · pulsado
  (baja 1 px, `dur-instante`) · foco (línea verde de 4 px, ver Foco) · desactivado (solo mientras
  procesa: `aria-disabled="true"`, texto que dice qué pasa, p. ej. "Enviando…", "Abriendo la tienda…";
  nunca desactivado sin explicación; con tokens, no con opacidad: fondo `color-fondo`, texto
  `color-texto-secundario` 7:1, borde `color-borde-control`, m5) · cargando (como desactivado, con el
  texto del proceso). Si un estado cambia el texto, el botón conserva su ancho (ancho completo o ancho
  reservado para el texto más largo).
- Nombre accesible: el texto visible; el icono con `aria-hidden="true"`. Texto: verbo + objeto, igual
  en todo el flujo ("Ver en [tienda]", "Ver precios y tallas"); nunca "→" añadido al texto.

**Campo** (buscador, filtros con texto, formularios)
- Forma: **píldora** como los botones (`radio-boton`), borde de 2 px `color-texto`, 48 px de alto
  mínimo (`min-height`, nunca `height` fija), padding horizontal `esp-5`, texto `texto-md` (nunca menos
  de 16 px: evita el zoom de iOS).
- Al enfocar: fondo `color-campo-foco-verde` (#F3FBF6) en buscar y filtrar, `color-campo-foco-naranja`
  (#FFF7F2) en formularios; borde y línea de foco del mismo contexto (verde o naranja), una sola línea.
- Etiqueta visible encima (texto 700 `texto-sm`), asociada con `for`/`id` o envolviendo el campo. En el
  buscador de cabecera la etiqueta es solo para lectores ("Buscar en {marca}", B3), pero siempre
  asociada. El texto de ejemplo (placeholder) es corto, en `color-texto-secundario` con opacidad 1 (B4)
  y **nunca** sustituye a la etiqueta.
- Error: borde `color-error`, icono y texto debajo en `color-error` (`aria-invalid="true"` y
  `aria-describedby` al texto). Al enfocar un campo con error, la línea es la de foco del contexto (una
  sola línea, m2); el error lo siguen diciendo el icono y el texto. El hueco del mensaje se reserva
  (`min-height:1.5em`).

**Etiqueta (pastilla de dato)**: `radio-pastilla`, **sin borde, solo relleno** (lo que la distingue del
botón, que lleva borde o fondo negro), `texto-sm` 500, padding 4 × 10 px; **puede partir línea** si el
texto crece o la columna es estrecha (`white-space:normal`, B1). Variantes en Etiqueta de talla, motivo y
chip. No es interactiva salvo los chips de filtro activo (botones de 44 px de alto).

**Enlace**: subrayado de 1 px con separación 0,2 em, 2 px al pasar el ratón; mismo color que el texto.
Enlace suelto (fuera de una frase, p. ej. "Cómo elegimos" en la cabecera de sección) con
`min-height` de `tactil-min` (m3).

**Región de estado**: `role="status"` (educada), presente y vacía en el HTML desde el principio, donde
se escribe el texto cuando algo cambia sin mover el foco (M4). Los usos se indican en cada componente.

### 5.1 Estructura y navegación

**Logo (hueco de marca)** — R-MARCA 4
- Propósito: identificar la web sin depender del nombre ni de su longitud.
- Anatomía: símbolo (provisional por probar, Q7: el dibujo de la portada "Fútbol sin rodeos.", balón
  sonriente con botas sobre fondo naranja. Dos versiones: **grande** con el fondo naranja
  (`06-logo-provisional.svg`) y **pequeña** solo el balón con sus patitas, sin fondo
  (`06-logo-provisional-pequeno.svg`, 37 × 44 px en cabecera, también icono y favicon), dibujado
  aparte con menos detalle para que el trazo tenga el mismo grosor que el texto en negrita (nunca
  la versión grande reducida, que deja la línea fina); archivo `docs/pipeline/06-logo-provisional.svg`) + nombre en `brand-font-display` 700 (`titulo-sm`
  móvil, `titulo-md` escritorio). Variantes desde configuración: horizontal, solo símbolo, monocromo,
  favicon, OG.
- Reglas: zona de respeto = 0,5 × alto del símbolo; el nombre parte en dos líneas si no cabe (probado
  con "CyP" y con un nombre de 45 caracteres en el boceto: botón "Probar otro nombre de marca"); el
  símbolo es un hueco configurable. A 16 px (favicon) comprobar en implementación que se lee.
- Accesibilidad (B2): enlace a la portada **sin** `aria-label`; el nombre sale del texto visible más
  un texto oculto: `<a href="/"><svg aria-hidden="true">…</svg><span>{marca}</span><span class="sr">,
  inicio</span></a>`. Nombre accesible "{marca}, inicio": empieza por lo que se ve (control por voz,
  WCAG 2.5.3) y cambia solo al cambiar la marca en la configuración (comprobado en el boceto con el
  botón "Probar otro nombre de marca").

**Cabecera**
- Anatomía: logo (versión pequeña: solo el balón con sus patitas, 37 × 44 px, + nombre) · buscador
  (móvil: debajo, ancho completo; escritorio: en la misma fila) · botón Menú (móvil) · menú horizontal
  (≥ 1024 px). Regla inferior de 1 px negra.
- Estados: normal; buscador abierto a pantalla completa en móvil (diálogo).
- No es fija al desplazar (3.5). Sin selector de idioma hasta abrir otro idioma (D19).

**Menú** [datos]
- Contenido desde la configuración del menú (aprobado: Regalos · Botas · Fútbol sala · Balones ·
  Guantes de portero · Espinilleras · Camisetas · Entrenador y árbitro · Guías; "Más" si hay más
  de 9).
- Móvil: diálogo a pantalla completa (Radix Dialog), lista tipográfica `titulo-md` con reglas de 1 px,
  subniveles como desplegables (botón con `aria-expanded`), cierre con Escape y botón "Cerrar"; el foco
  vuelve al botón Menú.
- Escritorio: enlaces `texto-sm` 500 de 44 px de alto; subniveles con desplegable de navegación
  (patrón de "disclosure navigation", no `role="menu"`: es navegación, no una aplicación).
- Estado actual: `aria-current="page"` y subrayado de 2 px.

**Pie**
- Anatomía: regla superior negra de 2 px; columnas tipográficas (Regalos, Productos, Guías, Sobre
  nosotros: "Cómo elegimos", legales, afiliación, autenticidad de camisetas), aviso de afiliación
  corto, frase de Amazon (desde la configuración legal), firma "Equipo {marca}", "Configurar
  cookies". Nada de nubes de enlaces (03 §7.7 punto 8).

**Migas de pan**
- `nav aria-label="Migas de pan"` + `ol`; separador "/" decorativo; último elemento con
  `aria-current="page"`. Siempre la categoría principal (D3). `texto-sm`, #595959, objetivos de 44 px.

**Volver a…** (U5)
- Propósito: devolver al origen sin tocar migas ni canónica.
- Anatomía: chevron + "Volver a {H1 de origen}", enlace subrayado 600, encima de las migas.
- Estados: visible solo con origen interno conocido (estado de navegación del cliente); oculto al
  entrar desde Google. Conserva los filtros del origen.

**Accesos de portada** [datos] (D1)
- Anatomía: tres filas (móvil) o tres columnas separadas por reglas (escritorio), cada una con icono
  de tipo, título `titulo-md`/`titulo-lg` display 600, línea de ayuda `texto-sm`, flecha. Toda la fila
  es el enlace.
- Orden fijo: Para mi hijo o hija · Para regalar · Para mí. No son tarjetas: no hay caja ni sombra.

**Bloque de temporada** [datos] (02 §3.3)
- Banda a ancho de contenido con `color-destacado-1-suave`, reglas negras arriba y abajo,
  ilustración, título display, una frase y un botón primario. Una por página. Sin contenido → no se
  muestra. De noviembre al 6 de enero y en comunión incluye el aviso de plazos (U30) como texto.

### 5.2 Texto editorial

**Título comercial** — ver 3.2. `<p class="display">`, un máximo por página.

**H1** — ver 3.2. Estilo según haya o no título comercial.

**Respuesta corta**
- Anatomía: regla izquierda de 6 px `color-destacado-1` (decorativa) + subtítulo "Respuesta corta"
  (texto 700, `texto-md`, es un H2) + 1-3 frases `texto-lg`. Sin fondo ni caja.
- Contenido: aprobado por humano; nunca precios. Aparece en hubs, subcategorías, guías, fichas
  (veredicto) y colecciones (criterio).

**Fecha de actualización y firma**: "Actualizado el dd/mm/aaaa · Equipo {marca}" en `texto-sm`
secundario, con `<time>`.

**Preguntas frecuentes**: `details`/`summary` nativos con reglas de 1 px, pregunta en texto 700, icono
+ / − ; todas visibles en el HTML (03 §7.6, nunca FAQ ocultas).

**Tabla de datos** (guías de talla, medidas): `table` con `caption`, `th scope`, filas con regla de
1 px; en móvil, si no cabe, contenedor con desplazamiento horizontal propio, foco y nombre accesible
("Tabla de tallas, desliza para ver más"), o la forma apilada del comparador.

**Ayuda de sigla** (F1 paso 3)
- Botón de texto "¿Qué es AG?" que despliega una frase en línea (disclosure, no ventana flotante),
  con enlace a la guía. No depende de pasar el ratón.

### 5.3 Producto

**Imagen de producto**
- Hueco 1:1, fondo `color-fondo-sutil`, imagen del feed o de Amazon con `object-fit: contain` (nunca
  recortada), dimensiones fijas para no mover la página. `alt` = marca, modelo, versión (A-15). Sin
  imagen → icono del tipo (4.1).

**Etiqueta de talla** [datos] (E-09, U3)
| Valor | Texto | Estilo | Icono |
| --- | --- | --- | --- |
| `no_necesita` | No necesita talla | Pastilla, fondo `destacado-1-suave`, texto negro, sin contorno | check |
| `segun_edad` | Elige según su edad | Pastilla, fondo `fondo-sutil` (#F3F3F3), texto negro, sin contorno | regla | 
| `hay_que_saber` | Hay que saber su talla | Pastilla, fondo `destacado-2-suave`, texto negro, sin contorno | regla |
- Solo se muestra "Elige según su edad" si el tipo o producto tiene fuente aprobada (balones: RFEF o
  territorial); sin fuente, "Hay que saber su talla" con enlace a la guía (QA-29). Texto siempre
  visible; el color es redundante.

**Etiqueta de motivo y chip de atributo** [datos]
- Pastilla sin contorno sobre `color-fondo-sutil`, `texto-sm` 500. Motivo: frase de 2-5 palabras
  ("Sin cordones"). Atributo: "etiqueta (sigla)".

**Fila de producto** (forma principal de listar) [datos]
- Anatomía (móvil): imagen 88 px · nombre (texto 700, enlace que cubre la fila) · motivo ·
  etiquetas (talla, atributos con `enFila`) · precio + comprobación · Guardar (corazón, 44 px) ·
  Comparar (solo tipos `comparable`, no en regalos, U25). Escritorio: imagen 120 px, precio en columna
  derecha alineado a la derecha.
- Rejilla (B1): Guardar tiene **su propia columna** de `tactil-min` (44 px) a la derecha, siempre
  reservada: nunca se superpone al nombre ni a las etiquetas. Móvil: `88px minmax(0,1fr) 44px`
  (precio debajo, en las columnas 2 y 3); escritorio: `120px minmax(0,1fr) 240px 44px`. Hijos con
  `min-width:0`; nombre y motivo con `overflow-wrap:break-word` y `hyphens:auto` (palabras largas a
  320 px); etiquetas que parten línea.
- Variantes: **normal**; **numerada** (solo listas con orden editorial real, "Las N mejores…": número
  en display 700 `titulo-lg` a la izquierda); **compacta** (sugerencias del buscador, bandeja: imagen
  48 px, nombre y "desde").
- Estados: precio comprobado · antiguo (> 24 h, aviso naranja) · sin cifra ("Precio: consúltalo en
  Amazon") · agotado en todas (no aparece en listas: sale de colecciones, E6b) · sin imagen · guardado
  · en comparación · esqueleto.
- Accesibilidad: un único enlace por fila (el nombre) con el área extendida; Guardar y Comparar son
  botones independientes por encima del área del enlace (`aria-pressed`), con nombre que empieza por
  su texto o acción e incluye el producto ("Guardar en mi lista: {producto}", "Comparar: {producto}"). Lista con
  `ul`/`ol`.

**Tesela de rejilla editorial** (alternativa a la fila)
- Para ideas de regalo, "Otras versiones", alternativas y "Si no sabes cuál elegir" en escritorio:
  rejilla de 2 columnas (móvil) a 4 (escritorio), **sin borde ni fondo**: imagen 1:1 sobre fondo sutil,
  nombre, motivo, etiqueta de talla y precio debajo, separadas por espacio (`esp-8`).

**Lista de atributos** [datos]
- Lista de definición (`dl`) en dos columnas con reglas de 1 px: etiqueta (secundario) / valor
  (texto). Orden y visibilidad desde `DefinicionAtributo`. Atributo con fuente → enlace "Fuente" al
  lado.

**Selector de talla**
- Botones en rejilla (`role="radiogroup"` con radios estilizados, 48 px) con las tallas que trae el
  feed; "No sé su talla" **siempre visible** al lado (U15), abre la guía de talla en panel lateral
  (Radix Dialog no modal en escritorio, a pantalla completa en móvil). Tras elegir: "Mostrando ofertas
  en talla 43 · Cambiar" (el texto "Mostrando…" es una región de estado, M4). Sin talla por oferta en el feed: aviso "Comprueba la talla en la tienda".
  Talla sin stock (E5): mensaje (en la región de estado) + tallas cercanas disponibles + "Ver todas
  las ofertas sin filtrar por talla".

**Precio y comprobación** (una sola regla de precio válido)
| Estado | Cómo se ve | Texto |
| --- | --- | --- |
| Comprobado ≤ 24 h | Cifra `texto-lg` 700 + reloj + secundario | "Comprobado hoy a las 9:40" / "ayer a las 18:10" |
| > 24 h y ≤ 7 días | Cifra igual + triángulo + `color-aviso-texto` 500 | "Comprobado hace 3 días · puede haber cambiado" |
| > 7 días | Igual que el anterior, pero solo en su fila de la tabla; no cuenta para "desde" ni listas | idem |
| Sin cifra (Amazon sin API) | Texto `texto-md` 500 en lugar de la cifra | "Precio: consúltalo en Amazon" |
| "Desde" | "Desde 24,99 € en 3 tiendas" | calculado solo con precios válidos |
- La fecha viaja absoluta (`<time datetime>`) y el texto relativo se calcula en el dispositivo; sin
  JavaScript, fecha absoluta (A-11, U8). El aviso nunca es más grande que la cifra (02 §6.4).

### 5.4 Ofertas

**Bloque de ofertas** (U6, U1, U4, U17, U18, U24)
- Anatomía, en este orden: complementos ("Con estas botas suele hacer falta…") y "¿Te ha ayudado?"
  **antes** del bloque (U18) · resumen "Desde X € en N tiendas · Mostrando talla 43 · Cambiar" con
  regla superior de 2 px · grupos con título y regla negra:
  1. "Precios comprobados" (≤ 7 días) por precio; a igual precio, la más reciente.
  2. "Precios sin comprobar recientemente" + motivo "No cuentan para el 'desde' ni para las listas por
     precio."
  3. "Sin precio en nuestra web" + motivo "Amazon no nos deja mostrar su precio actualizado todavía.
     Míralo en su web."
  4. "Agotado".
  · aviso de afiliación en una línea ("Si compras desde estos enlaces, la tienda nos paga una pequeña
  comisión. A ti no te cuesta más. Cómo elegimos") · "¿El precio no coincide? Avísanos" **una vez**
  (abre un pequeño formulario con selector de tienda) · "Plazos de entrega y cambios: consúltalos en la
  tienda".
- Grupo vacío → no se pinta. Estructura de lista (`ul`) en móvil y escritorio (A-10).

**Oferta** (fila apilada; en escritorio la misma fila a 3 columnas)
- Línea 1: tienda (700) y precio. Línea 2: disponibilidad y envío ("Envío: míralo en la tienda").
  Línea 3: comprobación. Botón "Ver en [tienda]" a todo el ancho en móvil.
- Variantes del botón: la **primera** oferta comprobada lleva botón primario negro; el resto, botón
  secundario (contorno). Así hay una acción principal por bloque.
- Estados: comprobada · antigua · sin cifra (botón "Ver precio y disponibilidad en Amazon") · agotada
  (texto secundario #595959, que cumple 7:1; sin botón; "Agotado (comprobado hoy a las 7:15)";
  nunca opacidad que baje el contraste, A-8) · abriendo (botón desactivado 2 s con "Abriendo la
  tienda…", el clic cuenta una vez, U8; el texto se anuncia en una región de estado del bloque de
  ofertas, M4; el botón de ancho completo no cambia de tamaño).
- Accesibilidad: enlace con `rel="sponsored nofollow"`, `target="_blank"` y texto oculto "(se abre en
  otra pestaña)" + icono de salida.

**Ficha sin ofertas** (E6b) y **descatalogada** (E9): bloque de estado con ilustración pequeña y el
texto de U24 ("Ahora no lo encontramos disponible en las tiendas que seguimos (comprobado hoy a las
9:40). Puede estar en otras." / "Este modelo ya no se vende en las tiendas que seguimos."), seguido de
alternativas en rejilla editorial (orden de U24).

### 5.5 Listados y filtros

**Tramos de precio de regalo** (F2, U27)
- Grupo de botones de alternancia (Radix Toggle Group, uno activo o ninguno) con rótulos "Hasta 10 €
  · Entre 10 y 20 € · Entre 20 y 40 € · Entre 40 y 70 € · Más de 70 €". Primer control de la landing.
  Píldoras de 48 px (`radio-boton`) con borde de 2 px; activo = fondo negro, texto blanco; foco verde.

**Grupo de filtro** [datos]
- Una sección por atributo con `filtra: true`, en el orden del tipo. Presentación: casillas (lista),
  botones de alternancia (pocos valores) o rango (precio). Cada valor con su recuento "(12)"; valores
  con 0 resultados se muestran desactivados con el 0 visible (no desaparecen sin explicación).
- Dentro de un `form` GET (funciona sin JavaScript, U26); con JavaScript, la URL se sustituye sin
  crear entradas de historial (E-18).

**Panel de filtros (móvil)** (U8)
- Botón "Filtrar (2)" → diálogo a pantalla completa (Radix Dialog): grupos, pie fijo con "Quitar
  todos" y botón primario "Ver 12 resultados" (el número se actualiza y se anuncia). El pie va **fuera**
  de la zona que se desplaza (diálogo en columna: cuerpo con `overflow:auto; flex:1`, pie con
  `flex:none`), así nunca tapa el elemento con foco (M5, WCAG 2.4.11); el cuerpo deja 4 px libres
  alrededor de los controles (M2). En escritorio,
  columna lateral con aplicación inmediata.

**Chips de filtros activos**
- Pastillas negras con texto blanco y "×" (son botones de 44 px de alto; foco verde), nombre accesible
  "Quitar filtro: Césped artificial", más "Quitar todos". Encima de la lista.

**Contador de resultados**: "12 botas" en `texto-sm` 700, región `role="status"` (A-3).

**Coincidencia con colección**: línea "Ver la selección: Botas por menos de 30 €" con enlace, cuando
los filtros coinciden con una colección indexable (02 §3.4).

**Paginación**: "Ver más" no infinito + enlaces de página rastreables (03 §7.2); el foco va al primer
producto nuevo.

### 5.6 Buscador (F6, A-4, U22)

- Forma: campo en píldora (5.0b, Campo) con icono de buscar a la izquierda (decorativo); al enfocarlo,
  fondo `color-campo-foco-verde` y línea de foco verde. Alto mínimo 48 px, nunca fijo (M3).
- Etiqueta asociada en todas sus instancias (B3): `<label for="buscar-cab" class="sr">Buscar en
  {marca}</label><input id="buscar-cab" type="search">`, un `id` distinto por instancia; en el combobox
  de Ariakit, con su componente de etiqueta (comprobar en el paso 10). Texto de ejemplo corto que cabe
  a 320 px con el icono: "Busca botas, balones…".
- Patrón combobox con lista agrupada (Páginas · Productos · Guías), término resaltado en 700, fila
  compacta con "desde" en productos. Desde 2 caracteres y 300 ms. Navegable con flechas, Enter, Escape.
- Móvil: al enfocar se abre a pantalla completa (diálogo) con búsquedas populares [datos].
- Estados: vacío (populares) · cargando (indicador dentro del campo, sin bloquear) · resultados ·
  solo un grupo · error de red (la lista desaparece y Enter sigue funcionando) · sin resultados (E4).
- "¿Qué buscas?" para términos ambiguos (U22): dos botones grandes encima de los resultados
  ("Zapatillas de fútbol sala" / "Botas multitacos").
- Recuento de sugerencias anunciado ("5 sugerencias").

### 5.7 Asistente (F5 + 04 U2, U13-U16 aprobados)

**Pregunta del asistente** [datos: `DefinicionAsistente`]
- Anatomía: "Volver" y "Salir" · progreso en 4 segmentos (decorativo, `aria-hidden`) + texto "Pregunta
  2 de 4" · pregunta como H1 en display 700 `titulo-lg` · ayuda en secundario · opciones · mensaje de
  estado.
- **Opción**: botón (`aria-pressed`) a todo el ancho, ≥ 72 px, regla de 1 px entre opciones, icono
  ilustrado de 48 px opcional, título `texto-lg` 700 y ayuda `texto-sm`. Elegida: fondo
  `destacado-1-suave` + barra negra de 4 px a la izquierda + estado accesible. La barra es un **borde**
  izquierdo de 4 px, transparente en las no elegidas (se ve en contraste alto y no mueve nada, M1). Activar = elegir y
  avanzar a los 250 ms (A-2: son botones, no radios que cambian de pantalla al seleccionarlos).
- **Salidas** ("Juega en varios", "No lo sé", "No lo sé / me da igual"): misma altura y área, peso
  500, sin icono; nunca escondidas.
- Al cambiar de pregunta, el foco va al H1 de la nueva pregunta (`tabindex="-1"` y
  `aria-describedby` al texto "Pregunta 2 de 4", para que el progreso se oiga al llegar, m7). El aviso
  "Has elegido…" va en la región de estado del asistente.
- **Retomar** (02 §6.5): aviso en línea "¿Seguir donde lo dejaste?" con "Seguir" (primario) y
  "Empezar de nuevo".

**Resultado del asistente**
- Resumen editable de respuestas (lista de 4 filas "Quién juega: Un niño o una niña · Cambiar").
- 3 filas de producto con motivo ligado a las respuestas y botón primario "Ver precios y tallas".
- **Relajación**: aviso general arriba, en región de estado (M4) ("Hasta 30 € solo hay 1; te mostramos 2 más hasta 50 €") **y**
  aviso en la fila afectada en `color-aviso-texto` con icono ("Tiene cordones: no hemos encontrado
  sin cordones hasta 50 €") (U15).
- "Compartir" y "Guardar".

**Resultado "No lo sé"** (U2 aprobado)
- Bloque "Antes de elegir: ¿en qué campo juega?" con las 3 pistas, ilustraciones de campo y botón
  "Ya lo sé: cambiar la respuesta".
- Una sección por campo en orden fijo (Césped artificial · Hierba natural · Tierra · Pista o
  pabellón), cada una con H2 "Para césped artificial (AG)" y 1 fila; botón "Para césped artificial:
  ver precios".
- Al final: "Guardar las 4 y decidir cuando lo sepas" y "Compartir".
- Variante **"Juega en varios"**: primera sección "Para varios campos" (suelas multiterreno según la
  tabla aprobada, QA-13) y después el resto.

**Sin coincidencias (E7)**: texto con la respuesta que lo impide y botón "Cambiar esta respuesta".

### 5.8 Comparador (F4, U25)

**Botón Comparar**: secundario en filas de tipos `comparable` (nunca en regalos), con `min-height` de
`tactil-min` (44 px) y nombre accesible que empieza por el texto visible ("Comparar: {producto}", m3).

**Bandeja de comparación** (capa inferior)
- "Comparar (2 de 3)" + miniaturas compactas con "Quitar" + botón primario "Comparar" (activo desde
  2) + mensajes en la propia bandeja (máximo 3; otro tipo: "Solo se comparan productos del mismo
  tipo. ¿Empezar una comparación de balones?" con "Sustituir"). Se vacía tras 7 días sin uso con aviso.
  Los mensajes van en una región de estado de la propia bandeja, con su hueco reservado (M4).

**Tabla de comparación** [datos]
- Escritorio: `table` con `th scope="col"` (productos) y `th scope="row"` (atributos `compara: true`),
  fila de precio "Desde" o "Consúltalo en Amazon", "Sin dato" literal. Diferencias marcadas con
  texto 700 y una barra lateral negra (no solo color). "Mostrar solo diferencias" como interruptor.
- Móvil: por atributo, etiqueta encima y los 3 valores debajo en columnas estrechas con el nombre
  corto del producto (A-10).
- Vista compartida: no toca la bandeja local; botón "Añadir a mi comparación".

### 5.9 Regalos

**Si no sabes cuál elegir** (U19)
- Primer bloque de cada landing y tramo: título H2 display `titulo-md`, una idea en fila destacada
  (imagen 120 px, motivo, "No necesita talla", precio). Contenido curado con aprobación humana.

**Ruleta de regalos** (CLAUDE.md, QA-09 con respuesta Q5 del paso 5)
- Dónde: landings de regalo, junto al bloque anterior.
- Condición: visible solo si hay **más de 6** ideas seguras para la edad y el tramo activos; si no,
  no se pinta (nunca desactivada sin explicación).
- Anatomía: rueda ilustrada 96 px (decorativa) · título "¿Sigues sin decidirte?" · línea de criterio
  ("Te damos una idea al azar entre las que el equipo ha elegido para 11 y 12 años, entre 20 y 40 €") ·
  botón primario "Ruleta de regalos" · resultado (fila con imagen, nombre, motivo, etiqueta de talla,
  precio válido o "Precio: consúltalo en Amazon") · "Otra idea", "Guardar", "Compartir".
- **Hueco reservado** desde el principio (Q3 = A, m1): el bloque del resultado está siempre, con un
  texto de espera ("Pulsa «Ruleta de regalos» y aquí te damos una idea."), la imagen vacía sobre
  `color-fondo-sutil` y el sitio de precio y acciones reservado (`visibility:hidden`: no se ven ni se
  pueden enfocar hasta que hay idea). Reservas con `min-height` en `rem`: nombre 3 líneas
  (3 × 1,3 × `texto-lg`), motivo 2 líneas, etiqueta 1. En contenedores de menos de 360 px la imagen
  va encima del texto para que el nombre quepa en su hueco. Así ni la primera idea ni las siguientes
  mueven lo de debajo (salvo con letra ampliada, Q2).
- Comportamiento: nunca repite la idea anterior; giro de 900 ms con `curva-salida`; mientras gira, el
  contenido de la idea (imagen, nombre, motivo, etiqueta) baja a opacidad 0 y vuelve al terminar
  (`dur-base`); las acciones no se ocultan, porque pueden tener el foco. Con reducir movimiento: sin
  giro, la idea cambia al momento.
- **Foco y anuncio** (Q3 = A): la **primera** idea lleva el foco a su nombre (`tabindex="-1"`) y no se
  escribe en la región de estado (se oiría dos veces). Con **"Otra idea"** (y si se vuelve a pulsar
  "Ruleta de regalos"), el foco se queda en el botón pulsado y la idea nueva solo se anuncia en
  `role="status"` ("Idea: …. No necesita talla."). Nada parpadea; todo operable con teclado. Evento de
  analítica "ruleta".

**Aviso de plazos** (U30): línea con reloj junto al botón de salida en temporada; "Los productos
personalizados suelen tardar más: compruébalo en la tienda" en productos personalizables.

### 5.10 Compartir y guardar

**Botón Compartir** (P8, QA-11)
- Botón secundario con icono y texto "Compartir" (nunca otro texto: regla de menores). Usa la hoja de
  compartir del sistema (`navigator.share`); sin ella, copia el enlace y anuncia "Enlace copiado".
  Mensaje propuesto: "{título} · {marca}" (plantilla con variable, R-MARCA). En fichas, colecciones,
  regalos y resultado del asistente.

**Guardar** (lista local)
- Corazón de 24 px en botón de 44 px (`aria-pressed`, "Guardar en mi lista: {producto}"), en su propia
  columna de la fila (B1). Guardado: relleno naranja **con** contorno negro (el contorno da el
  contraste; el estado también lo dice el mensaje).
- Mensaje en línea, junto al botón (no flotante, en región de estado y con su hueco reservado): "Guardado en tu lista. Se guarda en este móvil. Para
  tenerla en otro sitio, compártela. Deshacer". No desaparece solo (A-6); en navegador integrado,
  texto de U12.

**Cabecera de vista compartida** (U11)
- Banda con regla inferior: "Te han compartido esta selección de 3 regalos", "{marca} compara precios
  de material de fútbol en varias tiendas", "Precios actualizados hoy a las 10:15. Pueden no coincidir
  con los que vio quien te lo envió", botón "Haz tu propia lista".

### 5.11 Capas, avisos y formularios

**Capa inferior** (U7, A-5, E-22)
- Una sola visible; prioridad: banner de cookies > bandeja del comparador > botón fijo de precios (si
  existe) > invitación de newsletter.
- Fondo blanco, regla superior negra de 2 px, entra desde abajo en 320 ms.
- Al mostrarse, fija `--alto-capa-inferior` y la página aplica `scroll-padding-bottom` y un espacio
  final igual: así el elemento con foco nunca queda debajo (WCAG 2.4.11). Nunca tapa la tabla de
  ofertas ni el botón "Ver en [tienda]". Comprobar en Firefox y Safari (paso 10) que el foco con
  tabulador respeta el `scroll-padding`.
- Dentro de la capa, 4 px libres alrededor de botones y campos (M2). Su alto no es fijo: crece con el
  texto si la persona agranda la letra (excepción Q2).

**Diálogos con pie fijo** (panel de filtros, menú y buscador a pantalla completa): el pie va fuera de la
zona que se desplaza (`display:flex; flex-direction:column`; cuerpo `overflow:auto; flex:1`; pie
`flex:none`). Si se maqueta superpuesto, el cuerpo lleva `scroll-padding-bottom` igual al alto del pie
(M5).

**Banner de cookies** (A-12, U31)
- Capa inferior, no modal, no atrapa el foco; texto de una línea + enlace "Más información";
  "Aceptar" y "Rechazar" con **el mismo** estilo (dos botones secundarios de igual tamaño, en ese
  orden), y "Configurar" como enlace. Va primero en el orden del documento para llegar con el teclado.

**Invitación de newsletter** (02 §9.5, U21)
- Capa inferior pequeña: frase de contexto, campo de correo, botón "Suscribirme", "Cerrar". Reglas de
  aparición de 9.5 y U7. Nunca en la primera página móvil desde el buscador, en fichas ni en páginas
  de jugador.

**Bloque de newsletter en línea**: misma forma dentro del contenido, con regla superior.

**Formulario de newsletter**
- Campo de correo con etiqueta visible, casilla no premarcada, texto "Para apuntarte tienes que tener
  14 años o más" (pendiente de revisión legal), 1 interés opcional (Familia / Regalos / Ofertas,
  botones de alternancia).
- Campos en contexto de formulario: foco y fondo naranjas (5.0b, Campo).
- Estados: normal · error al salir del campo (texto en `color-error` con icono, `aria-invalid`,
  `aria-describedby`, borde de 2 px en error) · enviando ("Enviando…", desactivado, anunciado en la
  región de estado del formulario) · pendiente de confirmar ("Te hemos enviado un correo para
  confirmar. Si no lo ves, mira en Spam o Promociones", en la región de estado) · error de servidor
  con "Reintentar" (único caso con `role="alert"`).
- Al enviar con errores: el foco va al primer campo con error, sin región adicional (M4).

**Campo de texto (genérico)**: ver 5.0b, Campo: etiqueta encima (texto 700 `texto-sm`), píldora de
48 px mínimo con borde negro de 2 px, fondo tintado y línea de foco del contexto al enfocar, ayuda
debajo, error debajo con hueco reservado. Sin placeholder como etiqueta.

**Mensaje de estado en sección (E1)**
- Región dentro del bloque que falla: regla izquierda de 4 px `color-error`, icono, texto ("No hemos
  podido cargar los precios. Inténtalo de nuevo.") y botón "Reintentar". El resto de la página sigue.
  El texto se escribe en una región `role="status"` del bloque, presente y vacía desde el principio (M4).

### 5.12 Estados vacíos, error y carga

**Estado vacío** (E3, E4, E7, E11, E12)
- Anatomía: ilustración pequeña (96 px, decorativa) · título `titulo-sm` · explicación · acción.
- E3: "No hay {tipo plural} con estos filtros." + lista de filtros activos con "Quitar Velcro → 12".
- E4: "No encontramos «…»." + corrección + "Puede que aún no lo tengamos" + 3 categorías + populares.
- E12: "Aún no has guardado nada. Toca el corazón en cualquier producto para tenerlo aquí."
- E11: "Ahora hay pocas opciones por debajo de 30 €" + colecciones vecinas.

**404 (E10)**: ilustración de cabecera (balón fuera del campo), H1 "Esta página no existe", buscador
y accesos principales.

**Esqueleto**: bloques `color-fondo-sutil` con la forma exacta del componente (fila, oferta,
columna). Sin brillo animado. La tabla de ofertas tiene el suyo. Con precios en el HTML inicial (U8),
el esqueleto es la excepción.

### 5.13 Panel interno (A-16)

El panel usa los **mismos tokens funcionales, componentes de formulario, foco y tamaños táctiles**,
pero sin título comercial, sin ilustraciones y sin la fuente display (todo en la fuente de texto),
con densidad mayor permitida (filas de 40 px de contenido con objetivos de 44 px). Componentes
propios (tablas de cola, estados de revisión, diff de cambios, deshacer) se definen cuando ux-agent
entregue la especificación corta del panel (PENDIENTES sección 10).

---

## 6. Reglas de composición

### 6.1 Reglas

1. **Una acción principal (botón negro) por bloque visible**: en la tabla de ofertas, solo la
   primera oferta comprobada; en el resultado del asistente, una por fila; en la ruleta, "Ruleta de
   regalos".
2. **Una voz grande por pantalla**: título comercial o H1 en display, no ambos grandes.
3. **Un H1 por página**, visible, antes de cualquier H2; H2 para secciones, H3 dentro de ellas; el
   estilo visual no decide el nivel del encabezado.
4. **Acciones en drawer** (panel que sale desde abajo en móvil o desde el lateral en escritorio) y
   **avisos en modal con fondo oscuro** (decisión del usuario, v1.4). Un drawer o un modal a la vez.
   Nota informativa: Google penaliza en móvil las ventanas que tapan el contenido nada más llegar
   desde el buscador; un aviso así al entrar debe ser pequeño o esperar a que la persona interactúe.
5. **Una ilustración de cabecera por página** como mucho; los iconos de tipo no cuentan.
6. **Una trama por ilustración** y **nunca verde junto a naranja sin contorno negro**.
7. **Estado = texto (+ icono)**; el color nunca es la única señal (WCAG 1.4.1).
8. **Campo antes que sigla** en toda etiqueta de atributo: "Césped artificial (AG)".
9. **Precio siempre con comprobación**; nunca precio en títulos, OG ni ilustraciones.
10. **Reglas de 1 px** separan filas; **regla negra** abre secciones y grupos; **espacio** separa
    teselas.
11. **Texto alineado a la izquierda**; nada justificado; medida ≤ 70 caracteres.
12. **Numeración solo si el orden es real** (ranking editorial con criterio, pasos de una guía).
13. **El nombre de la marca no condiciona ningún diseño** (cabecera, pie y OG con nombre corto y
    largo, R-MARCA 4).
14. **"Comparar" solo en tipos comparables y fuera de regalos**; **"Compartir" siempre con ese
    texto**.
15. **Los botones no empujan** (5.0b): el botón no cambia de tamaño en ningún estado y no mueve a sus
    vecinos. Nunca `height` fija en texto, `overflow:hidden`, `white-space:nowrap` ni puntos
    suspensivos en texto (M3).
16. **Foco de una sola línea, negro** (v1.3); naranja en el botón negro; rojo con fondo rojo muy
    claro en campos con error. Nunca `outline:none` sin `outline` transparente (M1).
17. **4 px libres** alrededor de botones y campos dentro de todo contenedor con `overflow` (M2).
18. **Pie de diálogo fuera de la zona que se desplaza** (M5).
19. **Todo mensaje que aparece sin mover el foco va en una región `role="status"`** ya presente en el
    HTML (M4).

### 6.2 Patrones de lista (en vez de tarjetas)

| Patrón | Forma | Dónde |
| --- | --- | --- |
| Filas con regla | Imagen a la izquierda, texto, precio; regla de 1 px entre filas | Colecciones, hubs, resultados, asistente, buscador, ofertas |
| Lista numerada grande | Número en display a la izquierda de la fila | "Las N mejores…" (orden editorial real) |
| Rejilla editorial | 2/3/4 columnas sin bordes ni fondos, separadas por espacio | Ideas de regalo, otras versiones, alternativas |
| Índice tipográfico | Palabras grandes (display 600) separadas por reglas, toda la fila enlazable | Accesos de portada, hub → subcategorías, menú móvil, "También está en" |
| Lista de definición | Etiqueta / valor con reglas | Atributos de ficha, resumen del asistente |
| Tabla de datos | `table` con reglas horizontales | Guías, comparador en escritorio |

### 6.3 Cuándo se justifica un contenedor

Solo en estos casos, y siempre sin sombra ni radio:
- **Capas** (diálogo, panel de filtros, menú y buscador móvil, capa inferior): son superficies sobre
  la página.
- **Banda de temporada** y **cabecera de vista compartida**: un fondo de ancho completo marca que el
  bloque es de otra naturaleza (campaña o contexto).
- **Respuesta corta**: regla izquierda, sin caja.
- **Mensaje de error de sección (E1)**: regla izquierda de error.
- **Bloque "Antes de elegir" del resultado "No lo sé"**: banda suave para que se lea antes que las
  botas.
Cualquier otro contenedor nuevo necesita justificación escrita en este documento.

### 6.4 Anti-patrones (bloqueantes si aparecen en UI o código)

- Contenido troceado en tarjetas iguales con borde, radio y sombra; sombras de cualquier tipo;
  degradados.
- Botones verdes o naranjas; texto en verde o naranja vivos; texto blanco sobre verde o naranja.
- Radios en imágenes, paneles o capas (solo botones, campos y tramos en píldora, y pastillas de dato); etiquetas con borde (se confundirían con botones).
- Etiquetas en MAYÚSCULAS con espaciado, "antetítulos" decorativos sobre cada encabezado (la única
  excepción es el H1 de SEO como antetítulo del título comercial, 3.2), cadenas "A · B · C"
  decorativas (el punto medio solo separa datos reales en metadatos), "→" añadido al texto de los
  botones, tipografía monoespaciada para datos.
- Carrusel o animación que se mueve solo más de 5 s sin botón de pausa (WCAG 2.2.2); parpadeos.
- **Botón que crece o empuja a sus vecinos** al pasar el ratón, enfocar o mostrar su icono (regla del usuario).
- Reservas con `height` fija, `overflow:hidden`, `white-space:nowrap` o `text-overflow:ellipsis` en texto (cortan el texto al ampliar la letra, M3).
- `outline:none` sin contorno transparente; foco con doble raya o halo; estado hecho solo con sombra o fondo (desaparece en contraste alto, M1).
- Animar `width`, `margin` o `padding` (el icono del botón se anima con `transform` y `opacity`, m8).
- Desactivados con opacidad (m5); placeholder sin su token o como única etiqueta (B3, B4); enlace o botón con `aria-label` que no contenga el texto visible (B2).
- Información solo al pasar el ratón; botones desactivados sin decir por qué.
- Texto dentro de ilustraciones; personas o menores reconocibles; escudos o logos de terceros en
  ilustración.
- Cualquier valor de color, tamaño o espacio fuera de los tokens; clases arbitrarias de Tailwind.
- Componentes de kits con estilo propio (temas de shadcn/ui, Bootstrap, Material, DaisyUI…).
- H1 oculto o duplicado; título comercial marcado como encabezado.
- Marca escrita en componentes o textos (debe venir de la configuración).

---

## 7. Mapeo a desarrollo

### 7.1 Tecnología propuesta

- **Tailwind CSS v4** con configuración en CSS (`@theme`): los tokens de este documento **son** el
  tema; se vacían los valores por defecto (`--color-*: initial;`, `--spacing-*`, `--radius-*`,
  `--shadow-*`) para que solo existan los nuestros. Ventajas: sin hoja de estilos que crezca, purga
  automática (CSS pequeño, bueno para Core Web Vitals), clases legibles por QA y prohibición de valores
  arbitrarios con una regla de lint. Alternativa descartada: CSS Modules a mano (más libertad para
  salirse del sistema y más CSS).
- **Radix UI Primitives** (sin estilo, MIT) para lo que es difícil de hacer accesible a mano:
  Dialog (menú, panel de filtros, buscador móvil, guía de talla), Toggle Group (tramos, intereses),
  Popover solo si hiciera falta. Se cargan como componentes de cliente aislados; el resto se sirve
  renderizado en servidor.
- **Ariakit Combobox** (sin estilo, MIT) para el buscador: Radix no tiene combobox y el patrón con
  grupos es delicado.
- **HTML nativo** primero: `details/summary` (FAQ, ayuda de siglas), `form` GET (filtros), `table`,
  `dl`, botones y enlaces reales.
- **next/font** para autoalojar las fuentes; **sprite SVG** para ilustraciones e iconos.
- Ningún kit con estilos propios. Si se usa código de shadcn/ui como punto de partida, se le quita
  todo su tema.

### 7.2 CSS (extracto; el boceto contiene la versión completa ejecutable)

```css
/* tokens/brand.css — R-MARCA: único archivo de identidad */
:root {
  --brand-ink: #000000;           --brand-paper: #FFFFFF;
  --brand-accent-1: #22B35B;      --brand-accent-1-ink: #0A6A30;  --brand-accent-1-tint: #E6F6EC;
  --brand-accent-2: #FF6A13;      --brand-accent-2-ink: #A63A00;  --brand-accent-2-tint: #FFEFE5;
  --brand-font-display: "Fredoka", ui-rounded, system-ui, sans-serif;
  --brand-font-text: "Atkinson Hyperlegible Next", system-ui, sans-serif;
}

/* tokens/funcionales.css — Tailwind v4 */
@import "tailwindcss";
@theme {
  --color-*: initial; --spacing-*: initial; --radius-*: initial; --shadow-*: initial;

  --color-fondo: var(--brand-paper);
  --color-fondo-sutil: #F3F3F3;
  --color-texto: var(--brand-ink);
  --color-texto-secundario: #595959;
  --color-borde-control: #767676;
  --color-separador: #D6D6D6;
  --color-separador-fuerte: var(--brand-ink);
  --color-accion: var(--brand-ink);
  --color-accion-hover: #1F1F1F;
  --color-sobre-accion: var(--brand-paper);
  --color-destacado-1: var(--brand-accent-1);
  --color-destacado-1-texto: var(--brand-accent-1-ink);
  --color-destacado-1-suave: var(--brand-accent-1-tint);
  --color-destacado-2: var(--brand-accent-2);
  --color-destacado-2-texto: var(--brand-accent-2-ink);
  --color-destacado-2-suave: var(--brand-accent-2-tint);
  --color-aviso-texto: var(--brand-accent-2-ink);
  --color-error: #B42318;
  --color-error-suave: #FDECEA;
  --color-foco-verde: #198443;
  --color-foco-naranja: #C84A00;
  --color-foco: #000000;                        /* v1.3: negro en todo */
  --color-foco-sobre-negro: var(--color-foco-naranja);
  --color-campo-foco-error: #FBF3F2;
  --color-campo-foco-verde: #F3FBF6;
  --color-campo-foco-naranja: #FFF7F2;

  --font-display: var(--brand-font-display);
  --font-texto: var(--brand-font-text);

  --text-texto-sm: 0.875rem;  --text-texto-sm--line-height: 1.45;
  --text-texto-md: 1rem;      --text-texto-md--line-height: 1.55;
  --text-texto-lg: 1.125rem;  --text-texto-lg--line-height: 1.5;
  --text-titulo-sm: 1.25rem;  --text-titulo-sm--line-height: 1.25;
  --text-titulo-md: 1.5rem;   --text-titulo-md--line-height: 1.15;
  --text-titulo-lg: 2rem;     --text-titulo-lg--line-height: 1.1;
  --text-display-sm: 2.5rem;  --text-display-sm--line-height: 0.95;
  --text-display-md: 3.5rem;  --text-display-md--line-height: 0.95;
  --text-display-lg: 5rem;    --text-display-lg--line-height: 0.95;

  --spacing-1: 4px;  --spacing-2: 8px;  --spacing-3: 12px; --spacing-4: 16px; --spacing-5: 20px;
  --spacing-6: 24px; --spacing-8: 32px; --spacing-12: 48px; --spacing-16: 64px; --spacing-24: 96px;
  --spacing-tactil: 44px; --spacing-control: 48px;

  --radius-0: 0; --radius-pastilla: 999px; --radius-boton: 999px;

  --breakpoint-md: 40rem; --breakpoint-lg: 64rem; --breakpoint-xl: 80rem;

  --ease-salida: cubic-bezier(.2,.8,.2,1);
  --ease-entrada-salida: cubic-bezier(.45,0,.2,1);
}
:root {
  --borde-fino: 1px; --borde-grueso: 2px; --regla-acento: 6px;
  --dur-instante: 80ms; --dur-rapida: 120ms; --dur-base: 200ms; --dur-lenta: 320ms; --dur-ruleta: 900ms;
  --z-capa-inferior: 20; --z-desplegable: 30; --z-dialogo: 40;
  --alto-capa-inferior: 0px;
}
@media (prefers-reduced-motion: reduce) {
  :root { --dur-instante: 0ms; --dur-rapida: 0ms; --dur-base: 0ms; --dur-lenta: 0ms; --dur-ruleta: 0ms; }
}
html { scroll-padding-bottom: var(--alto-capa-inferior); }
::placeholder { color: var(--color-texto-secundario); opacity: 1; }            /* B4 */
.display, h1, h2 { overflow-wrap: break-word; hyphens: auto; }                /* m6 */

/* Foco: una sola línea. Enlaces, opciones, botones de icono, tabindex="-1" */
:focus-visible { outline: 3px solid var(--color-foco); outline-offset: 2px; }   /* negro (v1.3) */

/* Botón: píldora; hueco de icono de 28 px siempre reservado; solo transform y opacity */
.btn { display: inline-flex; align-items: center; justify-content: center;
  min-height: var(--spacing-control); padding: var(--spacing-2) var(--spacing-6);
  border: var(--borde-grueso) solid var(--color-accion); border-radius: var(--radius-boton); }
.btn:focus-visible { outline: 2px solid transparent; outline-offset: 0;        /* M1 */
  border-color: var(--color-foco); box-shadow: 0 0 0 2px var(--color-foco); }
.btn--primario:focus-visible { border-color: var(--color-foco-sobre-negro);
  box-shadow: 0 0 0 2px var(--color-foco-sobre-negro); }                       /* v1.3 */
.btn-t { transform: translateX(14px); transition: transform var(--dur-base) var(--ease-salida); }
.btn:not(:has(.btn-ico)) .btn-t { transform: none; }                         /* sin icono, sin hueco */
.btn-ico { width: 20px; height: 20px; margin-left: var(--spacing-2); opacity: 0; transform: translateX(-8px);
  transition: opacity var(--dur-base) var(--ease-salida), transform var(--dur-base) var(--ease-salida); }
.btn:hover .btn-t, .btn:focus-visible .btn-t, .btn:hover .btn-ico, .btn:focus-visible .btn-ico { opacity: 1; transform: none; }
@media (hover: none) { .btn .btn-t, .btn .btn-ico { opacity: 1; transform: none; } }
.btn[aria-disabled="true"] { background: var(--color-fondo); color: var(--color-texto-secundario);
  border-color: var(--color-borde-control); }                                  /* m5 */

/* Campo: píldora, fondo tintado y línea de foco del contexto */
.campo { min-height: var(--spacing-control); border: var(--borde-grueso) solid var(--color-texto);
  border-radius: var(--radius-boton); padding-inline: var(--spacing-5); }
.campo:focus-visible, .buscador:focus-within { outline: 2px solid transparent; outline-offset: 0;
  border-color: var(--color-foco); box-shadow: 0 0 0 2px var(--color-foco); }
.buscador:focus-within, .campo--filtro:focus { background: var(--color-campo-foco-verde); }
.contexto-formulario .campo:focus { background: var(--color-campo-foco-naranja); }
.campo[aria-invalid="true"] { border-color: var(--color-error); }              /* m2 */
.campo[aria-invalid="true"]:focus { border-color: var(--color-error);
  box-shadow: 0 0 0 2px var(--color-error); background: var(--color-campo-foco-error); } /* v1.3 */

/* M2: 4 px libres en todo contenedor con overflow */
.capa, .dialogo-cuerpo, .pie-fijo, .tabla-desplazable { padding-inline: max(var(--spacing-1), 4px); }
```

### 7.3 TypeScript

```ts
// tokens.ts: mismos nombres que en CSS; los componentes importan de aquí si necesitan un valor en JS
export const tokens = {
  color: {
    fondo: 'var(--color-fondo)', fondoSutil: 'var(--color-fondo-sutil)',
    texto: 'var(--color-texto)', textoSecundario: 'var(--color-texto-secundario)',
    accion: 'var(--color-accion)', avisoTexto: 'var(--color-aviso-texto)', error: 'var(--color-error)',
    destacado1: 'var(--color-destacado-1)', destacado2: 'var(--color-destacado-2)',
    foco: 'var(--color-foco)', focoVerde: 'var(--color-foco-verde)', focoNaranja: 'var(--color-foco-naranja)',
    campoFocoVerde: 'var(--color-campo-foco-verde)', campoFocoNaranja: 'var(--color-campo-foco-naranja)',
  },
  radio: { boton: 'var(--radius-boton)', pastilla: 'var(--radius-pastilla)' },
  movimiento: { instante: 80, rapida: 120, base: 200, lenta: 320, ruleta: 900, esperaAsistente: 250 },
  tactil: { min: 44, control: 48 },
} as const;

export type EstadoPrecio = 'comprobado' | 'puede_haber_cambiado' | 'no_cuenta' | 'sin_cifra';
export type EstadoOferta = EstadoPrecio | 'agotada';
export type VarianteBoton = 'primario' | 'secundario' | 'enlace';   // no hay 'danger' en la web pública
export type ContextoFoco = 'verde' | 'naranja';                    // verde: botones, buscador, filtros; naranja: formularios
export type IdIlustracion = `tipo.${string}` | `cabecera.${string}` | `estado.${string}`;

export interface ConfigMarca {                    // R-MARCA: lo lee la UI, nunca texto fijo
  nombre: string; nombreCorto: string; dominio: string;
  logo: { horizontal: string; simbolo: string; monocromo: string; favicon: string };
  firma: string;                                  // "Equipo {marca}"
}
```

Nombres idénticos en diseño (este documento), CSS (`--color-aviso-texto`), Tailwind
(`text-aviso-texto`) y TS (`tokens.color.avisoTexto`).

---

## 8. Cascada de herencia

| Nivel | Qué puede definir | Qué nunca puede definir |
| --- | --- | --- |
| 1. Marca (global) | Todos los `brand-*`, logo, fuentes | — |
| 2. Tipo de producto | `icono`, `ilustracionCabecera`, `acento` (1 o 2: el de su OG y su cabecera) | Colores hex, fuentes |
| 3. Página (hub, colección, landing, guía, temporada) | `tituloComercial` (por idioma), `ilustracionCabecera`, `acento` | Colores hex, fuentes, tamaños |
| 4. Bloque (temporada, "Si no sabes cuál elegir") | `ilustracion`, `acento` | idem |

- Override **por campo**: cada nivel guarda solo lo que cambia (JSON con las claves propias); la
  función pura `fusionarCascada(marca, tipo, pagina, bloque)` aplica de general a específico.
- "Sigue heredando" = la clave no existe en ese nivel. Quitar el override = borrar la clave (nunca
  guardar vacío). En el panel: cada campo muestra "Heredado de: Botas" o "Propio" con "Volver a
  heredar".
- El endpoint de lectura de un nivel intermedio devuelve solo su override; el de marca devuelve
  fusionado con los valores por defecto.
- Saneado en cada nivel al guardar y al fusionar: `acento` ∈ {1, 2}; ilustración ∈ biblioteca
  existente; título comercial con longitud máxima (40 caracteres, para que quepa a `display-sm` en dos
  líneas a 375 px).
- Los valores son elecciones entre opciones del sistema, nunca colores libres: el contraste está
  garantizado por construcción.
- El panel interno **no** participa de la cascada: su estilo es fijo (5.13).
- Idiomas: el título comercial vive en la tabla de textos por idioma (como el H1), así /ca/, /gl/ y
  /eu/ no cambian el esquema.

---

## 9. Validación

**Errores detectados y ajustes realizados**
- El naranja y el verde vivos no dan AA como texto (2,87 y 2,74): se crean variantes `-ink` (6,51 y
  6,74) y se reservan los vivos para ilustración y rellenos con texto negro (7,32 y 7,67).
- Verde y naranja vivos tienen 1,05:1 entre sí: regla de no codificar significados con ellos y de
  contorno negro siempre.
- El gris #767676 da 4,09 sobre #F3F3F3: se limita a bordes; el gris de texto es #595959.
- QA-09 decía "2 o más ideas" para la ruleta; CLAUDE.md dice "más de 6": aplicado CLAUDE.md.
- 03 §5.1 nombra la etiqueta "Sin talla" en regalos: aplicada la errata E-09.
- 02 E12 habla de "favoritos" con corazón y 02 F2 de "Guardar en mi lista": un solo componente
  "Guardar" con corazón y texto accesible "Guardar en mi lista".
- Agotado "atenuado" (02 E6) con opacidad bajaría el contraste: se sustituye por texto secundario
  #595959 (7:1) y la palabra "Agotado" (A-8).
- El boceto usa `texto-xs` (13 px) solo para la marca "Ejemplo" de la propia muestra: no es token de
  la web (mínimo público 14 px). `esp-10` del boceto queda fuera de la escala por falta de uso.

**Ajustes de la v1.2 (correcciones del paso 7, sin cambiar decisiones del usuario)**
- B1: columna propia de 44 px para Guardar en la fila; etiquetas que parten línea; nombre y motivo
  con `overflow-wrap`. B2: logo sin `aria-label`, nombre "{marca}, inicio". B3: etiqueta asociada al
  buscador ("Buscar en {marca}"). B4: placeholder #595959 con opacidad 1 y texto de ejemplo corto.
- M1: contorno transparente en lugar de `outline:none` en botones, campos y buscador; opción elegida
  del asistente con borde. M2: 4 px libres en contenedores con `overflow`. M3: reservas con
  `min-height`, buscador sin altura fija. M4: regiones de estado. M5: pie de diálogos fuera de la zona
  que se desplaza.
- m1/Q3: ruleta con hueco reservado y foco según A. m2: campo con error y foco en una sola línea. m3:
  enlaces sueltos y "Comparar" de 44 px. m4: `<hgroup>` para H1 + título comercial (opcional, aplicado
  en el boceto). m5: desactivados con tokens. m6: palabras largas. m7: "Pregunta 2 de 4" con
  `aria-describedby`. m8: `dur-instante` a 0 con reducir movimiento e icono del botón solo con
  `transform` y `opacity`. m9: este cuerpo.
- Verificado en el boceto con Playwright (Chromium) a 320, 375 y 1280 px: sin errores de consola, sin
  desbordamiento horizontal (también con el espaciado de texto de 1.4.12) y, al pasar el ratón o
  enfocar cada botón, ni el botón ni sus vecinos cambian de posición ni de ancho.

**Cobertura de estados del UX**: E1-E13 tienen componente (5.4, 5.5, 5.11, 5.12); las pantallas de 02
§7 tienen loading, error, vacío, éxito y parcial definidos; estados de precio y talla cerrados; la
ruleta, "Volver a…", Compartir, capa inferior, vista compartida y "Si no sabes cuál elegir" (04)
incluidos.

**Items para accessibility-agent [system] (paso 7)**
1. Pares de color de 3.1 (tabla completa) y el script del anexo A con los valores.
2. Foco (v1.2): una sola línea en color según contexto, verde #198443 o naranja #C84A00 (borde de
   2 px + sombra de 2 px en botones y campos; contorno de 3 px separado 2 px en enlaces y opciones),
   con contorno transparente para contraste alto. Ratios en 3.1.
3. Componentes que necesitan validación ARIA: buscador (combobox agrupado), menú (disclosure
   navigation), panel de filtros y menú móvil (diálogo), tramos (toggle group), opciones del asistente
   (botones con `aria-pressed` + foco al H1), selector de talla (radiogroup), ruleta (status + foco),
   capa inferior (sin trampa de foco + `scroll-padding`), banner de cookies, Guardar y Comparar
   (`aria-pressed` con nombre del producto), contador y mensajes de estado, tabla del comparador.
4. Tamaños táctiles (44/48/72 px) y 2.5.8.
5. Movimiento: duraciones a 0 con reducir movimiento; ruleta sin giro.
6. Reflujo a 320 px y texto ampliado al 200 % (las filas pasan a una columna; la tabla del
   comparador usa su forma apilada).
7. Título comercial como `<p>` + H1 visible distinto: confirmar que el orden de lectura es correcto.

---

## 10. Cómo verificará QA la consistencia

| Comprobación | Herramienta y regla | Quién |
| --- | --- | --- |
| Sin valores fuera de tokens | Tailwind con tema vaciado + lint que prohíbe clases arbitrarias (`[#…]`, `p-[13px]`) + stylelint que prohíbe hex, px sueltos y `box-shadow` fuera de `tokens/` | testing-agent (CI) |
| Contrastes | Script que lee los tokens y recalcula todos los pares permitidos de 3.1 (falla si texto < 4,5 o UI < 3); se ejecuta también si cambia `brand.css` | testing-agent |
| Marca no escrita fuera de configuración | Ya pendiente (QA-02, R-MARCA 3) | testing-agent |
| Nombre corto y largo | Capturas de cabecera, pie y OG con "CyP" y con un nombre de 45 caracteres | testing-agent / qa-agent |
| Accesibilidad automática | axe-core en un catálogo de componentes (página interna `noindex`, fuera del sitemap, con cada componente en cada estado) + Lighthouse | accessibility-agent [interface] |
| Teclado y lector de pantalla | Recorrido manual de ruleta, asistente, buscador, filtros, capa inferior | accessibility-agent |
| Regresión visual | Capturas del catálogo en 375 y 1280 px comparadas en cada cambio | testing-agent |
| Reducir movimiento | Mismas capturas con `prefers-reduced-motion: reduce`: ninguna transición | testing-agent |
| Componentes desde datos | Alta de un tipo de prueba ("Silbatos" con 2 atributos) sin tocar código: debe aparecer en menú, filtros, comparador y con su icono | qa-agent [final] |
| Anti-patrones | Checklist de 6.4 en cada revisión de UI (bloqueante) | qa-agent [design] |

---

## 11. Riesgos

| Riesgo | Impacto | Mitigación |
| --- | --- | --- |
| Ilustraciones finales sin autor definido | El boceto no es la identidad final; un estilo pobre o que recuerde demasiado a la referencia | Reglas de 4.1, pregunta Q4, revisión de originalidad antes de publicar |
| Personas sin validar con usuarios | La dirección visual (sobre todo la legibilidad para mayores) es una suposición | Test rápido con 5-8 personas ya pendiente; incluir el boceto |
| Fuentes de Google en la app | Ceder la IP de visitantes a un tercero | Autoalojar con next/font |
| Peso de ilustraciones | Core Web Vitals | Límites de 4.1, sprite, sin ilustración de cabecera en fichas |
| Verde y naranja confundibles | Información perdida para daltónicos | Regla de no codificar con ellos; texto en todo estado |
| Marca cambia de nombre o colores | Rehacer pantallas | `brand.css` + configuración de marca + script de contraste |

---

## 12. Preguntas para el usuario

Cada una se entiende sola; se pueden responder por número.

**Q1. ¿Qué pareja de tipografías elegís?**
Contexto: pedisteis texto muy legible y títulos grandes, bold y redondeados. Las tres opciones son
gratuitas (licencia SIL OFL) y se ven en la sección 5 del boceto
`docs/pipeline/06-design-system-muestra.html`. A) **[recomendada]** Fredoka para títulos +
Atkinson Hyperlegible Next para texto (diseñada para personas con baja visión: distingue bien 0/O e
I/l/1; encaja con abuelos que regalan desde el móvil). B) Baloo 2 + Figtree (títulos más gordos y de
cartel, texto geométrico limpio). C) Lilita One + Instrument Sans (lo más deportivo y de póster, un
solo grosor para títulos).

**Q2. ¿Os valen este verde (#22B35B) y este naranja (#FF6A13)?**
Contexto: el blanco y el negro hacen casi todo; verde y naranja vivos van en ilustraciones y en
fondos con texto negro encima. Como texto sobre blanco no se leen bien (no llegan al contraste
mínimo de accesibilidad), así que para textos hay versiones oscuras (#0A6A30 y #A63A00). Si
preferís otros tonos (un verde más "césped" o un naranja más amarillo), se recalculan los contrastes
en el momento. ¿Seguimos con estos o queréis ver alternativas?

**Q3. ¿Aceptáis un rojo solo para errores?**
Contexto: pedisteis blanco, negro, verde y naranja. Los errores de formulario ("Escribe un correo
válido") y de carga ("No hemos podido cargar los precios") se entienden mejor en rojo, y el naranja ya
avisa de "precio que puede haber cambiado". Propuesta: un rojo oscuro (#B42318) solo para errores,
siempre con icono y texto, nunca en ilustraciones ni decoración. Alternativa: errores en negro con
icono, sin rojo. ¿Cuál preferís?

**Q4. ¿Quién dibuja las ilustraciones definitivas?**
Contexto: el boceto trae dibujos de dirección (balón con cara, bota, regalo, iconos de cada tipo de
producto) que sirven de sustituto cuando no hay foto y para cabeceras, estados vacíos, ruleta y guías.
Para lanzar hacen falta unos 12 iconos de tipo, 4-6 cabeceras, 5 estados vacíos y los dibujos de las
guías. Las reglas de estilo (trazo negro grueso, cuatro colores, una trama, sin copiar obras de
nadie) están en el documento. Opciones: A) **[recomendada]** encargarlas a un/a ilustrador/a con
estas reglas y cesión de derechos para web y redes; B) que las haga alguien del equipo; C) partir de
los bocetos actuales y pulirlos con agentes, con revisión humana de originalidad. ¿Qué opción y con
qué presupuesto o plazo?

**Q5. ¿Dónde queréis títulos comerciales y quién los aprueba?**
Contexto: los títulos grandes de marca ("Fútbol sin rodeos.") son distintos del título de SEO, que
sigue visible debajo con la palabra clave. Son textos en nombre de la marca, así que necesitan
aprobación humana. Propuesta: solo en portada, hubs principales (Botas, Balones, Regalos…), landings
de regalo y bloques de temporada, con un campo vacío por defecto en el panel; si está vacío, el
título de SEO ocupa ese lugar en grande. ¿De acuerdo? ¿Queréis proponer vosotros los primeros o que
los redacte un agente para aprobar?

**Q6. ¿Dejamos el modo oscuro fuera del lanzamiento?**
Contexto: diseñarlo bien exige otra paleta, comprobar todos los contrastes otra vez y adaptar las
ilustraciones (contorno negro sobre fondo oscuro). Vuestro público entra sobre todo desde Google en el
móvil. Propuesta: lanzar solo en claro y apuntarlo para más adelante. ¿De acuerdo?

**Q7. ¿Usamos un logo provisional tipográfico?**
Contexto: el nombre no es definitivo y el logo debe poder cambiarse desde la configuración. Hasta
tenerlo, la propuesta es un logo hecho con el nombre en la fuente de títulos y un símbolo provisional
(el balón del boceto), sin encargar un logo final hasta decidir el nombre (fecha límite: antes de
comprar el dominio). ¿Os parece bien?

---

## 13. Aplazado (apuntado en `docs/PENDIENTES.md`, sección 11)

- Ilustraciones definitivas (autor, derechos, plazo) y revisión de originalidad. Origen: este paso, Q4.
- Logo definitivo cuando el nombre sea definitivo. Origen: este paso, Q7; R-MARCA.
- Modo oscuro. Origen: este paso, Q6.
- Comprobar las fuentes con textos reales en catalán (punto volado "l·l"), gallego y euskera antes de
  abrir esos idiomas. Origen: este paso, 3.2.
- Componentes propios del panel interno, cuando exista su especificación. Origen: este paso, 5.13; QA-12.
- Catálogo de componentes interno (página `noindex`) y script de contrastes en CI. Origen: este
  paso, 10 (testing-agent, paso 12).

---

## Anexo A. Script de contraste usado

```python
def L(h):
    c = [int(h.lstrip('#')[i:i+2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]

def ratio(a, b):
    hi, lo = sorted([L(a), L(b)], reverse=True)
    return (hi + 0.05) / (lo + 0.05)
```

---

## Validación del usuario

Respuestas del 05-12-2026 (prevalecen sobre el cuerpo del documento):

| Pregunta | Respuesta | Qué cambia |
| --- | --- | --- |
| Q1. Tipografías | A | Fredoka (títulos) + Atkinson Hyperlegible Next (texto). B y C descartadas |
| Q2. Verde #22B35B y naranja #FF6A13 | Sí | Se mantienen, con #0A6A30 y #A63A00 para texto |
| Q3. Rojo solo para errores | Sí | #B42318, siempre con icono y texto, nunca decorativo |
| Q4. Ilustraciones definitivas | C | Se pulen los bocetos con agentes y una persona revisa que sean originales (sin copiar ni imitar obras de terceros) antes de publicarlas |
| Q5. Títulos comerciales | Título comercial sin etiqueta de encabezado y antetítulo SEO con el H1; los aprueba el usuario | H1 arriba como antetítulo, título comercial debajo (3.2); boceto actualizado |
| Q6. Modo oscuro | Fuera del lanzamiento | Apuntado en PENDIENTES |
| Cambio posterior (05-12-2026) | Botones con bordes redondeados; etiquetas sin borde, solo color de relleno | `radio-boton` 999 px; pastillas sin contorno (3.5, 5) |
| Cambio posterior (05-12-2026) | Iconos de Phosphor (MIT); botones con icono a la derecha del texto al pasar el ratón o enfocar (siempre visible en móvil) | Comparativa en `06-iconos-comparativa.html`; tritono pendiente de aprobar |
| Cambio posterior (05-12-2026) | Botones en píldora; icono con hueco reservado (nada se desplaza); campos en píldora con fondo verde o naranja suave al enfocar; tritono = partes del relleno en naranja y partes en verde, sin sombra | Ver `06-iconos-comparativa.html` |
| Cambio posterior (05-12-2026) | Tritono por piezas: la pieza más grande siempre blanca; si solo hay una, todo blanco; solo las piezas pequeñas en naranja o verde, siempre separadas por línea negra; nunca diagonales; mejor menos color que todo coloreado | Algoritmo en el boceto; sección 5 del boceto con botones, campos, etiquetas e iconos |
| Cambio posterior (05-12-2026) | Foco de una sola línea más gruesa (borde 2 px + 2 px) en botones y campos, sin doble raya; icono del botón con movimiento (el texto se desliza y el icono entra) dentro de un ancho fijo | Boceto, sección 5. Revisar en el paso 7 que el foco del botón negro se ve lo suficiente |
| Cambio posterior (05-12-2026) | Fondo de los campos al enfocar más claro: el tinte suave mezclado al 50 % con blanco (opaco). Verde (#F3FBF6) para buscar y filtrar; naranja (#FFF7F2) para formularios. Paso 6 cerrado por el usuario ("ya puedes seguir") | Tokens `color-campo-foco-verde` y `color-campo-foco-naranja` |
| Q7. Logo provisional | Sí, por probar. Primero se probó balón sonriente con pie y bota; al verlo, el usuario pidió solo el balón sonriente con menos detalle y, tras verlo, eligió **el dibujo de la portada ("Fútbol sin rodeos.")** | Símbolo en el boceto (sección 5 y cabeceras) y en `06-logo-provisional.svg` |
| v1.2 (05-12-2026) | Aplicadas las correcciones de accesibilidad del paso 7 (`07-accessibility-system.md`: B1-B4, M1-M5, m1-m9) con las respuestas del usuario Q1 (foco en color según contexto: verde en botones, buscador y filtros; naranja en formularios), Q2 (A) y Q3 (A); ninguna decisión del usuario cambia | Cuerpo del documento actualizado (tokens de foco y de campo, Botón, Campo, Foco, Etiqueta, Iconos, Logo, movimiento, "nada se desplaza" con su excepción) y boceto `06-design-system-muestra.html` corregido |
| v1.3 (05-12-2026) | El usuario cambia el foco: verde y naranja se confundían con éxito y aviso. Foco negro en todo; en el botón negro, naranja #C84A00; en campos con error, línea roja #B42318 y fondo rojo muy claro #FBF3F2. Se mantienen los fondos claros verde y naranja de los campos | Boceto y tokens actualizados |
| v1.4 (05-12-2026) | El usuario aclara que "nada se desplaza" se refería solo a los botones que crecían y empujaban a sus vecinos: se acota a eso. Le encantan las animaciones y los carruseles, sobre todo en móvil (se quitan de los anti-patrones, con los requisitos AA de pausa y "reducir movimiento"). Acciones en drawer; avisos en modal con fondo oscuro | Reglas 4 y 15, movimiento, 5.0b y anti-patrones actualizados |
