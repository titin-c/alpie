# Cortita y al pie: accesibilidad del design system (paso 7 del pipeline)

Fecha: **05-12-2026**. Autor: accessibility-agent. Modo: **[system]**. Nivel objetivo: **WCAG 2.2 AA**
(CLAUDE.md). Lo que se cita de AAA es solo informativo y no bloquea nada.
Marca: **{marca}** = el nombre configurado (no definitivo).

Entradas leídas, en este orden de prevalencia: `CLAUDE.md` > errata de `05-qa-early.md` §3 (E-01 a
E-27, aprobada) > "Validación del usuario" de `06-design-system.md` (decisiones y "cambios
posteriores") > cuerpo de `06-design-system.md`. Fuente real de los estilos: el boceto
`06-design-system-muestra.html`. `06-iconos-comparativa.html` solo se ha mirado para entender el
tritono.

Cómo se ha medido (nada copiado del documento sin recalcular):
- Contrastes: fórmula de luminancia relativa de WCAG 2.x, recalculada con un script propio para cada
  par (incluidos pares que el documento no tenía: fondos de campo enfocado, marcador de posición,
  desactivados, hover).
- Boceto abierto con Playwright (Chromium, `deviceScaleFactor` 1) a 320, 375 y 420 px de ancho; con
  la prueba de espaciado de texto de 1.4.12 (interlineado 1,5, letras 0,12 em, palabras 0,16 em,
  párrafos 2 em); con foco por teclado en botón primario, secundario, botón sobre banda verde, campo,
  enlace y botón de icono; y con **contraste alto forzado** (`forced-colors: active`, el modo de alto
  contraste de Windows).
- Simulación de daltonismo (deuteranopía y protanopía, matrices de Machado) para verde y naranja.
- **No medido** (no se inventa): Firefox y Safari (no están instalados en este entorno), lectores de
  pantalla reales (NVDA, VoiceOver, TalkBack). Queda apuntado para el paso 10.

---

## 1. Resumen ejecutivo

**Estado: Aprobado con cambios.** La base es sólida (blanco y negro, 16 px, controles de 48 px,
estados con texto, verde y naranja fuera del texto). Hay 4 fallos de AA, todos de corrección pequeña y
ninguno obliga a cambiar una decisión del usuario.

| Severidad | Nº | Qué significa aquí |
| --- | --- | --- |
| Bloqueante | **4** | Falla un criterio A o AA tal como está el boceto que copiará ui-agent |
| Mayor | **5** | Riesgo claro de fallo AA al implementar, o barrera real fuera del modo normal |
| Menor | **9** | Mejora o coherencia; no falla AA |

Bloqueantes:
1. **B1** Fila de producto a 320-375 px: el corazón de "Guardar" tapa parte del nombre del producto y,
   con espaciado de texto ampliado, la etiqueta de talla se corta en el borde (1.4.10, 1.4.12).
2. **B2** Enlace del logo con nombre accesible "Inicio" que no contiene el nombre visible de la marca
   (2.5.3, nivel A).
3. **B3** Buscador de la cabecera: la etiqueta "Buscar" no está asociada al campo; solo lo nombra el
   texto de ejemplo (1.3.1, 4.1.2, 3.3.2, nivel A).
4. **B4** Texto de ejemplo (placeholder) sin color propio: el gris por defecto de Chrome (#757575)
   da **4,38:1** sobre el fondo verde de foco y **4,35:1** sobre el naranja (1.4.3 pide 4,5).

Respuesta a la pregunta del usuario sobre el foco ("una sola línea", borde de 2 px que pasa a verse de
4 px): **cumple 2.4.7 y 1.4.11 en botón primario, secundario, campos y enlaces** (los píxeles del
anillo pasan de blanco a negro: 21:1; sobre la banda verde, 18,76:1), y también alcanza las cifras de
2.4.13 (AAA, informativo). Pero en el botón negro el anillo se funde con el relleno y se percibe solo
como "el botón crece 2 px"; desaparece del todo en contraste alto forzado (comprobado) y se perdería si
un contenedor con desplazamiento recorta 2 px. Correcciones en M1 y M2 y pregunta Q1.

---

## 2. Tabla de contrastes medidos

Umbrales AA: texto normal 4,5:1 (1.4.3); texto grande (≥ 24 px, o ≥ 18,66 px en negrita) 3:1;
componentes de interfaz, estados y gráficos necesarios 3:1 (1.4.11).

### 2.1 Texto

| Texto / fondo | Ratio | Umbral | Resultado | Dónde |
| --- | --- | --- | --- | --- |
| #000000 / #FFFFFF | 21,00 | 4,5 | Cumple | Todo el texto |
| #FFFFFF / #000000 | 21,00 | 4,5 | Cumple | Botón primario, chip activo, tramo activo |
| #FFFFFF / #1F1F1F | 16,48 | 4,5 | Cumple | Botón primario en hover |
| #000000 / #F3F3F3 | 18,93 | 4,5 | Cumple | Hover de secundario, fondo sutil, etiqueta "Elige según su edad" |
| #000000 / #E6F6EC | 18,76 | 4,5 | Cumple | Etiqueta "No necesita talla", banda de temporada, opción elegida |
| #000000 / #FFEFE5 | 18,73 | 4,5 | Cumple | Etiqueta "Hay que saber su talla" |
| #000000 / #F3FBF6 | 19,94 | 4,5 | Cumple | Texto escrito en campo de buscar/filtrar enfocado |
| #000000 / #FFF7F2 | 19,84 | 4,5 | Cumple | Texto escrito en campo de formulario enfocado |
| #000000 / #22B35B | 7,67 | 4,5 | Cumple | Texto negro sobre relleno verde vivo |
| #000000 / #FF6A13 | 7,32 | 4,5 | Cumple | Texto negro sobre relleno naranja vivo |
| #595959 / #FFFFFF | 7,00 | 4,5 | Cumple | Texto secundario |
| #595959 / #F3F3F3 | 6,31 | 4,5 | Cumple | Secundario sobre fondo sutil (hover de fila u opción) |
| #595959 / #E6F6EC | 6,26 | 4,5 | Cumple | Ayuda de opción elegida, banda verde |
| #595959 / #FFEFE5 | 6,25 | 4,5 | Cumple | Secundario sobre tinte naranja |
| #595959 / #F3FBF6 | 6,65 | 4,5 | Cumple | Propuesto para el placeholder en campo verde enfocado (B4) |
| #595959 / #FFF7F2 | 6,62 | 4,5 | Cumple | Propuesto para el placeholder en campo naranja enfocado (B4) |
| #595959 / #FDECEA | 6,13 | 4,5 | Cumple | Secundario dentro de bloque de error |
| **#757575 / #FFFFFF** | 4,61 | 4,5 | Cumple justo | Placeholder por defecto de Chrome, campo sin foco |
| **#757575 / #F3FBF6** | **4,38** | 4,5 | **No cumple** | Placeholder por defecto, buscador enfocado (B4) |
| **#757575 / #FFF7F2** | **4,35** | 4,5 | **No cumple** | Placeholder por defecto, formulario enfocado (B4) |
| #0A6A30 / #FFFFFF | 6,74 | 4,5 | Cumple | Verde para texto |
| #0A6A30 / #F3F3F3 | 6,07 | 4,5 | Cumple | |
| #0A6A30 / #E6F6EC | 6,02 | 4,5 | Cumple | |
| #0A6A30 / #F3FBF6 | 6,40 | 4,5 | Cumple | |
| #A63A00 / #FFFFFF | 6,51 | 4,5 | Cumple | "Comprobado hace 3 días · puede haber cambiado" (14 px, 500) |
| #A63A00 / #F3F3F3 | 5,87 | 4,5 | Cumple | Aviso en fila con hover |
| #A63A00 / #FFEFE5 | 5,80 | 4,5 | Cumple | |
| #A63A00 / #E6F6EC | 5,81 | 4,5 | Cumple | Aviso de relajación dentro de banda verde |
| #A63A00 / #FFF7F2 | 6,15 | 4,5 | Cumple | |
| #B42318 / #FFFFFF | 6,57 | 4,5 | Cumple | Texto de error |
| #B42318 / #FDECEA | 5,75 | 4,5 | Cumple | Error en bloque E1 |
| #B42318 / #F3F3F3 | 5,92 | 4,5 | Cumple | Error dentro del panel de filtros |
| #B42318 / #FFF7F2 | 6,21 | 4,5 | Cumple | Error junto a campo enfocado |
| #FFFFFF / #737373 | 4,74 | exento | Cumple igualmente | Botón primario desactivado (opacidad 0,55 del boceto) |
| #737373 / #FFFFFF | 4,74 | exento | Cumple igualmente | Botón secundario desactivado (opacidad 0,55) |
| Desactivado sobre banda #E6F6EC | 4,92 | exento | Cumple igualmente | Primario o secundario desactivado en temporada |
| #FFFFFF / #22B35B | 2,74 | 4,5 | No cumple | Prohibido por el sistema (correcto) |
| #FFFFFF / #FF6A13 | 2,87 | 4,5 | No cumple | Prohibido por el sistema (correcto) |
| #22B35B / #FFFFFF | 2,74 | 4,5 | No cumple | Prohibido como texto (correcto) |
| #FF6A13 / #FFFFFF | 2,87 | 4,5 | No cumple | Prohibido como texto (correcto) |
| #767676 / #FFFFFF | 4,54 | — | — | Solo borde; nunca texto (correcto) |
| #767676 / #F3F3F3 | 4,09 | 4,5 | No cumple como texto | Solo borde (correcto) |

### 2.2 Componentes, estados y foco (1.4.11)

| Elemento / lo que tiene al lado | Ratio | Umbral | Resultado | Dónde |
| --- | --- | --- | --- | --- |
| Borde de botón y campo #000 / página #FFF | 21,00 | 3 | Cumple | Botón secundario, campos en píldora |
| Borde de botón y campo #000 / banda #E6F6EC | 18,76 | 3 | Cumple | Temporada |
| Casilla #767676 / #FFFFFF | 4,54 | 3 | Cumple | Casillas de filtros |
| Casilla #767676 / #F3F3F3 | 4,09 | 3 | Cumple | Casillas en panel de filtros |
| Casilla #767676 / #F3FBF6 y #FFF7F2 | 4,31 / 4,29 | 3 | Cumple | Si una casilla quedara dentro de una zona enfocada |
| Foco: anillo #000 de 2 px / página #FFF | 21,00 | 3 | Cumple | Primario, secundario, campos |
| Foco: cambio de los píxeles del anillo (antes blanco, después negro) | 21,00 | 3 (2.4.13, AAA) | Cumple | Primario y secundario sobre blanco |
| Foco: cambio de los píxeles del anillo sobre banda verde | 18,76 | 3 (2.4.13, AAA) | Cumple | Primario en temporada |
| Foco: anillo #000 / relleno del botón primario #000 | 1,00 | — | Se funde | El anillo no se ve como línea, solo como crecimiento (M2) |
| Foco de enlace: contorno #000 de 3 px separado 2 px / #FFF | 21,00 | 3 | Cumple | Enlaces, opciones del asistente, botón de icono |
| Opción elegida: barra #000 de 4 px / #E6F6EC | 18,76 | 3 | Cumple | Asistente |
| Tramo o chip activo: relleno #000 / #FFF | 21,00 | 3 | Cumple | Tramos de precio, chips de filtro |
| Corazón guardado: contorno #000 / #FFF | 21,00 | 3 | Cumple | El relleno naranja (2,87) es redundante |
| Contorno de iconos e ilustraciones #000 / #FFF | 21,00 | 3 | Cumple | La pieza blanca del tritono se distingue por la línea negra |
| Hover del primario: #1F1F1F / #000 | 1,27 | no exigido | — | El hover no es requisito AA; la señal real es el icono que entra |
| Separador #D6D6D6 / #FFF | 1,45 | no exigido | — | Decorativo: no delimita nada que haya que identificar |
| Tintes #E6F6EC, #FFEFE5, #F3F3F3, #F3FBF6, #FFF7F2 / #FFF | 1,05-1,12 | no exigido | — | Fondos de etiqueta y de campo enfocado: ninguno es la única señal |
| Barra de "Respuesta corta" #22B35B / #FFF | 2,74 | no exigido | — | Decorativa; el título "Respuesta corta" lleva la información |

### 2.3 Color como única señal (1.4.1)

| Par | Ratio entre sí | Con daltonismo | Conclusión |
| --- | --- | --- | --- |
| Verde vivo #22B35B / naranja vivo #FF6A13 | 1,05 | Deuteranopía: #A49861 / #BAA502; protanopía: #B4A354 / #958300 (los dos se ven ocres) | Nunca pueden distinguir dos significados. El sistema ya lo prohíbe: mantener |
| Verde texto #0A6A30 / naranja texto #A63A00 | 1,04 | #615934 / #756700 | Igual: nunca dos estados distinguidos solo por estos dos colores |
| Tinte verde #E6F6EC / tinte naranja #FFEFE5 | 1,00 | #F3F1ED / #F7F3E5 (casi idénticos) | Las etiquetas de talla se distinguen por su texto, que siempre está: cumple |
| Error #B42318 / texto #000 | 3,19 | — | El error siempre lleva icono y texto: cumple |
| Enlace (mismo color que el texto) | — | — | Se distingue por el subrayado de 1 px: cumple |

---

## 3. Hallazgos

Formato: criterio · severidad · dónde · qué pasa (con la medida) · corrección concreta.

### 3.1 Bloqueantes

**B1. Fila de producto: el botón Guardar tapa el nombre y la etiqueta se corta**
- Criterio: 1.4.10 Reflow (AA) y 1.4.12 Espaciado de texto (AA).
- Dónde: `.fila` (portada, colecciones, resultados), boceto 06-design-system-muestra.html.
- Qué pasa: `.btn-guardar` va en `position:absolute; right:0` sin reservar sitio. A 320 px el
  corazón queda encima de la palabra "modelo" del nombre (y de "de" en otras filas) con el espaciado
  de texto ampliado. Además `.etq` tiene `white-space:nowrap`: con el espaciado de 1.4.12, "Hay que
  saber su talla" mide más que la columna, la página se desborda 7 px (ancho total 327 px a 320) y la
  etiqueta queda cortada en el borde.
- Corrección:
  ```css
  .fila{grid-template-columns:88px minmax(0,1fr) var(--tactil-min)}   /* columna propia para Guardar */
  .btn-guardar{position:relative;right:auto;top:auto;grid-column:3;grid-row:1;align-self:start;z-index:1}
  .fila-precio{grid-column:2 / 4}
  .fila > *{min-width:0}
  .etq{white-space:normal}            /* la pastilla puede partir línea si el texto crece */
  ```
  Comprobado con Playwright a 320 px: ningún nombre se solapa con el corazón y no hay desbordamiento,
  ni con la letra normal ni con el espaciado de 1.4.12.
  En escritorio, la misma columna de 44 px a la derecha del precio. Así nada se monta y nada se mueve
  al cambiar de estado (el hueco del corazón existe siempre).

**B2. Logo: el nombre accesible no contiene el nombre visible**
- Criterio: 2.5.3 Etiqueta en el nombre (A).
- Dónde: cabecera del boceto, `<a class="logo" aria-label="Inicio">` con el texto visible "Cortita y
  al pie". Quien usa control por voz dice "Cortita y al pie" y no funciona. (El documento, 5.1, ya lo
  define bien: "{marca}, inicio"; el boceto no lo sigue.)
- Corrección: quitar `aria-label` y dejar que el texto visible nombre el enlace:
  `<a class="logo" href="/"><svg aria-hidden="true">…</svg><span class="logo-nombre">{marca}</span><span class="sr">, inicio</span></a>`.
  Nombre resultante: "{marca}, inicio" (empieza por el texto visible, sale de la configuración de marca).

**B3. Buscador de la cabecera sin etiqueta asociada**
- Criterio: 1.3.1 Información y relaciones (A), 4.1.2 Nombre, función, valor (A), 3.3.2 Etiquetas o
  instrucciones (A).
- Dónde: cabecera del boceto (móvil y escritorio): `<label class="sr">Buscar</label>` sin `for` y con
  el `input` fuera de la etiqueta. El nombre del campo sale solo del placeholder, que desaparece al
  escribir. (El documento, 5.11, ya prohíbe "placeholder como etiqueta".)
- Corrección: `<label for="buscar-cab" class="sr">Buscar en {marca}</label><input id="buscar-cab" type="search" …>`
  (un `id` distinto por cada instancia). En el combobox de Ariakit, la etiqueta se pasa con su
  componente de etiqueta; comprobarlo en el paso 10.

**B4. Placeholder sin token: no llega a 4,5:1 sobre los fondos de foco**
- Criterio: 1.4.3 Contraste mínimo (AA).
- Dónde: buscador y campos de formulario al enfocarlos (decisión del usuario: fondo #F3FBF6 o
  #FFF7F2). El sistema no define color de placeholder, así que manda el navegador. Medido en Chrome:
  #757575 → 4,61 sobre blanco, **4,38 sobre #F3FBF6** y **4,35 sobre #FFF7F2**. Firefox y Safari no se
  han podido medir aquí; sus valores por defecto también son grises claros, así que no hay que
  depender de ellos.
- Corrección mínima (mantiene los fondos elegidos):
  ```css
  ::placeholder{color:var(--color-texto-secundario);opacity:1}   /* #595959: 6,65 y 6,62 sobre los fondos de foco */
  ```
  Y texto de ejemplo corto: a 320 px "Busca botas, balones, regalos…" se corta en "regalc". Propuesta:
  "Busca botas, balones…" (cabe a 320 px con el icono). El texto de ejemplo nunca sustituye a la
  etiqueta (B3).

### 3.2 Mayores

**M1. En contraste alto forzado (Windows) desaparece el foco de botones y campos, y el estado de la
opción elegida**
- Criterio: 2.4.7 Foco visible (AA) en ese modo; 1.4.11 para el estado elegido. No es un fallo formal
  en el modo normal, pero es una barrera real para quien usa el contraste alto del sistema.
- Dónde: `.btn:focus-visible{outline:none;box-shadow:…}`, `.campo input:focus{outline:none;box-shadow:…}`,
  `.buscador:focus-within{box-shadow:…}` y `.opcion[aria-pressed="true"]{box-shadow:inset 4px 0 0 …}`.
  En contraste alto forzado el navegador anula `box-shadow` y los fondos: comprobado con Playwright,
  el botón enfocado y el no enfocado se ven iguales; la opción elegida pierde la barra y el tinte.
- Corrección (invisible en modo normal; respeta "una sola línea"):
  ```css
  .btn:focus-visible,
  .campo input:focus,
  .buscador:focus-within{outline:2px solid transparent;outline-offset:0}   /* en vez de outline:none */
  .opcion{border-left:4px solid transparent}
  .opcion[aria-pressed="true"]{border-left-color:var(--color-texto);box-shadow:none}  /* barra con borde, no sombra */
  ```
  El contorno transparente no se ve en modo normal y el sistema lo pinta en modo de contraste alto.
  Para la casilla interior del buscador (`.buscador input:focus-visible{outline:none}`) basta con que
  el contorno transparente esté en el contenedor.

**M2. Foco del botón primario negro: cumple, pero es frágil**
- Criterio: 2.4.7 (AA). Informativo: 2.4.13 (AAA).
- Dónde: `.btn--primario:focus-visible` (y chips de filtro activos y tramo activo, que también son
  negros).
- Qué pasa: las cifras cumplen (anillo de 2 px que cambia de blanco a negro, 21:1; el área es la de un
  perímetro de 2 px, que es el mínimo de 2.4.13). Pero el anillo es del mismo color que el relleno, así
  que no se ve una línea: el botón solo parece 2 px más grande por cada lado. En ordenador lo refuerza
  el icono que entra, pero en móvil o tableta con teclado (`hover:none`) el icono ya está siempre y la
  única pista es ese crecimiento. Y si un contenedor con `overflow` distinto de `visible` (panel de
  filtros con su pie fijo, capa inferior, menú o buscador a pantalla completa, tabla con
  desplazamiento) recorta esos 2 px, el foco del primario deja de verse por completo: ahí sí fallaría
  2.4.7.
- Corrección obligatoria (sin cambiar el diseño): regla de composición "todo contenedor con
  desplazamiento o `overflow` deja al menos 4 px libres alrededor de botones y campos":
  ```css
  .capa, .dialogo-cuerpo, .pie-fijo, .tabla-desplazable{padding-inline:max(var(--esp-1), 4px)}
  ```
  (o `overflow-clip-margin:4px` donde baste con recortar).
- Mejora recomendada para el primario: pregunta Q1 (línea blanca interior de 2 px en lugar de crecer
  hacia fuera).

**M3. "Nada se desplaza" no puede implementarse con alturas fijas**
- Criterio: 1.4.4 Cambio de tamaño del texto (AA), 1.4.10 Reflow (AA), 1.4.12 Espaciado de texto (AA).
- Dónde: toda reserva de hueco (mensajes en línea, errores bajo los campos, "Guardado en tu lista",
  aviso de plazos, resultado de la ruleta, esqueletos, icono del botón).
- Qué pasa: la regla del usuario se cumple bien reservando sitio, pero si la reserva se hace con
  `height` fija, `overflow:hidden`, `white-space:nowrap` o puntos suspensivos, el texto se corta en
  cuanto la persona amplía la letra al 200 %, usa 320 px o aumenta el espaciado. Ejemplos en el boceto:
  `.buscador{height:48px}` (fija) y `.etq{white-space:nowrap}` (B1).
- Corrección, como regla de composición para ui-agent y dev-agent:
  - Reservas con `min-height` en `em` o `rem` (p. ej. `.mensaje-estado{min-height:1.5em}`, que ya está
    bien), nunca `height` en texto; nada de `overflow:hidden` ni `text-overflow:ellipsis` en texto.
  - `.buscador{min-height:var(--control-alto);height:auto}`.
  - Excepción explícita a la regla del usuario: cuando la persona agranda la letra, hace zoom o usa una
    pantalla muy estrecha, un texto puede crecer y empujar lo de debajo (pregunta Q2).

**M4. Mensajes de estado sin definir en varios componentes**
- Criterio: 4.1.3 Mensajes de estado (AA).
- Dónde: el documento define la región de estado para contador de resultados, sugerencias, guardado,
  "Enlace copiado" y ruleta (A-3), pero no para estos mensajes que aparecen sin mover el foco:
  error de carga en sección (E1), "Enviando…", "Te hemos enviado un correo para confirmar…", error de
  servidor de la newsletter, "Abriendo la tienda…" (U8), aviso de relajación del asistente, mensajes
  de la bandeja del comparador ("Solo se comparan productos del mismo tipo…", máximo 3, "se vacía tras
  7 días"), "Mostrando ofertas en talla 43", talla sin stock (E5).
- Corrección: una región `role="status"` (educada) ya presente y vacía en el HTML de cada componente,
  donde se escribe el texto: E1, envío, alta pendiente, abriendo, relajación, bandeja, talla. Para el
  error al enviar un formulario: llevar el foco al primer campo con error (con `aria-invalid="true"` y
  `aria-describedby` al texto del error), sin región adicional. No usar `role="alert"` salvo para el
  error de servidor del formulario.

**M5. Capas con pie fijo: el foco puede quedar debajo del pie**
- Criterio: 2.4.11 Foco no tapado (mínimo) (AA).
- Dónde: panel de filtros móvil (pie fijo "Quitar todos" / "Ver 12 resultados"), menú y buscador a
  pantalla completa, capa inferior. `scroll-padding-bottom` solo está en `html`, no dentro de los
  diálogos.
- Corrección: el pie va **fuera** del contenedor que se desplaza (diálogo en columna:
  `display:flex;flex-direction:column`; cuerpo con `overflow:auto;flex:1`; pie con `flex:none`), así
  nunca se monta sobre el contenido. Si se maqueta superpuesto, el cuerpo lleva
  `scroll-padding-bottom` igual a la altura del pie. Para la capa inferior de la página, además del
  `scroll-padding-bottom` de `html`, mantener el espacio final de la página (ya previsto) y comprobar
  en Safari y Firefox en el paso 10 que el foco con tabulador respeta el `scroll-padding`.

### 3.3 Menores

**m1. Ruleta: anuncio duplicado, foco que se va y resultado que empuja**
- Criterio: buenas prácticas de 4.1.3 y 2.4.3 (no falla AA). Regla del usuario "nada se desplaza".
- Qué pasa: el resultado se anuncia en `role="status"` **y** el foco va al nombre de la idea: el lector
  lo dice dos veces. Con "Otra idea", el foco salta del botón al nombre y hay que volver con el
  tabulador para pedir otra. Además el bloque de resultado está oculto (`hidden`) y al aparecer empuja lo
  de debajo; con nombres de idea de distinta longitud cambia de alto en cada giro.
- Corrección: ver pregunta Q3. Recomendado: en el primer giro el foco va al nombre (sin región de
  estado); con "Otra idea" el foco se queda en el botón y solo se actualiza la región de estado.
  Hueco del resultado reservado desde el principio (`min-height` en `em`, no fija) con un texto de
  espera.

**m2. Campo con error y foco: dos colores en la línea**
- Criterio: ninguno de AA (coherencia con "una sola línea").
- Dónde: campo con error (borde rojo de 2 px) al enfocarlo: anillo negro de 2 px por fuera del rojo,
  que se lee como doble raya.
- Corrección: `.campo input[aria-invalid="true"]:focus{box-shadow:0 0 0 2px var(--color-error)}`
  (#B42318 sobre blanco 6,57:1; cambio de blanco a rojo 6,57:1, cumple 2.4.7 y 1.4.11).

**m3. Objetivos táctiles por debajo del token del sistema**
- Criterio: 2.5.8 (AA) se cumple; el sistema pide 44 px (`tactil-min`).
- Dónde: enlace "Cómo elegimos" de la cabecera de sección mide 102 × 22 px (cumple 2.5.8 solo por la
  excepción de espaciado). "Comparar" se describe como "secundario pequeño" sin tamaño.
- Corrección: enlaces sueltos (fuera de una frase) con `display:inline-flex;align-items:center;min-height:var(--tactil-min)`;
  "Comparar" con `min-height:var(--tactil-min)` y nombre accesible que **empiece** por el texto visible
  ("Comparar: {producto}"). Los enlaces dentro de una frase ("Elegir talla", "Cambiar", "Cómo elegimos"
  del aviso de afiliación) están exentos, pero si son la acción principal de su línea, mejor 44 px.

**m4. Título comercial: agrupar con el H1**
- Criterio: 1.3.1 (ya cumple: orden del código = orden visual, H1 primero, título comercial como `<p>`).
- Mejora opcional: envolver los dos en `<hgroup>` (`<hgroup><h1>…</h1><p class="display">…</p></hgroup>`),
  que en HTML significa exactamente "encabezado + frase que lo acompaña". No cambia nada visual ni de
  SEO.

**m5. Desactivados con opacidad**
- Criterio: 1.4.3 exime a los controles inactivos; hoy cumplen igualmente (4,74 sobre blanco, 4,92
  sobre banda verde).
- Corrección: token en vez de opacidad, para que no dependa del fondo: texto `color-texto-secundario`
  (#595959, 7:1), borde #767676; en valores de filtro con 0 resultados, el "(0)" con el mismo token.

**m6. Palabras largas en títulos grandes**
- Criterio: riesgo de 1.4.10 al abrir otros idiomas.
- Medido: a 40 px (`display-sm`) "Personalizadas" ocupa 268 px y una palabra compuesta en euskera
  como "Futbol-oinetakoak" 325 px; a 320 px quedan 288 px útiles.
- Corrección: `.display, h1, h2{overflow-wrap:break-word;hyphens:auto}` (con `lang` correcto por
  página, ya previsto).

**m7. "Pregunta 2 de 4" no se oye al llegar a la pregunta**
- Criterio: buena práctica de 1.3.1 y 2.4.6.
- Dónde: asistente; el foco va al H1 de la pregunta, pero el progreso está en un párrafo anterior.
- Corrección: `<h1 tabindex="-1" aria-describedby="paso-asistente">` con `<p id="paso-asistente">Pregunta 2 de 4</p>`.

**m8. Movimiento: dos detalles**
- `--dur-instante` (pulsado, baja 1 px) no pasa a 0 con "reducir movimiento". AA no lo exige (2.3.3 es
  AAA); añadirlo a la lista por coherencia con la regla del propio sistema.
- El icono del botón se anima cambiando `width`, `margin` y `padding`; el ancho total no cambia
  (comprobado: 0 px de diferencia en todos los botones del boceto al enfocar), pero el documento (3.7)
  dice "solo `transform` y `opacity`". Recomendado: hueco fijo de 28 px para el icono y animar solo
  `transform` y `opacity` del texto y del icono; mismo resultado visual, menos trabajo del navegador.

**m9. El cuerpo de 06-design-system.md contradice los cambios posteriores**
- No es un fallo de accesibilidad, pero puede hacer que ui-agent implemente el foco antiguo.
- Vigente (cambios posteriores y boceto) frente a lo antiguo del cuerpo: foco de una sola línea con
  `box-shadow` 2 px (cuerpo: 3.1 última fila, 5.0b "anillo del sistema", 7.2 `:focus-visible` con
  contorno de 3 px y halo, 9 punto 2); campos con borde negro de 2 px en píldora (cuerpo 5.11: 1 px
  #767676, radio 0); iconos Phosphor (cuerpo 4.2: Lucide); icono del botón a la derecha al pasar el
  ratón (cuerpo 5.0b: a la izquierda); tramos de precio en píldora (cuerpo 5.5: "rectángulos").
  El anillo con halo sigue siendo válido para enlaces, opciones del asistente y botones de icono.
- Corrección: apuntado en PENDIENTES para que design-system-agent actualice el cuerpo; mientras, manda
  lo vigente.

---

## 4. Lo que ya cumple

- **Paleta**: todo texto ≥ 4,5:1 en todos los fondos permitidos (tabla 2.1); verde y naranja vivos
  nunca como texto ni bajo texto blanco; gris #767676 solo en bordes (≥ 3:1).
- **Color no es la única señal** (1.4.1): estados de precio con texto e icono; etiquetas de talla con
  texto; error con icono y texto; enlaces subrayados; verde y naranja nunca distinguen significados
  (imprescindible: se confunden incluso sin daltonismo, 1,05:1).
- **Foco** (2.4.7, 1.4.11): primario, secundario, campos y enlaces cumplen en modo normal (sección 2.2).
  El anillo es `box-shadow` y no cambia el tamaño de nada (regla del usuario respetada).
- **Encabezados y orden** (1.3.1, 1.3.2): un H1 visible por página; título comercial como `<p>`, después
  del H1 en el código y en pantalla; secciones con H2 y grupos de ofertas con H3; "Respuesta corta" es
  H2; el estilo no decide el nivel.
- **Nombres accesibles de botones con icono** (4.1.2, 2.5.3): el icono va con `aria-hidden` y el texto
  visible nombra el botón; "(se abre en otra pestaña)" como texto oculto; Guardar con
  "Guardar en mi lista: {producto}" y `aria-pressed`; Menú con nombre.
- **Contenido al pasar el ratón o enfocar** (1.4.13): el icono que entra en el botón está dentro de su
  propio hueco, no tapa nada y aparece también con teclado y siempre en móvil; no hay información
  solo al pasar el ratón (ayuda de siglas como desplegable en línea; menú de escritorio con botón,
  no con hover).
- **Objetivos táctiles** (2.5.8): controles de 48 px, opciones de 72 px, botones de icono de 44 px;
  muy por encima de los 24 px de AA.
- **Reflow** (1.4.10): a 320 px no hay desplazamiento horizontal en ninguna pieza del boceto salvo B1;
  tabla de datos con contenedor desplazable propio (excepción permitida) o forma apilada.
- **Espaciado de texto** (1.4.12): con interlineado 1,5 y letras ampliadas, títulos `display` (0,95),
  botones, opciones y accesos crecen sin cortar nada (salvo B1).
- **Zoom 200 %** (1.4.4): todo en `rem`; a 1280 px con 200 % el diseño pasa a la versión de 640 px.
- **Movimiento** (2.2.2, 2.3.1): nada se mueve solo, nada parpadea, sin carruseles; ruleta de 900 ms
  (≤ 1 s) y sin giro con "reducir movimiento" (comprobado en el código del boceto: la idea cambia al
  momento); capas y paneles sin deslizamiento con "reducir movimiento".
- **Foco no tapado** (2.4.11): cabecera no fija; una sola capa inferior con `scroll-padding-bottom`.
- **Asistente** (3.2.2): opciones como botones que avanzan al activarlas, no radios que cambian de
  pantalla al seleccionar; foco al H1 de la nueva pregunta.
- **Agotado** sin opacidad: texto #595959 (7:1) y la palabra "Agotado".
- **Banner de cookies** sin trampa de foco, botones del mismo peso, primero en el orden del documento.
- **Idioma**: `lang="es-ES"`.

### Informativo AAA (no bloquea)

- 1.4.6 (7:1): cumplen negro sobre todos los fondos y #595959 solo sobre blanco (7,00). No llegan:
  #595959 sobre fondos suaves (6,25-6,65), #0A6A30 (6,74), #A63A00 (6,51) y #B42318 (6,57).
- 2.4.13 (aspecto del foco): las cifras se alcanzan en botones, campos y enlaces (sección 2.2).
- 2.5.5 (44 px): se cumple con el token `tactil-min`, salvo los casos de m3.
- 2.3.3 (animación por interacción): ver m8.

---

## 5. Correcciones prioritarias (orden de impacto)

1. B4: `::placeholder{color:var(--color-texto-secundario);opacity:1}` y texto de ejemplo corto.
2. B3: etiqueta asociada al buscador (`for`/`id`) en todas sus instancias.
3. B2: logo sin `aria-label`; texto visible + "<span class="sr">, inicio</span>".
4. B1: columna propia de 44 px para Guardar en la fila; `.etq{white-space:normal}`; `min-width:0`.
5. M1: `outline:2px solid transparent` en lugar de `outline:none`; opción elegida con borde, no sombra.
6. M2: 4 px libres alrededor de botones y campos dentro de todo contenedor con `overflow`.
7. M5: pie de los diálogos fuera de la zona que se desplaza.
8. M4: regiones de estado para E1, envío, alta pendiente, abriendo, relajación, bandeja y talla.
9. M3: regla "reservas con `min-height` en `em`, nunca altura fija"; `.buscador{min-height}`.
10. Menores m1-m9.

---

## 6. Preguntas para el usuario

Cada pregunta se entiende sola; se pueden responder por número.

**Q1. ¿Cómo queréis que se vea el foco del botón negro?**
Contexto: decidisteis que, al llegar a un botón con el teclado, su borde se engrose (una sola línea,
sin doble raya). En los botones blancos con borde negro se ve muy bien. En el botón negro, la línea
extra también es negra y se junta con el relleno: técnicamente cumple la norma de accesibilidad (AA),
pero lo que se ve es que el botón "crece" 2 px; en un móvil o tableta con teclado, donde el icono ya se
ve siempre, es la única pista de dónde está el teclado. Opciones:
A) Dejarlo como está (cumple AA).
B) **[recomendada]** Solo en el botón negro: en vez de crecer hacia fuera, aparece por dentro una
línea blanca de 2 px siguiendo el borde. Sigue siendo una sola línea, el botón no cambia de tamaño y se
ve mucho mejor.
C) Que el borde crezca más (3 px en lugar de 2) hacia fuera. Algo más visible que A, pero sigue
juntándose con el relleno negro.

**Q2. ¿Aceptáis una excepción a "nada se desplaza" cuando la persona agranda la letra?**
Contexto: la regla "nada se desplaza" (ningún estado cambia el tamaño de nada ni mueve lo de al lado)
se cumple reservando huecos desde el principio. Pero la norma de accesibilidad AA obliga a que, si
alguien pone la letra al doble, hace zoom o usa un móvil muy estrecho, ningún texto quede cortado; si un
mensaje no cabe en su hueco, tiene que poder crecer y empujar un poco lo de debajo. Con la letra normal
no se movería nada. Opciones:
A) **[recomendada]** Sí: la regla queda "nada se desplaza, salvo cuando la persona agranda la letra o
la pantalla es muy estrecha".
B) Sí, y además reservar por defecto hueco para dos líneas en los mensajes (errores, "Guardado en tu
lista"), para que casi nunca empujen; a cambio, más espacio en blanco bajo los campos.

**Q3. Ruleta de regalos: ¿dónde se queda el teclado al pedir otra idea y cómo se reserva su hueco?**
Contexto: al pulsar "Ruleta de regalos" sale una idea al azar; debajo hay "Otra idea", "Guardar" y
"Compartir". Hoy, cada vez que sale una idea, el foco del teclado salta al nombre de la idea y además
el lector de pantalla la anuncia: se oye dos veces, y quien pide varias ideas seguidas tiene que volver
cada vez al botón. Además, el bloque de la idea aparece de golpe y empuja lo de debajo, lo que va contra
"nada se desplaza". Opciones:
A) **[recomendada]** La primera vez, el foco va al nombre de la idea; con "Otra idea", el foco se queda
en el botón y la idea nueva solo se anuncia. El hueco de la idea está desde el principio con un texto
corto, por ejemplo "Pulsa «Ruleta de regalos» y aquí te damos una idea".
B) El foco nunca se mueve: la idea se anuncia siempre y el teclado sigue en el botón que se pulsó. Mismo
hueco reservado que en A.
C) Dejarlo como está (el foco salta siempre al nombre y el bloque aparece y empuja).

---

## Validación del usuario

Respuestas del 05-12-2026 (prevalecen sobre el cuerpo):

| Pregunta | Respuesta | Qué cambia |
| --- | --- | --- |
| Q1. Foco del botón negro | Probar el borde del foco en verde o naranja | Foco de una sola línea en color: el borde pasa a verde #198443 (o naranja #C84A00) y se engrosa a 4 px. Son el verde y el naranja de marca oscurecidos hasta cumplir ≥ 3:1 a la vez sobre blanco (4,75 y 4,73), sobre negro (4,42 y 4,44) y sobre los fondos claros de foco. Resuelve también el foco poco visible del botón negro. Se añade contorno transparente para el modo de contraste alto (M1). Elegido después: **C, según contexto** (verde en botones, buscador y filtros; naranja en formularios) |
| Q2. Excepción a "nada se desplaza" | A | "Nada se desplaza, salvo cuando la persona agranda la letra o la pantalla es muy estrecha" |
| Q3. Ruleta y foco | A | Primera idea: foco al nombre; "Otra idea": foco en el botón y solo se anuncia; hueco de la idea reservado desde el principio con texto de espera |
| Q1 (cambio posterior, 05-12-2026) | El usuario retira el foco verde/naranja porque se confunde con éxito y aviso | Foco negro en todo; naranja #C84A00 en el botón negro; rojo #B42318 con fondo #FBF3F2 en campos con error (resuelve la pregunta del foco en error) |
| Q2 (aclaración posterior, 05-12-2026) | El usuario aclara que "nada se desplaza" solo se refería a los botones que crecían y empujaban a sus vecinos | La regla general desaparece; queda "los botones no empujan". Animaciones y carruseles permitidos con pausa (2.2.2) y "reducir movimiento". La excepción de Q2 se mantiene para el texto de los botones |
