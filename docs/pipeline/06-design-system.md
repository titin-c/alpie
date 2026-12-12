# Cortita y al pie: design system (paso 6 del pipeline)

Versión: **v3.2** (12-12-2026). Autor: design-system-agent (v3.0); la v3.1 la aplica dev-agent con las
decisiones del usuario. Estado: **vigente**. Recoge en una sola versión todo lo aprobado por el usuario
hasta el cierre del paso 8 y la tipografía definitiva.

> **Nota de versión v3.1 (12-12-2026).** Avisos "opción C" del usuario (08-12-2026; el aviso negro le
> pareció "muy invasivo"): los avisos sobre blanco van **sin fondo**. Aviso corto en línea ("Hace 3
> días", "Agotado"): icono `color-aviso-icono` #C84A00 y texto `color-aviso-texto` #A63A00, 13 px 500.
> Mensaje largo en bloque: línea #C84A00 de 3 px a la izquierda (`borde-regla`), 12 px de aire a la
> izquierda, icono #C84A00 y texto negro #111111. Rojo #B42318 solo para errores. Los diálogos ("avisos
> en modal negro") no cambian. Afecta a principios (1.3), 2.2, 6, 7.3 (`AvisoPrecio`, `AvisoLinea`) y
> 8.1 (regla 7). Referencia elegida: captura "avisos-opcion-C" de la sesión del 08-12-2026. También
> entran en la v3.1 los ajustes de la revisión del usuario del 08-12-2026 (PENDIENTES §18; detalle en
> 11-dev.md, ronda 4): bloques oscuros seguidos sin aire (8.1, regla 2), pie más fino (7.4) y escala de
> importancia de botones y chips (8.1, regla 13).
> **Nota de versión v3.2 (12-12-2026, ronda 5 de 11-dev.md).** Navegación y listado elegidos por el
> usuario (08-ui, "Navegación y listado": 1 A, 2 A, 3 C, 4 A) y comparador (pantalla 7): componentes
> nuevos y tokens en la sección 7.6.

Historial: ver git (resumen de hitos y respuestas literales del usuario en el anexo B).

- **Referencia visual real:** el boceto aprobado `docs/pipeline/08-ui-pantallas.html` (su CSS es lo
  vigente; los nombres de token de este documento son los suyos). Muestra de tokens y componentes:
  `docs/pipeline/06-design-system-v2-muestra.html`.
- **Comportamiento de pantallas, estados y textos:** `docs/pipeline/08-ui.md`.
- **Nombres en código:** en inglés (paso 9, pregunta 1 = A). Tabla de equivalencias en la sección 9;
  componentes en `ARCHITECTURE.md` §3.1.
- **{marca}** = el nombre configurado (hoy "Cortita y al pie"), nunca texto fijo (R-MARCA).

Consumido por: accessibility-agent [system], ui-agent, dev-agent, testing-agent, qa-agent.

---

## 1. Principios

1. **Negro, blanco y foto.** Toda la estructura es negro #111111 sobre blanco. Lo especial va en
   negro (pie, modal, bloques destacados) o sobre una foto de banco oscurecida. Ningún otro fondo.
2. **Un solo acento: verde.** Solo en detalles: regla de "Respuesta corta", progreso del asistente,
   barra del carrusel automático y rótulos del pie (sobre negro). Nunca un bloque ni un botón verde.
3. **Naranja solo para alertar.** Avisos (precio antiguo, agotado, talla agotada, fallo al cargar,
   sin datos de talla) y corazones de Guardar. Nunca de fondo (opción C, v3.1): el aviso corto es icono
   y texto naranja; el largo, línea naranja de 3 px a la izquierda con icono naranja y texto negro.
   Rojo #B42318, solo errores.
4. **Recto y fino.** Esquinas rectas en todo, líneas de 1 px, iconos Phosphor Light, sin sombras.
5. **Mayúsculas para mandar, minúsculas para leer** (como bouncewear.es). En mayúsculas (siempre con
   CSS): título comercial, títulos de página y de sección, preguntas del asistente, menú, rótulos,
   migas y títulos de accesos y colecciones. En caja normal: logo, nombres de producto, botones,
   etiquetas, párrafos y campos.
6. **Tipografía fina.** Plus Jakarta Sans: títulos 600, menú 500, botones 400, texto 300.
7. **Producto limpio.** Imagen sobre gris muy claro, sin cajas ni sombras; listado en filas.
8. **Honestidad visible.** Cada estado (precio, talla, agotado, error) con texto e icono; el color
   nunca es la única pista (WCAG 1.4.1).
9. **Todo es componente y todo sale de tokens.** Lo que se repite 2 o más veces es componente
   (diseño atómico); ningún valor suelto. Cambiar un token lo cambia en todas partes.

Se mantienen (reglas del usuario): estructura de páginas y flujos; WCAG 2.2 AA en todo el texto; foco
visible de una sola línea; el botón nunca crece ni empuja a sus vecinos; acciones en drawer por la
derecha, salvo "Filtrar" y "Cambiar respuestas" (por la izquierda); avisos en modal oscuro; botones
en una línea y, en escritorio, con el ancho de su texto; migas como único "volver"; productos visibles
en la primera pantalla del móvil; un solo carrusel, con pausa solo en el que avanza solo; cabecera no
fija; reducir movimiento; sin modo oscuro en el lanzamiento.

---

## 2. Color

### 2.1 Marca (R-MARCA: único sitio que se toca si cambia la identidad; `packages/brand/brand.css`)

| Token | Valor | Uso |
| --- | --- | --- |
| `brand-ink` | #111111 | Tinta: texto, botones, pie, modal, bloque negro |
| `brand-paper` | #FFFFFF | Fondo; texto sobre negro y sobre foto |
| `brand-acento` | #22B35B | Verde vivo: solo sobre negro |
| `brand-acento-ui` | #198443 | Verde de interfaz sobre blanco (regla, barra). Nunca texto |
| `brand-alerta` | #C84A00 | Naranja de alerta: icono del aviso de precio y corazón de Guardar |
| `brand-alerta-texto` | #A63A00 | Naranja para texto de alerta |
| `brand-alerta-sobre-oscuro` | #FF6A13 | Naranja de los avisos en contexto oscuro (6,6:1 sobre #111111) |
| `brand-fuente` | "Plus Jakarta Sans" | Toda la web |

### 2.2 Funcionales (`packages/ui/src/styles/theme.css`; los componentes solo usan estos)

| Token | Valor | Uso |
| --- | --- | --- |
| `color-fondo` | brand-paper | Página |
| `color-fondo-sutil` | #F2F2F2 | Hueco de imagen de producto, etiquetas, esqueleto, hover de botones claros |
| `color-texto` | brand-ink | Texto |
| `color-texto-meta` | color-texto (#111111) | **Texto pequeño de 12-13 px**: migas, metadatos (motivo, firma, comprobación, afiliación, nota, recuentos, posición del carrusel, pie de foto). Ver 3.3 |
| `color-texto-secundario` | #595959 | Texto secundario de 14 px o más (descripciones, ayuda, etiquetas de atributos), placeholder, desactivado, agotado |
| `color-texto-sobre-sutil` | #595959 | Texto gris sobre #F2F2F2 (hueco de producto); no cambia en bloques oscuros |
| `color-superficie-oscura` | brand-ink | Pie, modal, bloque negro, nota (tooltip) |
| `color-texto-sobre-oscuro` | brand-paper | Texto sobre negro y sobre foto |
| `color-texto-secundario-sobre-oscuro` | #BDBDBD | Texto secundario de 14 px o más sobre negro |
| `color-borde-control` | #767676 | Borde de campos, filtros, opciones del asistente y botones desactivados |
| `color-separador` | #D6D6D6 | Líneas decorativas entre filas |
| `color-separador-fuerte` | brand-ink | Línea que abre una lista o un grupo |
| `color-separador-sobre-oscuro` | #4D4D4D | Líneas decorativas sobre negro |
| `color-desactivado-sobre-oscuro` | #8C8C8C | Control desactivado sobre negro (con borde discontinuo) |
| `color-velo-claro` | rgb(255 255 255 / .12) | Paso del ratón sobre negro |
| `color-accion` / `color-accion-hover` | brand-ink / #333333 | Botón primario |
| `color-sobre-accion` | brand-paper | Texto del botón primario |
| `color-acento-sobre-oscuro` | brand-acento | Rótulos del pie, barra del carrusel automático |
| `color-acento-ui` | brand-acento-ui | Regla de "Respuesta corta", paso actual del asistente |
| `color-aviso-icono` | brand-alerta | Icono de todo aviso y línea de 3 px del aviso largo (v3.1) |
| `color-aviso-texto` | brand-alerta-texto | Texto del aviso corto: "Hace 3 días", "Agotado" (v3.1) |
| `color-aviso-sobre-oscuro` | brand-alerta-sobre-oscuro #FF6A13 | En contexto oscuro sustituye a los dos anteriores (6,6:1 sobre #111111) |
| `color-guardado` | brand-alerta | Corazón de Guardar (contorno y relleno al pulsar) |
| `color-error` / `color-error-suave` | #B42318 / #FBF3F2 | Solo errores; el suave, fondo del campo con error enfocado. En contexto oscuro: #FF6A13 / transparente (ronda 7, ver §7.8) |
| `color-foco` | brand-ink | Foco sobre claro |
| `color-foco-sobre-oscuro` | brand-paper | Foco sobre negro y sobre foto |
| `color-velo` | rgb(0 0 0 / .6) | Fondo detrás de drawer y modal |
| `velo-foto` | `linear-gradient(to top, rgb(0 0 0/.78) 0%, rgb(0 0 0/.62) 45%, rgb(0 0 0/.55) 100%)` | Encima de toda foto con texto; nunca menos de 55 % donde hay texto |
| `color-hueco-foto` | #262626 | Foto de bloque mientras carga o si falta |

Contexto oscuro (bloque negro, bloque con foto, héroe con foto, pie, modal): los componentes no
cambian de clase; el contenedor redefine `color-texto-meta` y `color-foco` a blanco,
`color-texto-secundario` a #BDBDBD (a blanco sobre foto) y los separadores a sus variantes sobre
oscuro. Dentro, el botón primario pasa a blanco relleno y el secundario a contorno blanco.

No hay token de éxito ni de información: la confirmación se dice en negro con icono y texto.

### 2.3 Contrastes (fórmula WCAG; script en el anexo A)

| Par (texto o elemento / fondo) | Ratio | Texto (4,5) | UI y texto grande (3) | Uso |
| --- | --- | --- | --- | --- |
| #111111 / #FFFFFF | 18,88 | ✅ | ✅ | Texto, metadatos, botón de contorno, foco |
| #FFFFFF / #111111 | 18,88 | ✅ | ✅ | Botón primario, pie, modal, bloque negro, foco sobre negro |
| #111111 / #F2F2F2 | 16,87 | ✅ | ✅ | Etiquetas y texto sobre gris |
| #111111 / #FBF3F2 | 17,27 | ✅ | ✅ | Texto en campo con error |
| #FFFFFF / #333333 | 12,63 | ✅ | ✅ | Botón primario al pasar el ratón |
| #595959 / #FFFFFF | 7,00 | ✅ | ✅ | Texto secundario (≥ 14 px), placeholder |
| #595959 / #F2F2F2 | 6,26 | ✅ | ✅ | Hueco de producto ("BOTAS") |
| #BDBDBD / #111111 | 10,05 | ✅ | ✅ | Texto secundario sobre negro (≥ 14 px) |
| #22B35B / #111111 | 6,89 | ✅ | ✅ | Rótulos verdes del pie |
| #A63A00 / #FFFFFF | 6,51 | ✅ | ✅ | Texto del aviso de precio |
| #A63A00 / #F2F2F2 | 5,81 | ✅ | ✅ | Ídem sobre gris |
| #C84A00 / #FFFFFF | 4,73 | (✅) | ✅ | Solo icono: triángulo de aviso y corazón |
| #C84A00 / #F2F2F2 | 4,23 | ❌ | ✅ | Corazón sobre la imagen de producto |
| #198443 / #FFFFFF | 4,75 | (✅) | ✅ | Solo interfaz: regla y progreso |
| #198443 / #F2F2F2 | 4,24 | ❌ | ✅ | Solo interfaz |
| #767676 / #FFFFFF | 4,54 | (✅) | ✅ | Borde de control (nunca texto) |
| #767676 / #F2F2F2 | 4,06 | ❌ | ✅ | Borde de control sobre gris |
| #8C8C8C / #111111 | 5,62 | ✅ | ✅ | Desactivado sobre negro |
| #B42318 / #FFFFFF | 6,57 | ✅ | ✅ | Error |
| #B42318 / #FBF3F2 | 6,01 | ✅ | ✅ | Línea de foco y texto del campo con error |
| #FFFFFF / #737373 | 4,74 | ✅ | ✅ | Texto sobre foto, peor caso (píxel blanco bajo velo del 55 %) |
| #FFFFFF / #262626 | 15,13 | ✅ | ✅ | Texto sobre hueco de foto |
| #22B35B / #FFFFFF | 2,74 | ❌ | ❌ | **Prohibido**: verde vivo sobre blanco |
| #4D4D4D / #111111 · #D6D6D6 / #FFFFFF | 2,23 · 1,45 | ❌ | ❌ | Solo separadores decorativos |

Reglas: verde vivo solo sobre negro; #198443 solo en elementos de interfaz; naranja #C84A00 solo
como icono (texto naranja siempre #A63A00); sobre foto solo blanco y siempre con `velo-foto`; con
cada foto real se mide el texto contra su píxel más claro (≥ 4,5:1).

---

## 3. Tipografía

### 3.1 Familia

**Plus Jakarta Sans** (SIL OFL, Google Fonts), una sola familia variable. En código, autoalojada con
`next/font` (`packages/brand/src/fonts.ts`), subconjuntos latin y latin-ext, `display: swap` con
métricas de respaldo ajustadas. Pesos que se cargan: 300, 400, 500 y 600 (sin 700: pregunta 1 = A). Cifras tabulares (`tnum`) en todos los precios.

### 3.2 Grosores (usuario: "seminegrita titulos / media menu / texto fina"; botones 400)

| Token | Valor | Uso |
| --- | --- | --- |
| `peso-fino` | 300 | Texto: párrafos, campos, metadatos, respuesta corta |
| `peso-normal` | 400 | Botones, migas, nota (tooltip) |
| `peso-medio` | 500 | Menú (escritorio y móvil), tramos de precio, salidas del asistente |
| `peso-seminegrita` | 600 | Títulos de todo nivel, logo, nombres de producto, precios, etiquetas, tienda de la oferta |
| — | — | Sin 700: grosor máximo 600 en toda la web (pregunta 1 = A, 06-12-2026: "a aunque luego revisamos porque 600 me gusta para titulo el resto no lo se"). Antetítulo H1, rótulos, énfasis, posición del carrusel y precio del resumen de ofertas pasan a 600. Revisar con el usuario el grosor de lo que no es título (PENDIENTES §11) |

### 3.3 Escala (medida en el boceto aprobado; "como bouncewear todo, grosores, tamaños y mayúsculas")

| Token | Tamaño / interlineado | Uso |
| --- | --- | --- |
| `display-lg` | 66 px / 0,92 | Título comercial en escritorio |
| `display` | 40 px / 0,92 | Título comercial en móvil |
| `titulo-pagina-lg` | 56 px / 1,05 | Título de página y pregunta del asistente en escritorio; título de temporada en escritorio |
| `titulo-pagina` | 28 px / 1,05 | Ídem en móvil |
| `titulo-lg` | 32 px / 1,05 | Título de página compacto en escritorio (páginas con productos en la primera vista) |
| `titulo-seccion-lg` | 28 px / 1,05 | Título de sección en escritorio |
| `titulo-md` | 24 px / 1,2 | Logo en escritorio; precio del resumen de ofertas; idea de la ruleta |
| `titulo-seccion` | 22 px / 1,05 | Título de sección en móvil; título de modal; temporada en móvil |
| `titulo-sm` | 20 px / 1,1 | Título de página compacto en móvil; drawer; estado vacío; logo en móvil; menú móvil; acceso en escritorio; desplegable de sección |
| `texto-lg` | 18 px / 1,25 | Opción del asistente |
| `texto-md` | 16 px / 1,55 | Texto base, campos (nunca menos en campos), respuesta corta, acceso y colección (móvil), tienda de la oferta |
| `texto-producto` | 15 px / 1,35 | Nombre de producto, precio, botón L |
| `texto-sm` | 14 px / 1,45 | Botón M, menú de escritorio, tramos, descripciones, ayuda |
| `texto-xs` | 13 px / 1,55 | Metadatos: motivo, firma, comprobación, afiliación, nota, recuentos, pie; antetítulo H1 en móvil; botón S |
| `texto-2xs` | 12 px / 1,35 | Rótulos, migas, etiquetas, posición del carrusel, pie de foto, hueco de producto |

| Token de espaciado de letra | Valor | Uso |
| --- | --- | --- |
| `tracking-titular` | −0,02 em | Título comercial, títulos de página, pregunta del asistente, estado vacío |
| `tracking-titulo` | −0,01 em | Títulos de sección, drawer, modal, accesos, colecciones |
| `tracking-logo` | −0,03 em | Logo |
| `tracking-menu` | 0,02 em | Menú de escritorio |
| `tracking-meta` | 0,04 em | Migas, posición del carrusel, hueco de producto |
| `tracking-rotulo` | 0,08 em | Rótulos |
| `tracking-antetitulo` | 0,1 em | Antetítulo H1 |

**Texto pequeño (12-13 px) en negro.** El gris #595959 cumple AA por fórmula (7:1), pero con el
grosor 300 de Plus Jakarta Sans a 12-13 px se lee justo (comprobado en pantalla a 1×). Decisión del
usuario (06-12-2026): *"si no da para aa hacerlo negro ese texto pequeño y avanza"*. Se aplica:
migas, metadatos y recuentos van en `color-texto-meta` (#111111; blanco en contexto oscuro),
manteniendo su grosor. Las etiquetas ya eran negras sobre #F2F2F2. Siguen en gris solo los
estados que lo significan (desactivado, agotado, valor de filtro con 0 resultados) y el texto
secundario de 14 px o más.

Reglas: la mayúscula la pone el CSS (`text-transform`), el texto se escribe normal; nombres de
producto nunca en mayúsculas; mínimo de texto público 12 px; interlineado ≥ 1,5 en párrafos; medida
≤ 70 caracteres; todo en `rem`; titulares sin guiones automáticos (`hyphens: manual`), con
`overflow-wrap: break-word`.

### 3.4 Títulos comerciales y H1 de SEO

- **H1 (SEO)**: uno por página, visible, con la palabra clave. Sin título comercial, el H1 toma el
  estilo de título de página (`titulo-pagina`, mayúsculas, 600).
- **Título comercial**: frase de marca (portada, hubs, landings de regalo, temporada). Se marca como
  `<p class="display">`, no como encabezado. Con título comercial, el H1 va **encima como antetítulo**
  (13/16 px, mayúsculas, +0,1 em) y el título comercial debajo, en `display`. El orden del código es el
  visual (`<hgroup>` opcional). Un solo título grande por pantalla.
- Ambos los aprueba el usuario (campo `titulo_comercial` por idioma en el panel, vacío por defecto;
  máximo 40 caracteres para que quepa en dos líneas a 375 px).
- Prohibido: H1 oculto o duplicado, título comercial como encabezado o dentro de una imagen.

---

## 4. Espacio, rejilla, formas y movimiento

### 4.1 Espaciado (base 4 px; no hay otros valores)

`esp-1` 4 · `esp-2` 8 · `esp-3` 12 · `esp-4` 16 · `esp-5` 20 · `esp-6` 24 · `esp-8` 32 · `esp-12` 48 ·
`esp-16` 64 · `esp-24` 96 px. (El boceto declara `--esp-10: 40px` sin usarlo: no existe.)

Márgenes de página: 16 px en móvil y 32 px en escritorio, también dentro de los bloques a sangre.
Entre secciones: 32 px (móvil) y 64 px (escritorio); antes del pie, 64/96 px.

### 4.2 Rejilla y puntos de corte

| Punto | Ancho | Columnas | Margen | Notas |
| --- | --- | --- | --- | --- |
| base | 320-639 px | 4 | 16 | Diseño de referencia 375 px; sin desplazamiento horizontal a 320 px |
| `md` | 640-1023 px | 8 | 16 / 24 (pendiente, PENDIENTES §11) | |
| `lg` | 1024-1279 px | 12 | 32 | Menú horizontal, columnas 7/5 |
| `xl` | ≥ 1280 px | 12 | 32 | Ancho máximo del contenido `ancho-pagina` 1280 px |

Los componentes cambian de forma con consultas de contenedor (`@container`). En el boceto, el salto a
escritorio está a 900 px de contenedor porque solo hay marcos de 375 y 1280 px; en código, el diseño
de escritorio empieza en `lg`.

### 4.3 Tamaños táctiles y de control

| Token | Valor | Uso |
| --- | --- | --- |
| `tactil-min` | 44 px | Mínimo de cualquier objetivo propio (enlaces sueltos, botones de icono sin borde, Guardar) |
| `control-alto` | 48 px | Campos, casillas, tallas |
| `boton-alto-l` / `-m` / `-s` | 48 / 40 / 32 px | Botones L, M, S (zona táctil de M y S ampliada 4 px por lado) |
| `ancho-panel` | 440 px | Ancho máximo del drawer |
| `ancho-aviso` | 480 px | Ancho máximo del modal |
| `ancho-pagina` | 1280 px | Ancho máximo del contenido |
| `icono-s` / `-m` / `-l` | 16 / 20 / 24 px | Iconos |

Migas: objetivo de 24 px (WCAG 2.5.8). Opciones del asistente: 72 px de alto mínimo.

### 4.4 Formas, líneas y capas

| Token | Valor | Uso |
| --- | --- | --- |
| `radio-boton` | 0 | Botones, botones de icono, chips, tramos, tallas |
| `radio-campo` | 0 | Campos y buscador |
| `radio-pastilla` | 0 | Etiquetas |
| `borde-control` | 1 px | Borde de controles |
| `borde-linea` | 1 px | Todas las líneas (separadores, carrusel, drawer, notas con línea, error de sección) |
| `regla-acento` | 3 px | Regla izquierda verde de "Respuesta corta" |
| `foco-ancho` | 4 px | Grosor visible de la línea de foco pegada |
| `foco-separacion` | 2 px | Separación del anillo de foco en elementos rellenos |
| `z-capa-inferior` / `z-desplegable` / `z-velo` / `z-dialogo` / `z-nota` | 20 / 30 / 40 / 41 / 60 | Capas |

Sin sombras, sin degradados (salvo `velo-foto`), sin esquinas redondeadas.

### 4.5 Movimiento

| Token | Valor | Qué se anima |
| --- | --- | --- |
| `dur-instante` | 80 ms | Botón al pulsar (baja 1 px) |
| `dur-rapida` | 120 ms | Colores de botón, chip, opción |
| `dur-base` | 200 ms | Icono del botón que entra; flecha de acceso que avanza 4 px; idea de la ruleta |
| `dur-lenta` | 320 ms | Drawer, modal, capa inferior, entrada al hacer scroll (C-05), barra del carrusel |
| `dur-ruleta` | 900 ms | Cambio rápido de ideas de la ruleta (≤ 1 s) |
| `intervalo-carrusel` | 5 s | Carrusel que avanza solo |
| `curva-salida` / `curva-entrada-salida` | cubic-bezier(.2,.8,.2,1) / cubic-bezier(.45,0,.2,1) | Lo que entra / lo que se va |

Con `prefers-reduced-motion: reduce` todas las duraciones pasan a 0 (también la ruleta y la entrada al
hacer scroll). Solo se animan `transform`, `opacity` y colores, nunca `width`, `margin` ni `padding`.
Todo lo que se mueve solo más de 5 s tiene pausa visible; nada parpadea. El asistente espera 250 ms
tras el toque para que se vea la opción elegida (también con reducir movimiento).

---

## 5. Foco (una sola línea; WCAG 2.4.7, 2.4.11 y 1.4.11)

| Elemento | Foco | Contraste |
| --- | --- | --- |
| Botón de contorno, campo, buscador, opción del asistente, talla, tramo | El borde de 1 px pasa a `color-foco` y una sombra de 3 px lo lleva a 4 px, pegado | 18,88:1 |
| Botón negro relleno y cualquier elemento elegido en negro (chip, tramo, talla u opción pulsados) | Anillo de 2 px separado 2 px (opción A del usuario) | 18,88:1 con el blanco que lo rodea |
| Dentro de contexto oscuro | Lo mismo en blanco (`color-foco-sobre-oscuro`) | 18,88:1 sobre negro; ≥ 4,74:1 sobre foto |
| Campo con error | Línea roja #B42318 de 4 px y fondo #FBF3F2 | 6,01:1 |
| Enlaces, botones de icono sin borde, títulos con `tabindex="-1"`, regiones desplazables | Contorno de 2 px separado 2 px (botón de icono sin borde: hacia dentro) | ≥ 18:1 |

Reglas: solo con `:focus-visible`; nunca `outline: none` sin `outline: 2px solid transparent` (modo de
contraste alto); todo contenedor con `overflow` deja 4 px libres alrededor de los controles; el pie de
un diálogo va fuera de la zona que se desplaza; la cabecera no es fija, así nada tapa el foco.

---

## 6. Iconos, logo, favicon y fotos

- **Iconos**: Phosphor (MIT) en grosor **Light**, `currentColor` (negro, o blanco en contexto oscuro),
  sin tritono ni color, salvo el icono de aviso (`color-aviso-icono`) y el corazón de
  Guardar (`color-guardado`, relleno cuando está pulsado). Tamaños 16/20/24 px; todas las flechas son
  la misma a 20 px. Paquete `@phosphor-icons/react` con `weight="light"` por defecto en el componente
  `Icono` (un solo sitio para cambiarlo). Icono suelto solo con nombre accesible y nota (C-10); junto a
  un texto, `aria-hidden="true"`.
- **Logo**: solo el nombre configurado, en texto: Plus Jakarta Sans 600, caja normal, −0,03 em,
  20 px (móvil) y 24 px (escritorio); negro sobre blanco y blanco en el pie. Sin dibujo, sin círculo.
  Accesibilidad: `<a href="/">{marca}<span class="sr">, inicio</span></a>`, sin `aria-label`.
- **Favicon**: el icono `soccer-ball` de Phosphor en grosor Light, #111111, SVG en
  `<link rel="icon">` (usuario: "fino").
- **Fotos**: de bancos gratuitos con licencia comercial (Unsplash, Pexels), de **acción en el campo**,
  con jugadoras y niñas, nítidas y con movimiento; nada de estadios vacíos ni posados; sin marcas
  visibles ni menores identificables; créditos (foto, autor y web) en un anexo de los textos legales, no sobre la foto (usuario, 12-12-2026). Van en el
  héroe, en los bloques con foto y en los huecos que antes eran ilustraciones (accesos, opciones del
  asistente, guías). Mientras falta una foto: hueco gris con la línea "Foto prevista: …". Las fotos de
  producto siguen siendo las de los feeds y Amazon, sin recortar (`object-fit: contain`).
- **Producto sin foto**: hueco #F2F2F2 con el tipo en mayúsculas pequeñas ("BOTAS"), 12 px 600.
- **Sin ilustraciones** en ninguna parte (tampoco en estados vacíos, ruleta ni imagen para compartir).

---

## 7. Componentes

Formato: aspecto (tokens) · comportamiento y accesibilidad. Nombre de código en `ARCHITECTURE.md`
§3.1. Estados, textos y recorridos de pantalla en `08-ui.md`.

### 7.1 Contrato de datos (QA-05, R-MODELO)

Los componentes marcados **[datos]** no tienen listas ni textos fijos: reciben la definición del tipo
(tipo jerárquico, `sizeKind` = no necesita / según edad / hay que saber, `comparable`, atributos con
etiqueta, sigla, ayuda, unidad, `filtra`/`compara`/`enFila`, `exigeFuente`, presentación de filtro y
orden). El valor se muestra "etiqueta (sigla)": "Césped artificial (AG)"; sin dato, no se pinta (en el
comparador, "Sin dato"); `exigeFuente` sin fuente = no existe para la interfaz. Menú, accesos,
preguntas del asistente, sinónimos e ideas de la ruleta también son datos.

### 7.2 Átomos

**Botón** (`Boton`)
- Variantes: **primario** (negro relleno, texto blanco), **secundario** (blanco, borde negro de
  1 px). En contexto oscuro: primario blanco relleno con texto negro; secundario contorno blanco. Sin
  variante "peligro" en la web pública. Recto, letra 400 en caja normal.
- Tamaños: **L** 48 px, 15 px, padding 8/24 (acción principal del bloque, ofertas, drawers); **M**
  40 px, 14 px, padding 4/16 (filas, segmentados, tramos, chips); **S** 32 px, 13 px (controles
  pequeños). Zona táctil de M y S ampliada 4 px por lado con un pseudoelemento.
- **Icono a la derecha** (flecha, salida, carrito, ajustes, regalo, barajar…), 20 px (16 en S), en un
  hueco **siempre reservado** de 28 px: en reposo con ratón el texto está desplazado 14 px y el icono
  invisible; al pasar el ratón o enfocar, el texto se desliza y el icono entra (`dur-base`, solo
  `transform` y `opacity`). Sin ratón (`hover: none`) el icono se ve siempre. **Nunca cambia de ancho
  ni empuja a sus vecinos**; si su texto cambia, conserva el ancho del texto más largo.
- Estados: hover (primario #333333; secundario fondo #F2F2F2) · pulsado (baja 1 px) · foco (sección 5)
  · `aria-pressed` (negro) · desactivado solo mientras procesa (`aria-disabled`, texto que dice qué
  pasa, colores de token, nunca opacidad).
- Una línea: textos cortos; con letra ampliada puede partir antes que desbordar (nunca `nowrap`,
  `overflow: hidden` ni puntos suspensivos). En escritorio, ancho de su texto (mínimo 240 px cuando
  es la acción del bloque); en móvil, ancho completo si es la acción del bloque.
- Nombre accesible = texto visible (verbo + objeto, igual en todo el flujo).

**Botón de icono** (`BotonIcono`): sin borde, 44 × 44 px (X de cerrar, ‹ volver, compartir,
corazón, lupa, menú); con borde de 1 px, 32 px visibles y zona de 40 px (flechas y pausa del
carrusel). Siempre con nombre accesible y nota C-10. Sobre negro, contorno blanco (discontinuo si
está desactivado).

**Botón de información** (`BotonInfo`): 24 px visibles, zona de 36 px; icono de reloj (precio
comprobado) o triángulo naranja (precio antiguo). Su `aria-label` es el texto completo ("Precio
comprobado hace 3 días: puede haber cambiado. Confírmalo en la tienda."); abre la nota al tocar,
con Enter y al pasar el ratón.

**Enlace** / **EnlaceAccion**: subrayado de 1 px separado 0,2 em, 2 px al pasar el ratón; mismo color
que el texto. Enlace suelto con alto mínimo de 44 px. **EnlaceRotulo**: "VER TODO →", 12 px rótulo.

**Etiqueta** (`Etiqueta`): rectángulo #F2F2F2 sin borde, 12 px 600 negro, alto 24 px, padding 0/8,
icono de 16 px opcional; puede partir línea. Talla [datos]: "Hay que saber su talla" (icono regla) y
"Elige según su edad" (solo con fuente aprobada); "No necesita talla" ya no se muestra.

**Campo y buscador** (`Campo`, `Buscador`): rectángulo, borde #767676 de 1 px, fondo blanco siempre,
48 px de alto mínimo (nunca `height` fija), padding lateral 16 px, texto 16 px 300. Etiqueta visible
encima (en el buscador de cabecera, solo para lectores, "Buscar en {marca}", asociada con `for`/`id`).
Placeholder corto en #595959 con opacidad 1, nunca como etiqueta. Error: borde rojo, icono y texto
debajo en rojo (`aria-invalid`, `aria-describedby`), hueco del mensaje reservado; foco rojo con fondo
#FBF3F2.

**Chip** (filtro aplicado): 32 px en la fila de lo aplicado (zona de 40 px), negro con texto blanco
13 px 600 y X; "Quitar todos" como chip de contorno al final. Nombre "Quitar filtro: …".

**Tramo** (precio de regalo): botón de alternancia de 40 px con borde negro de 1 px, 14 px 500;
activo negro. En móvil, fila que se desliza en horizontal.

**Casilla** (filtro): 24 px, `accent-color` negro, fila de 48 px con línea de 1 px; recuento "(12)"
en metadato; con 0 resultados, desactivada en gris con el 0 visible.

**Talla** (selector): rejilla de 72 px mínimo, borde negro de 1 px, 48 px de alto, 600; elegida negra;
agotada con borde gris y texto gris. `role="radiogroup"`.

**Opción del asistente** (`OpcionAsistente`): botón rectangular a todo el ancho, borde #767676 de
1 px, hueco de foto de 56 px, título 18 px y ayuda 14 px gris; al pasar el ratón, borde negro;
elegida (`aria-pressed`) negra con texto blanco. Salidas ("No lo sé", "Juega en varios") sin foto,
peso 500, nunca escondidas. Separación de 8 px entre opciones.

**Precio** (`Precio`): 15 px 600, cifras tabulares. "Desde X € en N tiendas"; sin cifra (Amazon sin
API): "Precio: consúltalo en Amazon" (14 px 500). Solo precios válidos en "desde", listas, filtros y
datos estructurados.

**Rótulo** (`Rotulo`): 12 px, mayúsculas, +0,08 em; negro sobre blanco, verde #22B35B en el pie.

**Línea** (`Linea`): 1 px; #D6D6D6 entre filas, negra al abrir una lista o grupo.

**Foto** (`Foto`): `src`, `alt`, `descripcion`, velo opcional (`velo-foto`); mientras carga o si
falta, `color-hueco-foto` (gris claro sobre blanco, con "Foto prevista: …"); sin crédito encima (anexo legal,
12-12-2026).

**Nota** (`Nota`, tooltip, C-10): negra, texto blanco 13 px 400, máximo 260 px, recta. Repite el
nombre accesible del control (`aria-hidden`). Aparece al pasar el ratón o con foco de teclado; se
puede pasar el ratón por encima; Escape la cierra sin mover el foco (el segundo Escape cierra el
drawer o modal); se coloca encima del control (o debajo si no cabe) sin taparlo. WCAG 1.4.13.

### 7.3 Moléculas

**Migas** (`Migas`): `nav aria-label="Migas de pan"` + `ol`; 12 px, mayúsculas, +0,04 em, 400,
`color-texto-meta`; separador "/" decorativo; enlaces subrayados de 1 px; la actual con
`aria-current="page"` sin enlace. Una línea siempre: si no caben, solo "‹ nivel anterior". Es el
único elemento para volver (no hay "Volver a…"). JSON-LD `BreadcrumbList` con la ruta completa.

**Título de página** (`TituloPagina`): ver 3.4. Cabecera compacta en páginas con productos en la
primera vista (20/32 px).

**Aviso de precio** (`AvisoPrecio`): comprobado ≤ 24 h → reloj (botón de información) con nota
"Comprobado hoy a las 9:40"; > 24 h → aviso corto (v3.1, sin fondo): triángulo #C84A00 + "Hace 3 días"
en #A63A00 500 13 px + nota completa; > 7 días → igual, pero solo en su fila de la tabla (no cuenta para nada). La fecha viaja en
`<time datetime>` y el texto relativo se calcula en el dispositivo.

**Fila de oferta** (`FilaOferta`) y **grupo** (`GrupoOfertas`): tienda 16 px 600 y precio; línea 2
"Disponible" (en negro) en metadato; comprobación. Botón "Ver en [tienda]": primario solo en la
primera oferta comprobada, secundario en el resto; L, ancho completo en móvil. Grupos con rótulo:
"Precios comprobados", "Precios sin comprobar recientemente", "Sin precio en nuestra web", "Agotado"
(texto gris, sin botón). Grupo vacío no se pinta. Enlace `rel="sponsored nofollow"`,
`target="_blank"`, "(se abre en otra pestaña)" oculto + icono de salida. Al pulsar: 2 s desactivado
"Abriendo la tienda…" anunciado en la región de estado.

**Segmentado** (`Segmentado`, C-06): `role="group"` con nombre; botones M pegados (cada uno solapa
1 px al anterior); el enfocado sube con `z-index`; elegido en negro. Barra del listado: "Filtrar"
negro relleno con icono de ajustes y "Ordenar" con borde gris #767676 (negro al pasar el ratón).
Desde la v3.1 la barra ya no lleva "Comparar": cada fila tiene su botón de icono (ver `FilaProducto`). Variante ancha: reparte el ancho en móvil.

**Item de carrusel** (`ItemCarrusel`): línea vertical de 1 px a la izquierda y 12 px de aire (salvo
galería); entra con C-05.

**Tesela** (`Tesela`, producto en carrusel): imagen 1:1 sobre #F2F2F2 con Guardar en la esquina,
nombre 15 px 600 (enlace de toda la tesela), motivo en metadato, precio + comprobación.

**Colección** (`Coleccion`) y **Acceso** (`Acceso`): índice tipográfico, no tarjeta. Título 16 px
600 en mayúsculas (acceso: 20 px en escritorio) + descripción en metadato + flecha de 20 px que avanza
4 px. Acceso de portada con foto (56 px en móvil, 16:9 en escritorio). **Colecciones dentro de un
bloque negro o con foto: solo texto y flecha, sin imagen.**

**Desplegable** (`Desplegable`, C-07): `details`/`summary` nativos, `summary` de 44 px con +/−,
contenido en el HTML; variante de sección con `summary` de 20 px 600.

**Nota emergente** (`NotaEmergente`, C-07): botón con `aria-expanded` que muestra un párrafo negro de
13 px en el flujo, debajo; se abre al pulsar; objetivo de 24 px.

**Respuesta corta** (`RespuestaCorta`): regla izquierda verde #198443 de 3 px, rótulo "RESPUESTA
CORTA" (es un H2), 1-3 frases de 16 px 300; opcional "Qué mirar" en tres puntos. Sin caja.

**Firma** (`Firma`): "Actualizado el dd/mm/aaaa · Equipo {marca}" en metadato, con `<time>`.

**Aviso en línea** (`AvisoLinea`, código `InlineAlert`; opción C, v3.1), siempre sin fondo y 13 px 500:
- `short` (aviso corto, dentro de una línea: "Hace 3 días", "Agotado"): icono Phosphor Light de aviso
  en `color-aviso-icono` #C84A00 y texto en `color-aviso-texto` #A63A00 (6,51:1). Sin línea.
- `alert` (mensaje largo, en bloque: talla agotada, fallo al cargar, sin datos de talla): línea
  izquierda de 3 px (`borde-regla`) en #C84A00, 12 px de aire a la izquierda, icono #C84A00 y texto
  negro #111111; la parte que deba destacar, en `<strong>` 600.
- `note` (relajación del asistente, plazos): icono + texto en negro, sin naranja.
En contexto oscuro (pie, modal, bloque negro) los dos naranjas pasan a #FF6A13 y el negro a blanco, sin
cambiar de clase. Errores: no usan este aviso (rojo #B42318, en el campo o en `role="alert"`).
Nota con línea: línea izquierda de 1 px negra, sin fondo.

### 7.4 Organismos

**Cabecera** (`Cabecera`): blanca, sin líneas. Logo a la izquierda; buscador (visible en portada, lupa
en interiores) y botones de icono a la derecha; en escritorio, menú en una segunda fila: 14 px 500 en
mayúsculas +0,02 em, objetivos de 44 px, actual con subrayado de 2 px. En móvil, botón Menú → drawer a
pantalla completa con índice de 20 px 500 en mayúsculas y líneas de 1 px. Menú [datos] (Regalos ·
Botas · Fútbol sala · Balones · Guantes de portero · Espinilleras · Camisetas · Entrenador y árbitro ·
Guías; "Más" si hay más de 9); navegación tipo "disclosure", no `role="menu"`. No es fija.

**Pie** (`Pie`): negro a sangre; logo de texto blanco (600); columnas con rótulo verde #22B35B,
enlaces blancos de 13 px con objetivos de 44 px; aviso de afiliación, frase de Amazon, firma y
"Configurar cookies" en metadato (blanco). v3.1 (usuario, 08-12-2026: "letras muy bastas"): párrafos
y enlaces a 300, rótulos a 500; línea final separada por una línea de 1 px con "© {año} {marca}"
(nombre de la configuración, año del sistema) y enlaces a Aviso legal, Privacidad y Cookies
(`nav` "Textos legales", 13 px, objetivos de 24 px).

**Héroe** (`Heroe`): portada, foto a sangre con `velo-foto` (420 px de alto en móvil, 560 px en
escritorio); antetítulo H1 blanco; título comercial `display`; texto 16 px. Variante compacta
(regalos): título y, solo en escritorio, foto 4:3 al lado.

**Accesos** (`Accesos`) [datos]: "Para mi hijo o hija · Para regalar · Para mí", filas en móvil y 3
columnas con líneas de 1 px en escritorio; toda la fila es el enlace.

**BloqueDestacado** (`BloqueDestacado`): a sangre, contenido en la rejilla (16/32 px); **negro** o
**con foto** (`velo-foto`; créditos en el anexo legal). Botón primario blanco, secundario contorno
blanco, foco blanco. Nunca listas de productos sobre foto. Reparto aprobado: con foto, temporada
("Regalos") y "Cómo elegimos"; negro, "Ideas por edad y para quién", "¿Para quién es?", "¿No sabes
cuál elegir?", banda "Te han compartido…", ruleta, "Si no sabes su talla" y "Balones por talla".
"Por tipo de producto", sobre blanco. Entre dos bloques oscuros, aire blanco (32/64 px).

**Carrusel** (`Carrusel`, C-01, un solo componente): `section` con
`aria-roledescription="carrusel"` y nombre; título de sección sin línea debajo; pista con
`scroll-snap` y 4 px libres (72 % por elemento en móvil; 4 por vista en escritorio, 5 en
colecciones); pie con posición "1–4 / 8" (12 px, +0,04 em), barra de progreso de 2 px (negra; blanca
sobre foto; **verde sobre negro**) y flechas de 32 px a la derecha (`aria-disabled` en los extremos;
su hueco se mantiene aunque no haya desplazamiento). La región de estado dice "Mostrando 1 a 4 de 8".
**Solo "Ideas por edad" avanza solo** (cada 5 s, "01 / 08") y tiene botón de icono Pausar/Reanudar.

**Drawer** (`Drawer`, C-02): `role="dialog"`, `aria-modal`, título 20 px 600 en mayúsculas con
`tabindex="-1"`; X de 44 px; cuerpo con scroll y 4 px libres; pie fuera del scroll (puede pasar a dos
filas). Recto, sin borde: lo separa el velo `color-velo`. Ancho `min(ancho-panel, 100% − 48 px)`: en
móvil queda una franja de velo de 48 px que cierra al tocarla. **Entra por la derecha**; `--izq`
(**Filtrar** y **Tus respuestas / Cambiar respuestas**) entra por la izquierda; `--pantalla` (menú)
a pantalla completa. Foco inicial en el título o el control marcado, Tab atrapado, Escape / X / velo
cierran y el foco vuelve al disparador; el resto queda `inert`; una sola capa a la vez.

**Modal** (`Modal`, C-03, avisos): negro, recto, texto blanco, título 22 px 600 en mayúsculas,
`ancho-aviso`, centrado; botón principal blanco y secundario contorno blanco; foco blanco.
`alertdialog` si borra datos (foco inicial en la opción menos destructiva).

**Fila de producto** (`FilaProducto`) [datos]: forma principal de listar. Rejilla
`96px minmax(0,1fr) 44px` (móvil) y `128px minmax(0,1fr) 44px` (escritorio; v3.1, antes 72/96),
16 px de aire arriba y abajo en móvil y 24 px en escritorio, 16 px entre columnas: imagen sobre
#F2F2F2, nombre 15 px 600 (único enlace, área extendida), motivo en metadato, etiquetas, precio +
comprobación, Guardar en su propia columna de 44 px y, debajo, "Comparar" como botón de icono de 44 px
(Phosphor Light `scales`, `aria-pressed`, nombre "Comparar: {producto}"; pulsado, negro con icono
blanco), siempre visible (v3.1; ya no hay modo comparar), solo en tipos comparables y nunca en regalos. Líneas de 1 px #D6D6D6. Variante numerada solo con orden editorial real.
Al menos 3 filas visibles en la primera pantalla del móvil.

**Tabla de ofertas** (`TablaOfertas`): antes, complementos y "¿Te ha ayudado?"; resumen "Desde X € en
N tiendas · Mostrando talla 43 · Cambiar" (precio 24 px); grupos (7.3); aviso de afiliación en una
línea; "¿El precio no coincide? Avísanos" una vez; "Plazos y cambios: consúltalos en la tienda".

**Lo aplicado** (`ResumenAplicado`, C-11): en el listado, chips en una fila deslizable con "Quitar
todos" al final (el foco pasa al siguiente chip); en el resultado del asistente, las 4 respuestas en
una línea deslizable ("Un niño o una niña · Césped artificial · …") con el botón de icono de ajustes
pegado a ellas que abre el drawer "Tus respuestas" por la izquierda.

**Compartir** (`Compartir`): botón "Compartir" (nunca otro texto, regla de menores); hoja del sistema
(`navigator.share`) o drawer con **WhatsApp, Correo y Copiar enlace**, cada uno con icono y nombre a
la vista; al copiar, "Enlace copiado en el portapapeles" bajo el campo y en la región de estado.

**Guardar**: corazón de 24 px en botón de 44 px (`aria-pressed`, "Guardar en mi lista: {producto}"),
naranja `color-guardado`, relleno al pulsar; mensaje en línea "Guardado en tu lista. … Deshacer" en
región de estado, sin desaparecer solo.

**Bandeja de comparar** (`BandejaComparar`): capa inferior blanca con línea superior de 1 px;
"Comparar (2 de 3)", miniaturas con "Quitar", botón primario "Comparar" (desde 2); mensajes en su
región de estado. Aparece al marcar el primero. v3.1: enlace de acción "Quitar todos" junto al botón;
vacía la bandeja con "Quitados de la comparación. Deshacer" en su región de estado (sin desaparecer
sola; la bandeja sigue a la vista hasta que se marca otro producto).

**Ruleta** (`Ruleta`): bloque negro, solo si hay **más de 6** ideas para la edad y el tramo; rótulo,
título, línea de criterio, botón blanco "Ruleta de regalos" con icono de barajar. Sin rueda: el
"giro" es el cambio rápido de ideas (≤ 1 s, nada con reducir movimiento) en un **hueco reservado**
(nombre 3 líneas, motivo 2, etiqueta 1; con `min-height` en rem). Nunca repite la anterior. La
primera idea lleva el foco a su nombre; "Otra idea" deja el foco en el botón y anuncia la idea en la
región de estado.

**Pregunta del asistente** (`PreguntaAsistente`): ‹ (pregunta anterior) y X (salir) como botones de
icono; progreso de 4 segmentos de 4 px (hechos negros, actual verde #198443, `aria-hidden`) + "Pregunta
2 de 4"; pregunta como H1 en estilo de título de página (mayúsculas 600), foco en él al cambiar;
ayuda; opciones. En escritorio, foto en la columna lateral.

**Sección de preguntas frecuentes** (`SeccionFAQ`): desplegables con todo el contenido en el HTML y
`FAQPage` en JSON-LD.

**Estado vacío / error** (`EstadoVacio`, `EstadoError`): sin ilustración. Vacío: título 20 px 600 en
mayúsculas (foco al aparecer), explicación y acción (E3, E4, E7, E11, E12). Error de sección (E1):
línea izquierda roja de 1 px, icono y texto en `role="status"` y "Reintentar". 404: H1, buscador y
accesos.

**Esqueleto** (`Esqueleto`): bloques #F2F2F2 con la forma exacta del componente; sin brillo animado.

**Categorías** (`Categorias`), **TablaGuia**, **Capa inferior**, banner de cookies y newsletter:
- Capa inferior: una sola visible (cookies > bandeja > newsletter); blanca, línea superior de 1 px;
  fija `--alto-capa-inferior` y la página aplica `scroll-padding-bottom` igual.
- Cookies: no modal, primero en el orden del documento; "Aceptar" y "Rechazar" con el mismo estilo
  (secundarios iguales) y "Configurar" como enlace.
- Newsletter: campo de correo, casilla sin marcar, "Para apuntarte tienes que tener 14 años o más",
  estados de envío y confirmación en región de estado; solo el error de servidor usa `role="alert"`.
- Tabla de guía: `table` con `caption` y `th scope`, líneas de 1 px; si no cabe, contenedor
  desplazable con foco y nombre.

**Panel interno**: mismos tokens, controles, foco y tamaños táctiles; sin título comercial, sin fotos
de banco y con densidad mayor (filas de 40 px con objetivos de 44 px). No participa de la cascada (8).

**Rejilla de productos** (`RejillaProductos`): 2 columnas en móvil, 4 en escritorio, con `Tesela`. No
sale en las pantallas aprobadas, pero es uno de los tres formatos del bloque de productos del panel
(carrusel, rejilla o filas; 09b, pregunta 4 = A). La tarjeta editorial se quita (pregunta 2 = A).

### 7.6 Navegación, listado y comparador (v3.2, ronda 5)

Alta de los componentes propuestos por ui-agent (08-ui, "Navegación y listado", §4, y "Comparador",
"Componentes"), con las variantes que eligió el usuario. Nombre en código entre paréntesis.

| Componente | Nivel | Qué es |
| --- | --- | --- |
| `GrupoEnlaces` (`LinkGroup`) | Molécula | Rótulo de 12 px 600 en mayúsculas (`Overline`) + lista de enlaces nombrada por él (`aria-labelledby`). Por defecto 14 px 300 y 32 px de alto (megamenú, columna del listado); `grande` 16 px y 44 px (menú del móvil). Página actual: 600 y subrayada, con `aria-current="page"` (no solo color) |
| `EnlaceActual` (`CurrentLink`) | Átomo | Enlace de navegación que se marca solo como página actual (la cabecera va en el layout y no sabe en qué página está). Lo usan `GrupoEnlaces` y `Subcategorias` |
| `FotoCategoria` (`CategoryPhoto`) | Molécula | Foto de banco 4:3 con velo, nombre de la categoría (16 px 600, mayúsculas) y "Ver todas…" con flecha, en blanco. Sin foto: hueco gris "Foto prevista: …" (`PlannedPhoto` con `fill`) y texto negro arriba. Sin crédito encima |
| `Megamenu` (`MegaMenu` + `MegaPanel`) | Organismo | Barra de escritorio: un botón disclosure por categoría (14 px 500, mayúsculas, flecha `caret-down` que gira) y Guías como enlace. Panel blanco a todo el ancho bajo la cabecera (`light-context` aunque la cabecera vaya sobre la foto), con `FotoCategoria` en una columna de 240 px y los grupos en 4 columnas. Variante elegida: con foto (1 A) |
| `MenuNiveles` (`LevelMenu`) | Organismo | Menú del móvil en el drawer de Menú: filas de 20 px 500 con `caret-right`; al tocar una, su nivel ("Menú" con `caret-left` para volver, título h3 que recibe el foco, `FotoCategoria` y `GrupoEnlaces` grandes). El acordeón (1 B) no se programa |
| `Subcategorias` (`Subcategories`) | Molécula | Columna de 240 px a la izquierda del listado en escritorio (h2 con el nombre del hub, "Todas…" y `GrupoEnlaces`) y, en el móvil, fila desplazable de chips-enlace bajo el H1 (13 px 400, un escalón por debajo de Filtrar; la actual, negra rellena) |
| Chip como enlace (`chipClassName({ link: true })`) | Átomo (variante) | La forma del `Chip` para enlaces: 400 en vez de 500, sin X |
| `TablaComparar` (`CompareTable`, dentro de `CompareView`) | Organismo | `<table>` real del comparador: fila 1 con imagen (64/96 px) y X "Quitar de la comparación: {producto}"; fila 2 con los nombres en `th scope="col"`, fija arriba al desplazar con línea negra de 1 px (`CabeceraComparar`); un `tbody` por fila con su rótulo (`th scope="rowgroup"`, 12 px 600 mayúsculas) encima de los valores y `headers` en cada celda; "Sin dato" en gris. Columnas de 280 px en escritorio, ancho fijo en el móvil. `CompareView` añade H1 + Compartir, avisos, "Solo diferencias" / "Añadir más", región de estado con Deshacer y la frase de afiliación |
| `PrecioComparar` (`ComparePrice`) | Molécula | Celda de precio: `Precio` + comprobación, tienda en metadato, botón primario compacto (md) de salida y "Todas las tiendas"; Amazon sin cifra + "Ver en Amazon"; agotado: aviso corto + "Ver alternativas"; más de 7 días: "Sin precio comprobado" + "Todas las tiendas" |
| `Migas` con página actual sin enlace (`currentLabel`) | Molécula (variante) | La última miga como texto con `aria-current="page"` (comparador: su URL cambia al quitar productos) |
| `Esqueleto` columnas (`Skeleton kind="compare"`) | Organismo (variante) | 3 columnas grises con imagen, dos líneas y botón (`aria-busy`) |

Tokens nuevos o cambiados:
- `ancho-aside` (`--spacing-aside`): 240 px (columna de subcategorías y columna de la foto del megamenú).
- `fila-img-grande` → `--spacing-row-image-lg` pasa de 128 a **140 px** (dos columnas de filas, 3 C); en
  el móvil sigue `--spacing-row-image` (96 px). No se crea `fila-img-grande-movil`: es el mismo valor.
- Utilidad `light-context`: devuelve los tokens de color a su valor de `:root` dentro de un contexto
  oscuro (panel del megamenú en la portada).
- Listado: filas en **dos columnas** en escritorio (32 px entre columnas), una en el móvil.
- `ancho-col-comparar` (`--spacing-compare-col`): 280 px, columna del comparador en escritorio.
- `--sticky-head-height` (variable sin espacio de nombres, la fija la tabla al medirse): alto de la fila
  fija de nombres; `html:has([data-sticky-head])` la usa como `scroll-padding-top` (2.4.11, foco no tapado).
- `OutboundLink` acepta `size="md"` (botón compacto del comparador).
- Átomo `FraseAfiliacion` (`AffiliateNote`, `placement` `footer` u `offers`): la frase de afiliación del
  pie y la de junto a los botones de tienda; una vez por pantalla (si hay `offers`, la del pie se oculta
  por base.css; usuario, 12-12-2026, ronda 5, 6 B).
- Precio de ejemplo "00,00 €" con espacio de no separación (no parte la línea antes de "€").

Iconos nuevos del juego Phosphor Light: `caret-down`, `caret-right`, `caret-left` (el comparador usa
`plus` y `x`, que ya estaban en el juego).

### 7.7 Regalos, asistente y guías (ronda 6 de dev-agent, 12-12-2026)

Alta en código de piezas ya especificadas (§7.2-§7.4, boceto 4, 5 y 6) y de las que faltaban para
programarlas. Nombre en código entre paréntesis.

| Componente | Nivel | Qué es |
| --- | --- | --- |
| `Tramo` (`TierButton`) | Átomo | §7.2: alternancia de 40 px, borde negro de 1 px, 14 px 500, activa negra (`aria-pressed`); en el móvil, fila que se desliza |
| `OpcionAsistente` (`FinderOption`) | Molécula | §7.2: botón a todo el ancho, borde de 1 px, hueco de foto de 56 px (gris mientras no haya fotos), título 18 px y ayuda 14 px; elegida negra. Salidas sin foto y 500 |
| `Desplegable` (`Disclosure`) | Molécula | `<details>` nativo con resumen de 44 px 600 y "+" que gira: "En esta guía" y "Cómo saber en qué campo juega" |
| `TablaGuia` (`GuideTable`) | Organismo | Región con nombre y foco que se desplaza en horizontal, caption visible, `th scope` de columna y fila. Sin filas con fuente aprobada, solo la nota (nunca una tabla inventada) |
| `Ruleta` (`Roulette`) | Organismo | §7.4: bloque negro, título, línea de criterio, botón blanco con `shuffle`; hueco reservado (`--spacing-roulette-name` 3 líneas, `--spacing-roulette-reason` 2, `min-h-tag` 1); giro = nombres cada `--duration-fast` durante `--duration-roulette` (los dos a 0 con reducir movimiento); foco al nombre la primera vez, anuncio después |
| `IdeasRegalo` (`GiftIdeas`) | Organismo | Tramos + "Si no sabes cuál elegir" (filas) + carruseles por tipo de idea + Ruleta tras el primero; tramo sin ideas con los tramos de al lado |
| `Asistente` (`BootFinder`) y `ResultadoAsistente` (`BootFinderResult`) | Organismo | Pregunta (‹, X, progreso de 4 segmentos, "Pregunta N de 4", pregunta como h2 en estilo de título con foco al cambiar, ayuda, opciones) y resultado (respuestas en una línea, "Cambiar respuestas", Compartir, filas; por campo si "No lo sé" o "Juega en varios") |
| `TusRespuestas` (`AnswersDrawer`) | Organismo | Botón de icono `sliders-horizontal` y drawer por la izquierda con las respuestas en `<dl>` y "Cambiar" en cada una |
| `MarcoCarrusel` (`CarouselFrame`) | Organismo | El Carrusel sin sus textos, para pintarlo también desde una isla de cliente (mismo HTML que `Carousel`) |
| Plantillas `Guia`, `Regalos`, `IndiceGuias`, `Asistente` | Plantilla | `GuideTemplate` (también "Cómo elegimos"), `GiftTemplate`, `ContentIndexTemplate`, `BootFinderTemplate` |

Tokens nuevos o cambiados:
- `--color-text-on-tag`: texto de la Etiqueta, negro también dentro de un bloque oscuro (su fondo sigue
  siendo #F2F2F2; antes, en "Si no sabes su talla", salía blanco sobre gris claro).
- `--spacing-roulette-name` y `--spacing-roulette-reason`: hueco reservado de la Ruleta, en rem.
- `--spacing-hero-photo`: 320 px, foto de la cabecera compacta de regalos (solo escritorio).
- `iconButtonClassName()` (Botón de icono como enlace: X "Salir del asistente") y
  `featureBlockClassName()` (Bloque destacado sin la foto, para la Ruleta) se exportan como clases.

Iconos nuevos del juego Phosphor Light: `shuffle`, `arrow-clockwise` ("Otra idea"), `clock`
(personalizados) y `sliders-horizontal` ("Cambiar respuestas").

### 7.8 Buscador, textos legales, cookies y 404 (ronda 7 de dev-agent, 12-12-2026)

Alta en código de las piezas de 08-ui "Pantallas públicas restantes" (respuestas del usuario del
12-12-2026: 1 A, 2 A, 3 B, 4 A, 5 A, 6 A, 7 A; 8 B sin programar). Nombre en código entre paréntesis.

| Componente | Nivel | Qué es |
| --- | --- | --- |
| `Buscador` con sugerencias (`SearchBox` + `SearchBoxEnhancer`) | Organismo | El Buscador de §7.2 como `combobox` ARIA 1.2 (`aria-autocomplete="list"`, `aria-expanded`, `aria-controls` solo con la lista). El campo se pinta en el servidor; la parte de cliente solo descarga las Sugerencias al acercarse. Sin JS, formulario GET a `/buscar/?q=` |
| `Sugerencias` (`SearchSuggestions`) | Organismo | Lista del combobox agrupada (Páginas, Productos, Guías y "Ver todos los resultados de «…»"; sin escribir, Búsquedas populares en chips y Accesos). Variante desplegable (escritorio, `--spacing-dropdown` de alto máximo y `--spacing-search-dropdown` de ancho mínimo, blanca también sobre la foto de la portada) y fija (pantalla completa del móvil). Lo escrito en negrita 600; opción activa con contorno de 2 px; número de sugerencias en `role="status"` |
| `DatoPendiente` (`PendingValue`) | Átomo | Hueco "[Titular]": borde discontinuo de 1 px `color-texto-etiqueta` y fondo `color-fondo-sutil`. Única línea discontinua del sistema, a propósito. Marca `data-legal-pending`: la compilación de producción falla si queda alguno |
| Etiqueta "Relleno" (`ExampleTag kind="placeholder"`) | Átomo | La Etiqueta "Ejemplo" con el texto "Relleno", para el texto legal sin redactar (`data-legal-placeholder`, también bloquea la compilación de producción) |
| `FilaAcceso` (`AccessRow`) | Molécula | Fila enlace con título, descripción y flecha (guías en `/buscar/`, "Mira en" del estado vacío) |
| `Tabla` (`DataTable`) | Organismo | Tabla genérica de `TablaGuia` (región desplazable con nombre y foco, caption, `th scope`); la usan TablaGuia, Créditos y Cookies |
| `Miniatura` (`PhotoThumbnail`) | Átomo | Foto de 64 × 48 px de la tabla de créditos |
| `Creditos` (`PhotoCredits`), `TablaCookies` (`CookieTable`), `DatosTitular` (`HolderDetails`) | Organismo | Créditos generados desde `credits.json` (enlaces externos con "(se abre en otra pestaña)"), tabla de cookies y datos del titular desde la configuración de marca |
| Plantilla `Legal` (`LegalTemplate`) | Plantilla | 3 B: en escritorio, columna fija a la izquierda (`--spacing-aside`, 240 px) con "En esta página" y "Textos legales" (el actual con `aria-current`); en el móvil, "En esta página" plegable bajo el título. "Actualizado el [Fecha]" |
| Plantilla `Busqueda` (`SearchTemplate`) | Plantilla | H1 "Resultados de «…»", contador, línea de sinónimo (2 A) o de corrección con "Buscar solo «…»", página destacada en bloque negro a sangre con "Ver la página" (1 A), productos (12 y "Ver más productos"), guías; vacío con "¿Querías decir…?", "Mira en" y búsquedas populares |
| `BannerCookies` (`CookieBanner`) | Organismo | 7 A: franja fija abajo a todo el ancho, borde superior de 1 px; "Rechazar" y "Aceptar" iguales (Botón secundario md) y "Configurar" como enlace. Primero en el orden del documento, no modal. Mientras se ve, el body reserva su alto y la Capa inferior (`data-bottom-layer`) se oculta |
| `PanelCookies` (`CookiePanel`) | Organismo | Drawer por la derecha con el aspecto del Drawer, hecho con `<dialog>` nativo (sin JS de React): Necesarias "Siempre activas", Analítica con Casilla sin marcar, pie "Rechazar todas" \| "Aceptar todas" iguales y "Guardar mi elección" principal |
| `AvisoConfirmacion` (`AlertDialog`, @repo/ui) | Organismo | El Modal de aviso (negro) como `role="alertdialog"`: Cancelar (foco inicial) y la acción. Primer uso: "¿Empezar de nuevo? Se borran tus respuestas." en el asistente |

Regla nueva, **errores sobre negro**: el rojo #B42318 no llega a 3:1 sobre #111111 (2,9:1). En
contexto oscuro (`dark-context`: pie, bloque negro, modal) `color-error` pasa al naranja
`color-aviso-sobre-oscuro` #FF6A13 (6,6:1) y `color-error-suave` a transparente; el texto del mensaje va
en blanco. `light-context` lo devuelve al rojo.

Tokens nuevos: `--spacing-search-dropdown` (420 px, ancho mínimo de la lista desplegable) y
`--spacing-dropdown` (`min(480px, 70vh)`, alto máximo). Variante `consent-pending:` (banner a la vista).

### 7.5 Comportamiento común

- **Regiones de estado**: todo mensaje que aparece sin mover el foco va en un `role="status"` presente
  y vacío desde el principio, con su hueco reservado.
- **Entrada al hacer scroll** (C-05): fundido y subida de 16 px, escalonada 80 ms; sin desplazamiento
  con reducir movimiento.
- **Palabras sustituibles por icono** ("Cerrar" → X, "Pausar" → pausa, "Volver" → ‹): con nombre
  accesible y nota. Textos largos acortados o en icono + nota que también se abre con el dedo y el
  teclado.

---

## 8. Reglas de composición y anti-patrones

### 8.1 Reglas

1. Fondo blanco por defecto; negro o foto solo en `BloqueDestacado`, héroe, modal, nota y pie.
   Ningún otro fondo (excepción: el rojo muy claro del campo con error).
2. Bloques de fondo siempre a sangre, con el contenido en la rejilla de 16/32 px; nunca dentro de una
   columna. Dos bloques oscuros seguidos (negros o con foto; el pie cuenta como oscuro) van pegados,
   sin aire blanco entre ellos (v3.1, usuario 08-12-2026; antes "aire blanco entre medias"). La regla
   está en el bloque (`data-dark-section` + variante `after-dark`), no en cada página.
3. Listas de productos siempre sobre blanco, en filas (listado) o teselas (carruseles).
4. Una acción principal (botón negro) por bloque visible; un título grande por pantalla; un H1 por
   página antes de cualquier H2.
5. Acciones en drawer (derecha; Filtrar y Cambiar respuestas por la izquierda); avisos en modal
   oscuro; una capa a la vez.
6. Sin líneas bajo los títulos ni en el menú; líneas de 1 px entre filas; línea vertical a la
   izquierda de cada elemento de carrusel.
7. Verde nunca mayor que una regla o una barra; naranja solo en avisos (icono, texto corto y línea
   de 3 px; nunca de fondo, v3.1) y en Guardar; rojo solo errores.
8. Sobre foto: texto blanco, botón blanco o contorno blanco, siempre con `velo-foto`.
9. Estado = texto (+ icono); campo antes que sigla; precio siempre con su comprobación; numeración
   solo con orden real; texto a la izquierda, sin justificar.
10. Botones en una línea, que no crecen ni empujan; en escritorio con el ancho de su texto.
11. "Comparar" solo en tipos comparables y fuera de regalos; "Compartir" siempre con ese texto.
12. La marca nunca está escrita en componentes ni textos (sale de la configuración).
13. Escala de importancia (v3.1, usuario 08-12-2026): un control que depende de otro nunca es más
    grande que él. Los chips de filtros aplicados son S (32 px, 13 px) bajo Filtrar y Ordenar (M,
    40 px); con controles S, los que dependen de ellos pasan a la Etiqueta (24 px).

### 8.2 Anti-patrones (bloqueantes en UI y código)

- `border-radius` distinto de 0; sombras; degradados (salvo `velo-foto`); tarjetas con borde y
  sombra.
- Cualquier color, tamaño, espacio o grosor fuera de los tokens; clases arbitrarias de Tailwind;
  estilos en línea (salvo parámetros de componente).
- Fondos verdes o naranjas; botones de color; texto verde sobre blanco; texto naranja que no sea
  #A63A00; texto sobre foto sin velo.
- Ilustraciones, logo dibujado, iconos de color o en tritono (salvo los dos naranjas permitidos),
  iconos en círculos.
- Fredoka, Atkinson, Outfit u otra familia; pesos 800-900; mayúsculas escritas en el texto en vez de
  `text-transform`; nombres de producto en mayúsculas.
- Texto pequeño (12-13 px) en gris #595959 salvo estados de desactivado o agotado.
- Botón que crece o empuja; `height` fija, `overflow: hidden`, `nowrap` o puntos suspensivos en
  texto; animar `width`, `margin` o `padding`.
- `outline: none` sin contorno transparente; foco con doble raya; desactivado con opacidad;
  placeholder como etiqueta; `aria-label` que no contiene el texto visible.
- Carrusel que se mueve solo sin pausa; información solo al pasar el ratón.
- H1 oculto o duplicado; título comercial como encabezado.
- Kits con estilo propio (temas de shadcn/ui, Bootstrap, Material…).

---

## 9. Mapeo a desarrollo

### 9.1 Tecnología

Tailwind CSS v4 con `@theme` (los valores de serie se vacían: `--color-*`, `--spacing-*`, `--radius-*`,
`--shadow-*`, `--text-*`, `--font-*`, `--tracking-*`, `--ease-*`, `--breakpoint-*`), condicionado al
presupuesto de peso (ARCHITECTURE.md §5.2); Radix UI Primitives (Dialog, Toggle Group) y Ariakit
Combobox, sin estilos; HTML nativo primero (`details`, `form` GET, `table`, `dl`); `next/font` para la
fuente; `@phosphor-icons/react` para los iconos. Marca en `packages/brand/brand.css`; tema en
`packages/ui/src/styles/theme.css`; foco, placeholder y reducir movimiento en `base.css`.

### 9.2 Tabla de equivalencias de tokens (diseño en castellano → código en inglés)

Nombres de diseño = los del boceto y de este documento. En código solo se usa la columna "Código"
(paso 9, pregunta 1 = A). Los que tienen espacio de nombres de Tailwind v4 generan clases; el resto
son variables CSS normales que usan los componentes.

| Diseño | Código | Clase de ejemplo |
| --- | --- | --- |
| `brand-ink` | `--brand-ink` | (solo en `brand.css` y `theme.css`) |
| `brand-paper` | `--brand-paper` | |
| `brand-acento` | `--brand-accent` | |
| `brand-acento-ui` | `--brand-accent-ui` | |
| `brand-alerta` | `--brand-alert` | |
| `brand-alerta-texto` | `--brand-alert-text` | |
| `brand-alerta-sobre-oscuro` | `--brand-alert-on-dark` | |
| `brand-fuente` | `--brand-font` | |
| `color-fondo` | `--color-background` | `bg-background` |
| `color-fondo-sutil` | `--color-surface-subtle` | `bg-surface-subtle` |
| `color-texto` | `--color-text` | `text-text` |
| `color-texto-meta` | `--color-text-meta` | `text-text-meta` |
| `color-texto-secundario` | `--color-text-secondary` | `text-text-secondary` |
| `color-texto-sobre-sutil` | `--color-text-on-subtle` | `text-text-on-subtle` |
| `color-superficie-oscura` | `--color-surface-dark` | `bg-surface-dark` |
| `color-texto-sobre-oscuro` | `--color-text-on-dark` | `text-text-on-dark` |
| `color-texto-secundario-sobre-oscuro` | `--color-text-secondary-on-dark` | `text-text-secondary-on-dark` |
| `color-borde-control` | `--color-border-control` | `border-border-control` |
| `color-separador` | `--color-divider` | `border-divider` |
| `color-separador-fuerte` | `--color-divider-strong` | `border-divider-strong` |
| `color-separador-sobre-oscuro` | `--color-divider-on-dark` | `border-divider-on-dark` |
| `color-desactivado-sobre-oscuro` | `--color-disabled-on-dark` | `text-disabled-on-dark` |
| `color-velo-claro` | `--color-hover-on-dark` | `hover:bg-hover-on-dark` |
| `color-accion` | `--color-action` | `bg-action` |
| `color-accion-hover` | `--color-action-hover` | `hover:bg-action-hover` |
| `color-sobre-accion` | `--color-on-action` | `text-on-action` |
| `color-acento-sobre-oscuro` | `--color-accent-on-dark` | `text-accent-on-dark` |
| `color-acento-ui` | `--color-accent-ui` | `border-accent-ui` |
| `color-aviso-icono` | `--color-alert-icon` | `text-alert-icon` |
| `color-aviso-texto` | `--color-alert-text` | `text-alert-text` |
| `color-aviso-sobre-oscuro` | `--color-alert-on-dark` | (lo pone `dark-context` en los dos anteriores) |
| `color-guardado` | `--color-saved` | `text-saved` |
| `color-error` | `--color-error` | `text-error` |
| `color-error-suave` | `--color-error-subtle` | `bg-error-subtle` |
| `color-foco` | `--color-focus` | `outline-focus` |
| `color-foco-sobre-oscuro` | `--color-focus-on-dark` | |
| `color-velo` | `--color-overlay` | `bg-overlay` |
| `color-hueco-foto` | `--color-photo-placeholder` | `bg-photo-placeholder` |
| `velo-foto` | `--photo-scrim` | (variable; la usa `Photo`) |
| `fuente` | `--font-sans` | `font-sans` |
| `peso-fino` / `-normal` / `-medio` / `-seminegrita` / `-negrita` | `--font-weight-light` / `-normal` / `-medium` / `-semibold` / `-bold` | `font-light` … `font-semibold` |
| `display-lg` / `display` | `--text-display-lg` / `--text-display` | `text-display` |
| `titulo-pagina-lg` / `titulo-pagina` | `--text-page-title-lg` / `--text-page-title` | `text-page-title` |
| `titulo-seccion-lg` / `titulo-seccion` | `--text-section-title-lg` / `--text-section-title` | `text-section-title` |
| `titulo-lg` / `titulo-md` / `titulo-sm` | `--text-title-lg` / `--text-title-md` / `--text-title-sm` | `text-title-sm` |
| `texto-lg` / `texto-md` / `texto-producto` / `texto-sm` / `texto-xs` / `texto-2xs` | `--text-lg` / `--text-md` / `--text-product` / `--text-sm` / `--text-xs` / `--text-2xs` | `text-2xs` |
| `tracking-titular` / `-titulo` / `-logo` / `-menu` / `-meta` / `-rotulo` / `-antetitulo` | `--tracking-display` / `-title` / `-logo` / `-menu` / `-meta` / `-overline` / `-kicker` | `tracking-overline` |
| `esp-1` … `esp-24` | `--spacing-1` … `--spacing-24` (mismos números) | `p-4`, `gap-2` |
| `tactil-min` / `control-alto` | `--spacing-touch` / `--spacing-control` | `min-h-touch` |
| `boton-alto-s` / `-m` / `-l` | `--spacing-button-sm` / `-md` / `-lg` | `min-h-button-md` |
| `icono-s` / `-m` / `-l` | `--spacing-icon-sm` / `-md` / `-lg` | `size-icon-md` |
| `ancho-panel` / `ancho-aviso` / `ancho-pagina` | `--container-panel` / `--container-dialog` / `--container-page` | `max-w-panel` |
| `radio-boton` / `radio-campo` / `radio-pastilla` | `--radius-button` / `--radius-field` / `--radius-tag` | `rounded-button` |
| `borde-control` / `borde-linea` / `regla-acento` | `--border-control` / `--border-line` / `--border-rule` | (variables) |
| `foco-ancho` / `foco-separacion` | `--focus-width` / `--focus-offset` | (variables) |
| `z-capa-inferior` / `z-desplegable` / `z-velo` / `z-dialogo` / `z-nota` | `--z-bottom-sheet` / `--z-dropdown` / `--z-overlay` / `--z-dialog` / `--z-tooltip` | (variables) |
| `dur-instante` / `-rapida` / `-base` / `-lenta` / `-ruleta` | `--duration-instant` / `-fast` / `-base` / `-slow` / `-roulette` | (variables) |
| `intervalo-carrusel` | `--carousel-interval` | (variable) |
| `curva-salida` / `curva-entrada-salida` | `--ease-out` / `--ease-in-out` | `ease-out` |
| `md` / `lg` / `xl` | `--breakpoint-md` / `-lg` / `-xl` | `lg:` |

Tokens del boceto que **no** pasan a código (sobran): `--esp-10`, `--borde-fino`, `--borde-grueso`,
`--radio-0`, `--display-sm` (36), `--display-md` (48), `--texto-menu`, `--fuente-display`,
`--fuente-texto`, `--brand-acento-texto` y `--color-acento-texto` (sin uso: "Disponible" va en negro).

### 9.3 CSS (extracto ejecutable de referencia)

```css
/* packages/brand/src/brand.css — R-MARCA */
:root {
  --brand-ink: #111111;  --brand-paper: #FFFFFF;
  --brand-accent: #22B35B;  --brand-accent-ui: #198443;
  --brand-alert: #C84A00;   --brand-alert-text: #A63A00;
  --brand-font: "Plus Jakarta Sans";          /* next/font la inyecta con variable: '--brand-font' */
}

/* packages/ui/src/styles/theme.css */
@import "tailwindcss";
@theme {
  --color-*: initial; --spacing-*: initial; --radius-*: initial; --shadow-*: initial;
  --text-*: initial; --font-*: initial; --tracking-*: initial; --ease-*: initial;

  --color-background: var(--brand-paper);     --color-surface-subtle: #F2F2F2;
  --color-text: var(--brand-ink);             --color-text-meta: var(--color-text);
  --color-text-secondary: #595959;            --color-text-on-subtle: #595959;
  --color-surface-dark: var(--brand-ink);     --color-text-on-dark: var(--brand-paper);
  --color-text-secondary-on-dark: #BDBDBD;    --color-border-control: #767676;
  --color-divider: #D6D6D6;                   --color-divider-strong: var(--brand-ink);
  --color-divider-on-dark: #4D4D4D;           --color-disabled-on-dark: #8C8C8C;
  --color-hover-on-dark: rgb(255 255 255 / .12);
  --color-action: var(--brand-ink);           --color-action-hover: #333333;
  --color-on-action: var(--brand-paper);
  --color-accent-on-dark: var(--brand-accent); --color-accent-ui: var(--brand-accent-ui);
  --color-alert-icon: var(--brand-alert);     --color-alert-text: var(--brand-alert-text);
  --color-saved: var(--brand-alert);
  --color-error: #B42318;                     --color-error-subtle: #FBF3F2;
  --color-focus: var(--brand-ink);            --color-focus-on-dark: var(--brand-paper);
  --color-overlay: rgb(0 0 0 / .6);           --color-photo-placeholder: #262626;

  --font-sans: var(--brand-font), system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
  --font-weight-light: 300; --font-weight-normal: 400; --font-weight-medium: 500;
  --font-weight-semibold: 600;   /* sin bold: máximo 600 (pregunta 1 = A) */

  --text-display-lg: 4.125rem;       --text-display-lg--line-height: .92;
  --text-display: 2.5rem;            --text-display--line-height: .92;
  --text-page-title-lg: 3.5rem;      --text-page-title-lg--line-height: 1.05;
  --text-page-title: 1.75rem;        --text-page-title--line-height: 1.05;
  --text-title-lg: 2rem;             --text-title-lg--line-height: 1.05;
  --text-section-title-lg: 1.75rem;  --text-section-title-lg--line-height: 1.05;
  --text-title-md: 1.5rem;           --text-title-md--line-height: 1.2;
  --text-section-title: 1.375rem;    --text-section-title--line-height: 1.05;
  --text-title-sm: 1.25rem;          --text-title-sm--line-height: 1.1;
  --text-lg: 1.125rem;  --text-lg--line-height: 1.25;
  --text-md: 1rem;      --text-md--line-height: 1.55;
  --text-product: .9375rem; --text-product--line-height: 1.35;
  --text-sm: .875rem;   --text-sm--line-height: 1.45;
  --text-xs: .8125rem;  --text-xs--line-height: 1.55;
  --text-2xs: .75rem;   --text-2xs--line-height: 1.35;

  --tracking-display: -.02em; --tracking-title: -.01em; --tracking-logo: -.03em;
  --tracking-menu: .02em; --tracking-meta: .04em; --tracking-overline: .08em; --tracking-kicker: .1em;

  --spacing-1: 4px; --spacing-2: 8px; --spacing-3: 12px; --spacing-4: 16px; --spacing-5: 20px;
  --spacing-6: 24px; --spacing-8: 32px; --spacing-12: 48px; --spacing-16: 64px; --spacing-24: 96px;
  --spacing-touch: 44px; --spacing-control: 48px;
  --spacing-button-sm: 32px; --spacing-button-md: 40px; --spacing-button-lg: 48px;
  --spacing-icon-sm: 16px; --spacing-icon-md: 20px; --spacing-icon-lg: 24px;
  --container-panel: 440px; --container-dialog: 480px; --container-page: 1280px;

  --radius-button: 0; --radius-field: 0; --radius-tag: 0;
  --ease-out: cubic-bezier(.2,.8,.2,1); --ease-in-out: cubic-bezier(.45,0,.2,1);
  --breakpoint-md: 40rem; --breakpoint-lg: 64rem; --breakpoint-xl: 80rem;
}
:root {
  --photo-scrim: linear-gradient(to top, rgb(0 0 0/.78) 0%, rgb(0 0 0/.62) 45%, rgb(0 0 0/.55) 100%);
  --border-control: 1px; --border-line: 1px; --border-rule: 3px;
  --focus-width: 4px; --focus-offset: 2px;
  --z-bottom-sheet: 20; --z-dropdown: 30; --z-overlay: 40; --z-dialog: 41; --z-tooltip: 60;
  --duration-instant: 80ms; --duration-fast: 120ms; --duration-base: 200ms;
  --duration-slow: 320ms; --duration-roulette: 900ms; --carousel-interval: 5s;
  --alto-capa-inferior: 0px;
}
@media (prefers-reduced-motion: reduce) {
  :root { --duration-instant: 0ms; --duration-fast: 0ms; --duration-base: 0ms;
          --duration-slow: 0ms; --duration-roulette: 0ms; }
}

/* base.css */
body { font-family: var(--font-sans); font-weight: var(--font-weight-light); color: var(--color-text); }
::placeholder { color: var(--color-text-secondary); opacity: 1; }
:focus-visible { outline: 2px solid var(--color-focus); outline-offset: var(--focus-offset); }
.dark-context { /* bloque negro, bloque con foto, héroe, pie, modal */
  color: var(--color-text-on-dark);
  --color-text-meta: var(--color-text-on-dark);
  --color-text-secondary: var(--color-text-secondary-on-dark);
  --color-divider: var(--color-divider-on-dark);
  --color-divider-strong: var(--color-text-on-dark);
  --color-focus: var(--color-focus-on-dark);
}
```

### 9.4 TypeScript

```ts
// packages/ui: mismos nombres que en CSS; solo si un componente necesita el valor en JS
export const tokens = {
  motion: { instant: 80, fast: 120, base: 200, slow: 320, roulette: 900, finderDelay: 250, carouselInterval: 5000 },
  touch: { min: 44, control: 48 },
} as const;

export type ButtonVariant = 'primary' | 'secondary';      // sin 'danger' en la web pública
export type ButtonSize = 'sm' | 'md' | 'lg';
export type FeatureBlockBackground = 'dark' | 'photo';
export type PriceStatus = 'checked' | 'may_have_changed' | 'not_counted' | 'no_figure';
export type SizeKind = 'not_needed' | 'by_age' | 'must_know';
// Icono: @phosphor-icons/react con weight="light" fijado dentro de <Icon>.
// Marca: packages/brand/src/brand.ts (nombre, nombre corto, dominio, firma); nunca texto fijo.
```

---

## 10. Cascada de herencia

| Nivel | Qué puede definir | Qué nunca |
| --- | --- | --- |
| 1. Marca (global) | Todos los `brand-*`, nombre, fuente | — |
| 2. Tipo de producto | Foto por defecto del tipo (hueco de colección, opción del asistente, accesos) | Colores, fuentes, tamaños |
| 3. Página (hub, colección, landing, guía, temporada) | `tituloComercial` (por idioma), foto del héroe o del bloque, fondo de `BloqueDestacado` (`dark` / `photo`) | Ídem |
| 4. Bloque | Foto y fondo (`dark` / `photo`) | Ídem |

- Override **por campo**: cada nivel guarda solo sus claves; la función pura `mergeCascade` aplica de
  general a específico. "Sigue heredando" = la clave no existe; quitar el override = borrar la clave.
  En el panel, cada campo dice "Heredado de: …" o "Propio" con "Volver a heredar".
- El endpoint de un nivel intermedio devuelve solo su override; el de marca, fusionado con los
  valores por defecto.
- Saneado al guardar y al fusionar: fondo ∈ {`dark`, `photo`}; foto ∈ biblioteca con licencia y
  crédito; título comercial ≤ 40 caracteres. Son elecciones entre opciones del sistema: el contraste
  está garantizado por construcción (el velo es fijo).
- El panel interno no participa de la cascada (estilo fijo, columnas separadas).

---

## 11. Validación

**Comprobado** (06-12-2026):
- Tokens contra el CSS computado del boceto aprobado (Playwright, marcos de 375 y 1280 px): tamaños,
  grosores, mayúsculas y espaciados de la sección 3 son los medidos.
- Contrastes de 2.3 recalculados con el script del anexo A.
- Texto de 12-13 px a 300: en gris se lee justo; aplicada la decisión del usuario (negro).
- Muestra `06-design-system-v2-muestra.html` y boceto, tras el cambio a negro: sin errores de
  JavaScript ni desbordamiento horizontal a 375 y 1280 px (Playwright, `chromium.launch()`).

**Diferencias del boceto con este documento** (el boceto se alinea al tocarlo; apuntado en
PENDIENTES §11): logo del pie a 800 (debe ser 600 como el logo: 800 ni se carga); `.icono-corazon`
con el color escrito en vez de `color-guardado`; campos a 400 y buscador a 300 (unificar a 300);
literales en rem para 22/28/40/56/66 px en vez de tokens; tokens sobrantes de 9.2; los 700 de la
pregunta 1.

**Para accessibility-agent**: tabla 2.3; foco de la sección 5 (anillo separado en rellenos, pegado en
contornos, blanco en oscuro); velo de foto con fotos reales; mayúsculas con `text-transform`; iconos
Light a 16 px en controles informativos (todos con texto o nombre accesible); componentes ARIA:
buscador (combobox agrupado), menú (disclosure), drawers y modal (diálogo), tramos (toggle group),
asistente (`aria-pressed` + foco al H1), tallas (radiogroup), ruleta (status + foco), capa inferior,
cookies, Guardar y Comparar (`aria-pressed` con el producto), nota C-10 (1.4.13), carrusel.

**Cómo lo verifica QA**: tema de Tailwind vaciado + lint que prohíbe clases arbitrarias, hex y px
sueltos; script de contrastes que lee los tokens; comprobación de marca escrita; catálogo interno de
componentes (`noindex`) con axe-core y capturas a 375 y 1280 px, también con reducir movimiento y con
nombre de marca corto y largo; checklist de 8.2 en cada revisión.

---

## 12. Preguntas para el usuario

**Respondidas el 06-12-2026**: 1 = A ("a aunque luego revisamos porque 600 me gusta para titulo el resto no lo se"); 2 = A para la tarjeta editorial ("a"); la rejilla se mantiene porque el usuario ya la aprobó como formato del bloque de productos (09b, pregunta 4).

**1. ¿Dejamos 600 (seminegrita) como grosor máximo en toda la web?**
Contexto: elegiste Plus Jakarta Sans con títulos en seminegrita (600), menú en media (500), texto
fino (300) y botones a 400, y dijiste que "tanta negrita queda basto". En el boceto quedan restos en
negrita 700 que no son títulos: el antetítulo pequeño en mayúsculas encima del título grande, los
rótulos pequeños ("RESPUESTA CORTA", "PRECIOS COMPROBADOS", columnas del pie), la posición del
carrusel ("1–4 / 8"), las preguntas frecuentes, las opciones del asistente, los nombres de los grupos
de filtros y el precio grande del resumen de ofertas.
- A) **[recomendada]** Sí: todo eso pasa a 600. Más coherente con lo que elegiste y una fuente menos
  que cargar (más rápida).
- B) No: mantener 700 en esos textos pequeños para que destaquen más.

**2. ¿Quitamos la "tarjeta editorial" y la "rejilla de productos" del sistema?**
Contexto: en el design system anterior se propusieron una tarjeta negra con un titular (para
intercalar una guía o una colección entre productos) y una rejilla de productos de 2 y 4 columnas.
Ninguna de las dos aparece en las pantallas que aprobaste: el listado va en filas y los productos de
la portada van en carruseles.
- A) **[recomendada]** Quitarlas: menos piezas que mantener; si hacen falta más adelante, se añaden.
- B) Mantenerlas como previstas, sin usarlas todavía.

---

## 13. Aplazado (en `docs/PENDIENTES.md` §11)

- Fotos definitivas: retocar o sustituir las que muestran marcas o personas reconocibles; fotos que
  faltan (accesos, colecciones, opciones del asistente, guía); medir el velo con cada foto.
- Margen lateral de tableta (16 o 24 px).
- Alinear el boceto con las diferencias de la sección 11 y con las respuestas a las preguntas 1 y 2.
- Comprobar la fuente con textos reales en catalán ("l·l"), gallego y euskera antes de abrirlos.
- Modo oscuro: fuera del lanzamiento.
- Componentes propios del panel interno (especificación en 09b, pendiente de decisión).
- testing-agent (paso 12): catálogo de componentes, script de contrastes, lint de tokens.

---

## Anexo A. Script de contraste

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

## Anexo B. Historial y validaciones del usuario

Historial completo en git (`git log -- docs/pipeline/06-design-system.md`). Hitos: v1.0-v1.4
(05-12-2026, estética "pop": Fredoka + Atkinson, verde y naranja, ilustración; aprobada y sustituida);
v1.5 (06-12-2026, rama `ds-v1.5-pop-sin-terminar`, no aprobada); v2.0 «sport» (06-12-2026, aprobada con
cambios); paso 8 v4-v4.2 y tipografía definitiva (06-12-2026); **v3.0** (06-12-2026, esta versión:
limpieza y una sola versión vigente). Lo que sigue vigente de la v1.4 (comportamiento, accesibilidad,
contrato de datos, cascada) está integrado en el cuerpo.

Respuestas literales del usuario que fijan lo vigente:

| Tema | Respuesta del usuario (literal) | Qué fija |
| --- | --- | --- |
| Rediseño | Diseño "muy pop"; el público espera algo "más sport"; referencia bouncewear.es | Estética sport |
| Formas (v2.0, 2) | "A, mirar según caso" | Formas nuevas: rectas, líneas de 1 px |
| Iconos (v2.0, 3) | "Cambiamos de iconos a unos más finos y modernos" → "A, Phosphor Light" | Phosphor Light |
| Foco del botón negro (v2.0, 4) | "A" | Anillo separado 2 px |
| Aviso de precio (v2.0, 5) | "Triángulo naranja; metemos el naranja como alerta, me gusta cómo combina con el verde" | Naranja solo alerta (#C84A00 icono, #A63A00 texto) |
| Bloques (v2.0, 6) | "A" | Foto oscurecida o negro |
| Cabecera (v2.0, 7) | "A" | Blanca |
| Negro (v2.0, 8) | "A" | #111111 |
| Ilustraciones (v2.0, 9) | "B" | Fotos de banco en todo |
| Listado (v2.0, 10) | "A" | Filas |
| Favicon (v2.0, 11) | "Un balón, el icono mismo"; viendo 16/32/48 px: "fino" | `soccer-ball` Light |
| "Disponible" (v2.0, 12) | "B" | En negro |
| Carrusel automático (v2.0, 13) | "A" | "01 / 08", barra verde, pausa |
| Fotos | "El estilo de la 10, 11 y 12 me gusta más; la 31 puede valer; las primeras (estadios) no; que salgan mujeres y niñas; que muestren acción" | Fotos de acción |
| Portada (paso 8 v4.1) | "regalos, fondo imagen; por tipo, fondo blanco; por edad, negro" | Reparto de la portada |
| Corazones (v4.1) | "el naranja lo puedes usar en los corazones de favoritos" | `color-guardado` |
| Tipografía (v4.1) | "no me gusta tanta negrita en los títulos, queda muy basto"; "usa los tamaños y grosores de bouncewear" | Escala de bouncewear |
| Mayúsculas y colecciones (v4.2) | "1. como bounce wear todo, grosores, tamaños y mayúsculas / 2. sin imagen" | Títulos en mayúsculas; colecciones sin imagen |
| Tipografía definitiva | "plus jakarta sans / seminegrita titulos / media menu / texto fina" | Plus Jakarta Sans 600/500/300 |
| Avisos opción C (08-12-2026, v3.1) | El aviso negro, "muy invasivo"; elige la opción C de la captura | Avisos sin fondo: corto naranja; largo con línea naranja de 3 px y texto negro |
| Filtros a la izquierda (v1.4) | "estoy acostumbrado a ver los filtros a la izquierda" | Drawer de filtros por la izquierda |
| "Cambiar respuestas" (paso 8) | "A" | Por la izquierda, como los filtros |
| Texto pequeño (06-12-2026) | "si no da para aa hacerlo negro ese texto pequeño y avanza" | Texto de 12-13 px en #111111 a 300 |
| Tokens en inglés (paso 9, P1) | "a" | Tabla 9.2 |
