# Paso 14: accesibilidad de la web pública programada (accessibility-agent, modo interface)

Fecha: 13-12-2026. Objetivo: WCAG 2.2 AA (CLAUDE.md). Modo: solo informe (no se ha cambiado código).

## Cómo se ha probado

- Código de `main` (commit 156b5c7), compilado con `next build` en una copia aparte y servido con
  `next start` en el puerto 3417, con los datos de ejemplo (sin Supabase). Servidor parado al acabar.
- Chromium de Playwright 1.63 con guiones propios (no las pruebas e2e): 27 URL a 320 px y a 1280 px
  (portada, listados con filtros y página 2, hubs, ficha, comparador con y sin ids, regalos con ruleta,
  asistente y resultado, índice de guías, guías con tabla, lista de contenido, buscador y /buscar/ con
  resultados, sin resultados y vacío, textos legales, afiliación, cómo elegimos, 404).
- Qué se ha medido en el navegador:
  - Recorrido completo con el tabulador (hasta 150 paradas por página) a 1280 y 320 px, con y sin
    banner de cookies y con la bandeja de comparar: foco visible (captura con y sin foco, píxel a píxel),
    foco tapado (puntos del elemento enfocado cubiertos por otra capa), bucles y trampas.
  - Teclado de megamenú, menú del móvil por niveles, buscador (combobox), panel de cookies, drawer de
    filtros, compartir, comparador (quitar y deshacer), ruleta y asistente.
  - Contraste calculado con los colores pintados (color y fondo reales, opacidades incluidas) en todo el
    texto; sobre fotos, midiendo el píxel más claro bajo el texto con el texto oculto.
  - Objetivos táctiles (2.5.8) con la excepción de espaciado calculada.
  - Reflujo a 320 px, texto al 200 % (solo texto, `font-size:200%` en `html`, a 1280 px), espaciado de
    texto de 1.4.12, reducir movimiento (`prefers-reduced-motion`) y colores forzados (emulados).
  - Regiones de estado: qué se escribe en cada `role="status"` y cuándo.
- Capturas a `deviceScaleFactor` 2 en `/tmp/claude-0/s/602081858549/scratchpad/a11y-*.png` (en el
  entorno de la sesión, no en el repositorio).

**No verificado (dicho claro):** VoiceOver y NVDA reales (lo de lector de pantalla está razonado sobre
el árbol de accesibilidad de Chromium y los patrones de la skill aria-patterns, no oído); Firefox y
Safari (no instalados); el modo de contraste alto real de Windows (solo emulado en Chromium);
dispositivos táctiles reales; control por voz. `/mi-lista/` no existe todavía (da 404): no se ha podido
auditar "Mi lista" más allá del botón Guardar.

## 1. Estado general

**Aprobado con cambios.** La base es buena (sin trampas de foco, foco visible en todo lo que se ve,
contraste sobrado, nombres accesibles correctos, movimiento reducido bien resuelto), pero hay cuatro
fallos AA concretos y fáciles de arreglar: el banner de cookies y la bandeja de comparar tapan el foco,
y hay paradas de tabulador invisibles (migas del móvil y "Deshacer" de Guardar en las filas).

Resumen por gravedad: 4 bloqueantes (fallan AA), 2 altos, 4 medios, 5 bajos.

## 2. Hallazgos

Gravedad: **bloqueante** = falla un criterio A o AA; **alto** = patrón ARIA mal aplicado o riesgo AA
con barrera real; **medio** = fricción con ayudas técnicas; **bajo** = mejora.

### Bloqueantes

**B1. El banner de cookies y la bandeja de comparar tapan el elemento enfocado**
- Criterio: 2.4.11 Foco no tapado (mínimo), AA.
- Dónde: `packages/ui/src/styles/base.css:199-209` (la página reserva el alto abajo con `padding-bottom`,
  pero no hay `scroll-padding-bottom`). Banner: `apps/web/src/components/organisms/cookie-banner/CookieBanner.tsx:19-22`.
  Bandeja: `apps/web/src/components/organisms/CompareTray.tsx:65-69`. Cualquier página; medido en
  `/botas-de-futbol/ninos/` y la portada.
- Qué pasa: al tabular, el navegador desplaza lo justo para que el elemento entre en la ventana, y queda
  debajo de la capa fija. Medido en `/botas-de-futbol/ninos/`: con el banner, 11 paradas completamente
  tapadas a 320 × 640 y 4 a 1280 × 800 (filas de producto, preguntas frecuentes, enlaces del pie); con la
  bandeja, 10 y 4. El banner no lo abre la persona, así que no aplica la excepción de contenido abierto
  por ella.
- Reproducir: abrir `/botas-de-futbol/ninos/` a 320 px sin cookie `consent` y tabular hasta las filas;
  o marcar "Comparar" en una fila y seguir tabulando. Capturas `a11y-foco-tapado-banner-cookies-320.png`,
  `a11y-foco-tapado-banner-cookies-1280.png`, `a11y-foco-tapado-bandeja-comparar-320.png`.
- Arreglo (comprobado inyectándolo: 0 paradas tapadas en los cuatro casos):
  ```css
  html.consent-pending { scroll-padding-bottom: calc(var(--consent-layer-height, 0px) + 8px); }
  html:has([data-bottom-layer]) { scroll-padding-bottom: calc(var(--bottom-layer-height, 0px) + 8px); }
  ```
  Ojo con la regla ya existente `html:has([data-sticky-head]) { scroll-padding-top }` del comparador:
  son propiedades distintas y conviven. Añadir una prueba e2e: tabular con el banner y comprobar que el
  rectángulo del foco termina por encima de `[data-cookie-banner]`.

**B2. Migas del móvil: enlaces invisibles que reciben el foco**
- Criterio: 2.4.7 Foco visible, AA (y 2.4.11: el elemento enfocado no se ve en absoluto).
- Dónde: `apps/web/src/components/molecules/Breadcrumbs.tsx:39-45` (`sr-only … lg:not-sr-only`). Todas
  las páginas interiores por debajo de `lg`: móvil, tableta y escritorio con zoom del navegador al 200 %.
- Qué pasa: en el móvil se ve solo "‹ nivel anterior" (decisión del usuario), pero el resto de migas son
  enlaces ocultos con `sr-only` que siguen en el orden del tabulador. En `/botas-de-futbol/ninos/` el
  tabulador pasa por "Inicio" y "Para niños y niñas" sin que se vea nada en pantalla (medido en
  `/botas-de-futbol/ninos/`, la ficha, el comparador, regalos, guías y aviso legal). Es el único fallo
  de foco que queda también con colores forzados.
- Reproducir: `/botas-de-futbol/ninos/` a 320 px, tabular tras la cabecera. Captura
  `a11y-migas-foco-320.png` (foco en "Inicio", no se ve).
- Arreglo recomendado (pregunta 1): que la miga oculta se vea mientras tiene el foco, como el enlace
  "Saltar al contenido":
  ```tsx
  : 'sr-only items-center gap-x-1 focus-within:not-sr-only focus-within:flex lg:not-sr-only lg:flex'
  ```
  (y el `ol` con `flex-wrap` mientras tenga el foco dentro, `focus-within:flex-wrap`, para que no lo corte
  `overflow-hidden`). Alternativa: que en el móvil las migas ocultas no sean enlaces.

**B3. "Deshacer" de Guardar en las filas: botón invisible en el orden del tabulador**
- Criterio: 2.4.7 Foco visible, AA.
- Dónde: `apps/web/src/components/atoms/SaveMessage.tsx:44-60` (en filas el mensaje va con `sr-only` y
  dentro lleva el botón "Deshacer"); lo usa `SaveButton.tsx:52` en listados, búsqueda, regalos, ruleta,
  carruseles y resultado del asistente.
- Qué pasa: tras pulsar el corazón de una fila, el siguiente tabulador va a "Deshacer" (60 × 20 px,
  recortado a 1 px por `sr-only`): la persona que usa teclado ve que el foco "desaparece".
- Reproducir: `/botas-de-futbol/ninos/` a 375 px, enfocar el corazón de la primera fila, Intro, Tab.
  Captura `a11y-guardar-deshacer-invisible.png` (foco en "Deshacer", no se ve nada).
- Arreglo recomendado (pregunta 2): en las filas, solo el texto en la región de estado, sin botón
  (el propio corazón, con `aria-pressed`, ya deshace al pulsarlo otra vez):
  ```tsx
  {message === 'saved' && visible && (<button …>{t('undo')}</button>)}
  ```
  En la ficha (mensaje visible) se queda como está.

**B4. Aviso legal a 320 px: la página se desplaza 22 px en horizontal**
- Criterio: 1.4.10 Reflujo, AA (impacto pequeño, pero mueve toda la página).
- Dónde: `apps/web/src/components/organisms/DataTable.tsx:33-37` con `PhotoCredits.tsx:26`. URL
  `/aviso-legal/` (créditos de las fotos).
- Qué pasa: la tabla de créditos se desplaza dentro de su región (permitido en tablas), pero los textos
  `sr-only` "(se abre en otra pestaña)" son `position:absolute` y su bloque contenedor está fuera de la
  región con `overflow-x-auto`, así que escapan del recorte: `scrollWidth` del documento 342 px a 320 px.
  Pasa igual con el espaciado de texto de 1.4.12 a 375 px (384 px).
- Reproducir: `/aviso-legal/` a 320 px, desplazar en horizontal. Captura `a11y-reflow-aviso-legal-320.png`.
- Arreglo: `relative` en el contenedor de `DataTable` (`cx('relative max-w-measure overflow-x-auto …')`).
  Regla general: todo contenedor con `overflow` que tenga `sr-only` dentro lleva `position:relative`.

### Altos

**A1. Carrusel automático "Ideas por edad": anuncia cada avance al lector de pantalla**
- Criterio: patrón de carrusel de la APG (región viva apagada mientras gira solo); afecta a 4.1.3 y a
  2.2.2 en la práctica (interrumpe la lectura cada 5 s).
- Dónde: `apps/web/src/components/organisms/carousel/CarouselTrack.tsx:101-110` y `:228-230`. Portada.
- Qué pasa: el `role="status"` se rellena en cada desplazamiento, también en los automáticos: medido,
  7 anuncios en 16 s sin tocar nada ("Mostrando 4 a 8 de 8", "Mostrando 3 a 7 de 8"…; el desplazamiento
  suave produce posiciones intermedias). Con reducir movimiento no gira ni anuncia (correcto).
- Arreglo: anunciar solo lo que provoca la persona. Guardar si el desplazamiento viene de una flecha o
  del dedo (`userScroll.current = true` en los botones y en `pointerdown`/`keydown` de la pista) y, si
  `autoAdvance && !paused && !userScroll.current`, no tocar `announced`; o `aria-live="off"` en la región
  mientras gira solo y `polite` tras pausarlo. Además, poner el botón Pausar el primero del grupo de
  controles (hoy va tras la pista y las flechas).

**A2. Ficha con el texto al 200 %: el título empuja Guardar y Compartir fuera de la pantalla**
- Criterio: 1.4.4 Cambio de tamaño del texto, AA (riesgo; con zoom de página normal no pasa porque el
  diseño cambia a móvil). Afecta a quien amplía solo el texto (Safari, Firefox "solo texto", ajustes del
  sistema).
- Dónde: `apps/web/src/components/templates/ProductTemplate.tsx:90-95` y
  `apps/web/src/components/molecules/PageTitle.tsx:23-29`. URL `/producto/ejemplo-bota-multitacos-nino-modelo-a/`.
- Qué pasa: a 1280 px con `font-size:200%`, "MULTITACOS" no cabe en la columna, el `h1` no encoge (hijo
  flex sin `min-width:0`) y Guardar y Compartir quedan en x = 1453-1541 px: la página se desplaza 261 px
  en horizontal. Captura `a11y-ficha-texto-200.png`.
- Arreglo: `min-w-0` en el `PageTitle` dentro de la fila flexible y, en `PageTitle`,
  `[overflow-wrap:anywhere] hyphens-auto` (ya lo pedía el paso 7, m6, para palabras largas y otros idiomas).

### Medios

**M1. Filas deslizables de tramos y subcategorías: el elemento enfocado queda cortado y no se pueden
mover con ratón**
- Criterio: 2.4.11 se cumple (se ve una parte); 2.4.12 (AAA) no. 1.4.10 en el límite.
- Dónde: `apps/web/src/components/organisms/gifts/GiftIdeas.tsx:93-96` (tramos de precio) y
  `apps/web/src/components/molecules/Subcategories.tsx:39` (fila de subcategorías del móvil), ambas con
  `overflow-x-auto scrollbar-hidden`.
- Qué pasa: a 320 px, al tabular a "Entre 20 y 40 €" se ve solo "Entre" (Chromium no desplaza la fila
  hasta mostrarlo entero). Sin barra visible, con ratón de rueda simple (p. ej. escritorio con zoom 200 %)
  no hay forma evidente de ver los últimos. Captura `a11y-regalos-tramos-320.png`.
- Arreglo (pregunta 3): en la fila, `onFocus={(e) => e.target.scrollIntoView({ inline: 'nearest',
  block: 'nearest' })}` y `scroll-padding-inline:1rem`; o `flex-wrap` por debajo de `lg`.

**M2. Asistente: "Pregunta 2 de 4" no se oye al llegar a la pregunta**
- Criterio: buena práctica de 1.3.1 y 2.4.6 (ya señalado en el paso 7, m7, sin aplicar).
- Dónde: `apps/web/src/components/organisms/boot-finder/BootFinder.tsx:203-209`. `/encuentra-tu-bota/`.
- Qué pasa: al contestar, el foco va al `h2` de la pregunta (bien), pero el progreso es un párrafo
  anterior sin relación; el lector dice la pregunta sin saber en cuál está. No hay región de estado.
- Arreglo: `id="finder-progress"` en el párrafo y `aria-describedby="finder-progress"` en el `h2`.

**M3. Menú del móvil: el botón de volver se llama igual que el título**
- Criterio: 2.4.6 Encabezados y etiquetas (AA, de forma leve) y 4.1.2.
- Dónde: `apps/web/src/components/organisms/header/LevelMenu.tsx:28-39` (botón "‹ Menú") y
  `HeaderActions.tsx:57-67` (título del drawer "Menú").
- Qué pasa: dentro de un nivel, el lector oye "Menú, botón" y el título del diálogo también es "Menú":
  no dice que vuelve. Las filas de categoría ("Botas, botón") tampoco dicen que abren otro nivel.
- Arreglo: nombre "Menú: volver" (empieza por el texto visible, 2.5.3) con
  `<span className="sr-only">: volver</span>`; en las filas de categoría,
  `aria-describedby` a un texto oculto "Abre sus secciones".

**M4. Pausa del carrusel automático detrás de la pista**
- Criterio: 2.2.2 Pausar, detener, ocultar (cumple; está a la vista y con el foco dentro se para), pero el
  control llega después de todos los elementos de la pista en el orden del tabulador.
- Dónde: `CarouselTrack.tsx:195-205`.
- Arreglo: mover el botón Pausar antes de la pista en el DOM (puede seguir viéndose abajo con `order`
  solo si el orden visual y el de foco no se contradicen; lo más simple es pintar la fila de controles
  arriba de la pista en el automático). Ver también A1.

### Bajos

- **b1. Objetivos de menos de 24 px que pasan por espaciado** (2.5.8 cumple): índice de las guías
  (21 px de alto, vecinos a 22,3 px del centro), "Configurar cookies" del pie (118 × 20), enlaces de
  créditos (18 px), nombre de producto en filas (19 px). Recomendado `min-h-tag` (24 px) en enlaces
  sueltos fuera de una frase, como ya tienen las migas.
- **b2. Nota de "precio comprobado"** (`apps/web/src/components/atoms/InfoButton.tsx:20-41`): el nombre del
  botón y la nota (`aria-describedby`) son el mismo texto; con el foco, el lector lo dice dos veces.
  Quitar `aria-describedby` (la nota es visual) o dejar como nombre solo "Precio comprobado".
- **b3. Resultado del asistente con el mismo H1 que el asistente** ("¿Qué botas necesitas?",
  `/encuentra-tu-bota/resultado/…`): quien navega por encabezados no distingue pregunta y resultado.
  Valorar con seo-agent un H1 de resultado (la regla "una URL, una palabra clave" manda).
- **b4. Banner de cookies antes de "Saltar al contenido"**: es la decisión del paso 7 (no modal, primero
  en el documento) y funciona; solo constatar que el primer Tab va a "Política de cookies" y que su `h2`
  queda antes del `h1`. Sin cambio.
- **b5. Panel de cookies (`<dialog>` nativo)**: el tabulador sale del diálogo a la interfaz del navegador
  y vuelve (comportamiento estándar de `showModal()`, no es trampa ni fuga a la página). Sin cambio.

## 3. Lo que ya cumple (medido)

- **Contraste (1.4.3, 1.4.11)**: 0 textos por debajo del mínimo sobre fondos lisos en 27 URL a 320 y a
  1280 px. Sobre fotos (peor píxel bajo el texto): cabecera transparente de la portada 7,94:1; antetítulo
  9,38; título comercial 8,28; "Regalos de Navidad y Reyes" 5,49 (56 px) y 5,72 (22 px a 375); textos de
  bloques con foto entre 5,41 y 10,5. Todos por encima de 4,5 o 3.
- **Foco visible (2.4.7)**: todas las paradas visibles cambian al enfocarse (comparación píxel a píxel),
  también con colores forzados emulados; solo fallan las invisibles de B2 y B3.
- **Sin trampas (2.1.2)**: todos los recorridos vuelven al principio. Drawers (Radix) atrapan el foco
  dentro, foco inicial en el título, Escape cierra y devuelve el foco a su botón (menú, buscador,
  filtros, compartir); el panel de cookies vuelve a "Configurar" y, si ya no existe, al logo.
- **Megamenú**: botones con `aria-expanded`/`aria-controls`, Intro abre, Tab recorre el panel, Escape
  vuelve al botón, salir con Tab lo cierra.
- **Buscador**: combobox con `aria-expanded`, `aria-controls` solo con la lista, `aria-activedescendant`
  con flechas, grupos con rótulo, "8 sugerencias" en región de estado; primer Escape cierra la lista y
  el segundo vacía el campo.
- **Anuncios (4.1.3)**: recuento de filtros ("11 botas con estos filtros"), cookies guardadas, ruleta
  ("Idea: …", el foco se queda en "Otra idea"), quitar del comparador con "Deshacer" y foco al siguiente
  "Quitar", guardado en la ficha.
- **Movimiento (2.3.3 informativo, 2.2.2)**: con reducir movimiento, 0 transiciones, la pista sin
  desplazamiento suave, el carrusel no gira y la ruleta da la idea al momento (53 ms).
- **Arrastre (2.5.7)**: no hay nada que solo funcione arrastrando; los carruseles tienen flechas.
- **Estructura**: un `h1` por página en las 27 URL, `lang="es-ES"`, landmarks con nombre, sin ids
  duplicados, sin imágenes sin `alt`, SVG con `aria-hidden`, tablas con `caption` y `scope`.
- **Reflujo (1.4.10)**: sin desplazamiento horizontal a 320 px en 26 de 27 URL (excepción: B4).
- **Espaciado de texto (1.4.12)**: sin textos recortados en 9 plantillas a 375 y 1280 px (salvo B4).

## 4. Checklist WCAG 2.2 AA

| Criterio | Estado | Notas |
|---|---|---|
| 1.1.1 Contenido no textual | Cumple | alt en todas las imágenes; iconos ocultos; botones de icono con nombre |
| 1.3.1 Información y relaciones | Cumple | mejora M2 |
| 1.4.3 Contraste mínimo | Cumple | medido en el navegador, también sobre fotos |
| 1.4.4 Cambio de tamaño del texto | Riesgo | A2 (ficha, solo texto al 200 %) |
| 1.4.10 Reflujo | No cumple | B4 (aviso legal, 22 px) |
| 1.4.11 Contraste no textual | Cumple | indicadores de foco y bordes de controles |
| 1.4.12 Espaciado del texto | No cumple | solo B4 |
| 1.4.13 Contenido al pasar/enfocar | Cumple | nota de precio: Escape cierra, se puede pasar el ratón |
| 2.1.1 / 2.1.2 Teclado, sin trampas | Cumple | |
| 2.2.2 Pausar, detener | Cumple | mejoras A1 y M4 |
| 2.4.3 Orden del foco | Cumple | |
| 2.4.7 Foco visible | No cumple | B2, B3 |
| 2.4.11 Foco no tapado (mínimo) | No cumple | B1 (y B2) |
| 2.5.3 Etiqueta en el nombre | Cumple | |
| 2.5.7 Movimientos de arrastre | Cumple | |
| 2.5.8 Tamaño del objetivo (mínimo) | Cumple | por espaciado en b1 |
| 3.1.1 Idioma de la página | Cumple | es-ES |
| 4.1.2 Nombre, función, valor | Cumple | mejora M3 |
| 4.1.3 Mensajes de estado | Cumple con ruido | A1 |

## 5. Lector de pantalla (razonado, no oído)

Según los patrones de la skill aria-patterns y el árbol de accesibilidad de Chromium:
- Drawers: `role="dialog"` modal con nombre (su título); el foco va al título, que se lee al abrir.
- Buscador: con VoiceOver en iOS/macOS `aria-activedescendant` en un `input` suele leerse bien en Safari,
  pero hay casos conocidos en que no anuncia la opción activa; comprobarlo con VoiceOver real.
- Grupos de sugerencias: listbox > group > ul con `role="presentation"` > option. Válido en ARIA; NVDA y
  JAWS anuncian el rótulo del grupo; VoiceOver no siempre. Sin verificar.
- Bandeja de comparar: el `role="status"` contiene el botón "Deshacer"; el anuncio lo leerá como texto
  ("Quitados de la comparación. Deshacer") y el foco se lleva al botón: correcto, sin duplicado de foco.
- Ruleta: primera idea con el foco en el nombre (se lee una vez), siguientes por región de estado: el
  anuncio doble del paso 7 está resuelto.
- Lo que solo se puede confirmar con lectores reales: orden y redacción de los anuncios en NVDA y
  VoiceOver, lectura de tablas del comparador con fila fija, y el comportamiento del `<dialog>` nativo en
  Safari.

## 6. Correcciones prioritarias

1. B1: `scroll-padding-bottom` con el alto del banner y de la bandeja (dos líneas de CSS, comprobadas).
2. B3: sin botón "Deshacer" en el mensaje oculto de las filas.
3. B2: migas ocultas visibles al recibir el foco (o no enlazables en el móvil, según la pregunta 1).
4. B4: `relative` en el contenedor de `DataTable`.
5. A1: el carrusel automático no anuncia sus propios avances; Pausar primero (M4).
6. A2: `min-w-0` y corte de palabras largas en el `h1`.
7. M1, M2, M3 y bajos.
8. Añadir a e2e: foco no tapado con banner y bandeja; ninguna parada de tabulador con tamaño ≤ 1 px.

## Para PENDIENTES

(No se ha tocado docs/PENDIENTES.md porque este paso es solo informe y otros agentes escriben a la vez;
quien integre el informe debe copiarlos allí con origen "paso 14, accesibilidad interface".)

- [ ] dev-agent: B1-B4, A1, A2 y M1-M4 de este informe (origen: paso 14).
- [ ] dev-agent: pruebas e2e de foco no tapado (banner y bandeja) y de paradas de tabulador invisibles.
- [ ] Equipo o QA con dispositivos: probar con VoiceOver (iPhone y Mac, Safari) y NVDA (Windows, Firefox
      o Chrome) el buscador, los drawers, el comparador y la ruleta; y Safari/Firefox en general.
- [ ] Auditar "Mi lista" cuando exista `/mi-lista/` (hoy da 404).
- [ ] seo-agent: H1 propio para el resultado del asistente (b3).

## Preguntas para el usuario

**1. Migas en el móvil.** En el móvil solo se ve "‹ nivel anterior", pero las otras migas siguen ahí
ocultas para el lector de pantalla y, al usar el teclado (tabulador), el cursor pasa por ellas sin que se
vea nada. Es un fallo de accesibilidad que hay que corregir. ¿Cómo?
- A (recomendada): la miga oculta aparece mientras tiene el cursor del teclado y se vuelve a ocultar al
  salir. Con el dedo no cambia nada.
- B: en el móvil, las migas ocultas dejan de ser enlaces; el lector oye el camino completo, pero solo se
  puede volver al nivel anterior.
- C: en el móvil se ve el camino completo, en varias líneas si hace falta.

**2. "Deshacer" tras guardar en las filas.** Al guardar un producto desde una fila (listados, regalos,
búsqueda), el lector de pantalla oye "Guardado en tu lista. Deshacer", pero ese "Deshacer" es un botón
invisible: quien usa teclado cae en él sin ver dónde está. ¿Qué hacemos?
- A (recomendada): en las filas, el lector oye solo "Guardado en tu lista"; para deshacer se vuelve a
  pulsar el corazón (como ahora para quien ve la pantalla). En la ficha sigue el "Deshacer" visible.
- B: mostrar el mensaje "Guardado en tu lista. Deshacer" bajo el corazón también en las filas (ocupa
  sitio y alarga cada fila al pulsar).
- C: el "Deshacer" sigue oculto pero aparece cuando recibe el cursor del teclado.

**3. Filas de botones deslizables en el móvil** (tramos de precio en regalos y subcategorías en los
listados). Hoy van en una sola línea que se desliza con el dedo, sin barra. Con el teclado, el botón
elegido puede quedar medio fuera de la pantalla, y con ratón no hay forma visible de deslizarla.
- A (recomendada): mantener una línea deslizable y, al llegar con el teclado, desplazarla sola para que
  el botón se vea entero. No cambia el aspecto.
- B: que los botones bajen a una segunda línea cuando no caben (sin deslizar; ocupa más alto).
- C: dejarlo como está (cumple el mínimo AA).


### Respuestas del usuario (13-12-2026)

Opción recomendada en las tres: **1 A** (la miga oculta aparece con el foco), **2 A** (sin "Deshacer"
oculto en las filas; en la ficha sigue visible) y **3 A** (la fila se desplaza sola al llegar con el
teclado). Aplicado en la ronda 8 (docs/pipeline/11-dev.md).
