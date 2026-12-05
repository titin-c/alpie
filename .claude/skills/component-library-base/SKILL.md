---
name: component-library-base
description: Especificaciones base para los componentes UI más comunes. Referencia para design-system-agent, ui-agent y dev-agent. Evita definir Button, Input, Modal y otros desde cero en cada proyecto.
used-by: design-system-agent, ui-agent, dev-agent
---

## Cómo usar este archivo

Estos son los **componentes base estándar**. El design-system-agent los toma como punto de partida
y los adapta con los tokens del proyecto (colores, radios, tipografía).

El dev-agent usa las interfaces TypeScript y los patrones de implementación como base del código.

Nunca copiar literalmente sin adaptar los tokens del proyecto.

---

## COMPONENTES BASE

---

### Button

```
Variantes: primary | secondary | danger | ghost | link
Tamaños:   sm | md | lg
Estados:   default | hover | focus | active | disabled | loading
```

**Props TypeScript:**
```ts
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'link';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  ariaLabel?: string;
}
```

**Reglas de uso:**
- `primary`: máximo 1 por sección visible. Acción principal.
- `secondary`: acciones alternativas. Puede haber varios.
- `danger`: solo para acciones destructivas e irreversibles.
- `ghost`: acciones terciarias, navegación, contextos de baja jerarquía.
- `link`: navegación que parece texto. No para acciones de formulario.
- `loading`: deshabilitar click, mostrar spinner, aria-busy="true".

**Tokens aplicados:**
- background: `color-primary` / `color-secondary` / `color-error` / transparent
- text: `color-neutral-100` (sobre primary/danger) / `color-primary` (ghost/link)
- border-radius: `border-radius-md`
- font-size: `font-size-sm` (sm) / `font-size-md` (md) / `font-size-lg` (lg)
- padding: spacing-2 spacing-4 (sm) / spacing-3 spacing-6 (md) / spacing-4 spacing-8 (lg)
- focus: outline `color-focus` 2px offset 2px

---

### Input / TextField

```
Variantes: default | error | success | disabled
Tipos:     text | email | password | number | search | tel
```

**Props TypeScript:**
```ts
interface InputProps {
  label: string;
  name: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'search' | 'tel';
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
  disabled?: boolean;
  required?: boolean;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;  // botón, toggle, icono
  autoComplete?: string;
  id?: string;
}
```

**Anatomía:**
```
[Label]              ← siempre visible, nunca solo placeholder
[Left icon] [Input field] [Right element]
[Error message / Hint text]
```

**Reglas de accesibilidad (obligatorias):**
- `label` siempre asociado vía `htmlFor` + `id` o `aria-labelledby`
- Error: `aria-invalid="true"` + `aria-describedby` apuntando al mensaje de error
- Hint: `aria-describedby` apuntando al texto de ayuda
- Password: toggle mostrar/ocultar, aria-label del toggle debe cambiar ("Mostrar contraseña" / "Ocultar contraseña")
- Required: `required` + indicador visual (asterisco) + texto en label o hint

**Estados visuales:**
- default: borde `color-neutral-300`
- focus: borde `color-primary`, outline visible
- error: borde `color-error`, icono error, mensaje bajo el campo
- success: borde `color-success`, icono check (solo si la validación es necesaria)
- disabled: opacidad 0.5, cursor not-allowed, no interactivo

**Bug real recurrente — CSS por contenedor en vez de por tipo de control:** si el sistema de estilos aplica reglas por contenedor (ej. `.campo input, .campo textarea { width: 100%; padding: ...; }` en vez de una clase específica por componente), esa regla también alcanza a cualquier `<input type="checkbox">` o `<input type="radio">` que viva dentro del mismo contenedor — y un checkbox/radio con `width: 100%` se renderiza como un rectángulo del ancho completo del contenedor en vez de su tamaño natural. Excluir explícitamente esos tipos (`input:not([type="checkbox"]):not([type="radio"])`) o darles su propia regla (`width: auto`) siempre que exista una regla de ancho por contenedor. Ver también Checkbox/Radio más abajo y wcag-aaa-reference.md.

**Consistencia entre tipos de campo (bug real, distinto del anterior):** la regla de ancho/borde/padding de arriba se escribe fácilmente pensando solo en `input`/`textarea` y se olvida `select` — un `<select>` dentro del mismo `.campo` se queda entonces con el aspecto nativo del navegador (más pequeño, sin el borde consistente del resto de campos), aunque viva justo al lado de un `<input type="text">` en el mismo formulario. Incluir siempre `select` en esa regla compartida (`.campo input:not(...), .campo textarea, .campo select { ... }`) desde el principio, no como ajuste posterior.

---

### Textarea

Igual que Input pero:
```ts
interface TextareaProps extends Omit<InputProps, 'type' | 'leftIcon' | 'rightElement'> {
  rows?: number;
  maxLength?: number;
  showCount?: boolean;  // contador "120/500"
  resize?: 'none' | 'vertical' | 'auto';
}
```

**Regla:** `resize: vertical` por defecto. Nunca `horizontal`.

---

### Select / Dropdown

```ts
interface SelectProps {
  label: string;
  name: string;
  options: Array<{ value: string; label: string; disabled?: boolean }>;
  value: string | string[];
  onChange: (value: string | string[]) => void;
  multiple?: boolean;
  searchable?: boolean;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
}
```

**Accesibilidad:**
- Nativo `<select>` para casos simples (mejor soporte AT)
- Custom select: role="combobox", aria-expanded, aria-controls apuntando a listbox
- Opciones: role="option", aria-selected
- Teclado: flechas para navegar, Enter para seleccionar, Escape para cerrar

---

### Checkbox / Radio

```ts
interface CheckboxProps {
  label: string;
  name: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  error?: string;
  indeterminate?: boolean;  // solo Checkbox
}
```

**Reglas:**
- Label siempre a la derecha del control
- Área de click incluye el label (no solo el input)
- Grupo de radios: `role="radiogroup"` con `aria-labelledby` apuntando al título del grupo
- Indeterminate: solo para "seleccionar todos" en tablas
- Nunca debe heredar `width: 100%` (u otro estilo pensado para campos de texto) de una regla CSS compartida por contenedor — ver la nota en Input/TextField arriba. Su tamaño es intrínseco (~16-20px), no debe forzarse.

**Toggle switch vs. checkbox con label fijo — cuándo usar cada uno (lección real de un proyecto):** un toggle visual (pista + bola deslizante) es más "bonito" que un checkbox nativo, pero SOLO es la elección correcta si el texto que lo acompaña no cambia con el estado. Un patrón real que salió mal: reemplazar dos radio buttons ("Pantalla completa" / "En caja") por un único toggle cuyo texto visible cambiaba según el valor (`x-text="modo === 'caja' ? 'En caja' : 'Pantalla completa'"`) — el usuario final lo encontró confuso porque no podía distinguir de un vistazo "esto describe el estado actual" de "esto es lo que pasará si toco el control", especialmente en una lista de varios toggles seguidos. La corrección fue volver a `<input type="checkbox">`, con el texto SIEMPRE fijo describiendo qué activa la casilla (ej. "Diseño en caja (si no, pantalla completa)"), y reutilizar el mismo estilo del resto de checkboxes del formulario (heredado de la regla compartida de arriba) en vez de un componente visual nuevo. Un toggle switch solo es intuitivo cuando el estado on/off ya tiene una etiqueta fija y universalmente entendida al lado (ej. "Publicada" con pista rellena vs. vacía, sin que el propio texto cambie) — para cualquier ajuste de configuración con dos modos nombrados, un checkbox con label fijo es más legible que un toggle con label dinámico.

**Checkboxes/radios/range monocromos, no azules por defecto (bug real recurrente en sistemas blanco/negro):** en un sistema de diseño estrictamente monocromo (o cualquier paleta sin azul), el checkbox/radio/range NATIVO del navegador sigue pintándose azul del sistema operativo si no se toca `accent-color` — es fácil no darse cuenta porque el resto de controles (botones, inputs de texto) sí siguen los tokens del proyecto, y este se pasa por alto al no tener una clase propia que lo delate. Fijar `accent-color: var(--foreground)` (o el color de acento real del proyecto) en una regla global `input[type="checkbox"], input[type="radio"], input[type="range"] { accent-color: ...; cursor: pointer; }` desde el principio del sistema de diseño, junto con un tamaño explícito para checkbox/radio (`width`/`height: 20px`) — el tamaño intrínseco por defecto del navegador varía entre sistemas operativos y suele quedar pequeño para un objetivo táctil cómodo.

---

### SelectorFondo (color / degradado / imagen con recorte)

Selector de "modo de fondo" recurrente en cualquier sistema de diseño configurable por el usuario (fondo de página, fondo de sección, fondo de tarjeta destacada, etc.) — apareció primero en el design-system-agent de un CMS de landings (paso 15) y se generaliza aquí para no reconstruirlo desde cero en cada proyecto.

**Patrón UX:** un selector de modo con 3 botones (Color / Degradado / Imagen) que revela un sub-formulario distinto según el modo elegido — nunca los tres a la vez. Este "grupo de botones con `aria-pressed`, uno activo, para elegir entre N modos con nombre" (`role="group"` + botones `:aria-pressed`) es en sí mismo un patrón reutilizable con nombre de clase genérico — se ha vuelto a usar tal cual para el toggle proporcional/individual de SelectorTamanoTipografico más abajo. Preferirlo sobre un `<select>` cuando hay 2-4 opciones que conviene ver todas a la vez sin desplegar nada.

```
[●Color] [ Degradado] [ Imagen]     ← botones tipo toggle-group, uno activo
─────────────────────────────────────
modo=color:     [input type=color]
modo=degradado: [color 1] [color 2] [slider/input de ángulo 0-360°]
modo=imagen:    [input file] → [visor de recorte] → [confirmar recorte]
```

**Forma de dato (independiente de framework, pensada para guardarse como JSON):**
```ts
type Fondo =
  | { modo: 'color'; color: string }                                     // '#rrggbb'
  | { modo: 'degradado'; color: string; color2: string; angulo: number } // 0-360
  | { modo: 'imagen'; imagen_url: string };                              // SOLO rutas propias, nunca una URL externa arbitraria
```

Saneado obligatorio en servidor, un campo a la vez (nunca confiar en el cliente): color por regex `^#[0-9a-fA-F]{6}$`, ángulo clamped 0-360, y en modo imagen validar que `imagen_url` cumple el patrón exacto de tu propio endpoint de subida (ej. `^/uploads/marca/[a-f0-9]{16,40}\.(webp|png|jpe?g)$`) — aceptar una URL externa aquí abre una vía de SSRF/tracking de terceros.

**Recorte de imagen sin librería externa (Canvas nativo):** cuando el proyecto ya sigue el criterio de "sin dependencias salvo que sea realmente necesaria", el recorte se puede implementar a mano reproduciendo la semántica CSS `background-size:cover` + `background-position:X% Y%` en `drawImage()`:
1. El visor en pantalla usa CSS de verdad (`background-size:cover`, `background-position` controlado por arrastre/teclado, zoom con `transform:scale()` o ajustando el propio `background-size`) — así la vista previa es barata y fluida.
2. Al confirmar, se reproduce EXACTAMENTE la misma matemática en un `<canvas>` con `drawImage(origen, sx, sy, sWidth, sHeight, 0, 0, outW, outH)`: `sx/sy/sWidth/sHeight` se calculan a partir del mismo zoom y posición porcentual que ya se usaron para pintar el CSS, para que lo que el usuario vio en el visor sea pixel-consistente con el archivo final exportado (`canvas.toBlob()`).
3. Accesible por teclado: flechas para desplazar el recorte, +/- para hacer zoom, además del arrastre con ratón/touch.
4. El resultado final (blob del canvas) se sube al mismo endpoint de subida de imágenes del proyecto — nunca se guarda la imagen original sin recortar.

**Implementación Alpine.js (si el stack del proyecto lo usa) — bugs reales a evitar:**
- `x-ref` y `x-data` del componente deben vivir en el MISMO elemento. `Alpine.$data(el)` resuelve el scope reactivo del ancestro (o el propio elemento) más cercano con `x-data` — un `x-ref` puesto en un `<div>` envolvente SIN su propio `x-data` resuelve al scope del PADRE, no al del componente que se quiere leer/escribir desde fuera (por ejemplo, para leer el valor final del selector justo antes de guardar el formulario que lo contiene).
- Si el selector vive dentro de una pestaña que no es la activa por defecto, cargar sus datos iniciales dentro del método que cambia de pestaña (`cambiarTab()`/equivalente), nunca en `x-init` del panel — `x-init` solo se evalúa una vez, en el momento del montaje, cuando la pestaña por defecto casi nunca es la que contiene el selector.
- **Expresar "sin override" reproduciendo el contrato que el propio componente ya tiene, no inventando uno nuevo:** si este componente se reutiliza dentro de un flujo de "reset por bloque" (ver Registro compartido de bloques de estilo más abajo), su método `valor()` normalmente solo puede devolver `null` (= "sin override, hereda") en UNA combinación concreta de su estado interno — en este componente: `modo === 'imagen'` con `imagenUrl === null` (los modos color/degradado siempre construyen un objeto concreto, nunca null). El método de reset del propio componente debe llevar el estado exactamente a esa combinación (`modo = 'imagen'; imagenUrl = null`, además de limpiar los demás campos por higiene) en vez de añadir una vía nueva para representar "sin valor" — reutilizar el contrato que `valor()` ya expone al resto de la app.

**Separación de sistemas de diseño (si el proyecto tiene un panel de admin fijo/accesible AAA además de contenido publicado con estilo libre):** este componente y los tokens que produce son para el contenido con estilo LIBRE/editable (landings, páginas públicas, etc.) — nunca para el propio panel de administración, que debe mantener su sistema de diseño fijo (contraste AAA garantizado) independientemente de lo que el usuario configure para su contenido. Mantener ambos sistemas desacoplados desde el esquema de datos (columnas/tablas distintas), no solo a nivel visual.

---

### SelectorFuente (dropdown de tipografías con preview real por opción)

Selector de familia tipográfica (Google Fonts u otro catálogo curado) donde cada opción se muestra escrita EN SU PROPIA fuente, a un tamaño lo bastante grande para distinguir unas de otras de un vistazo — no una lista de nombres en texto plano. Apareció primero en el mismo CMS de landings que SelectorFondo (paso 15) y se generaliza aquí porque es un patrón que se repite en cualquier proyecto con tipografía configurable por el usuario.

**Decisión de implementación — `<select>` nativo con `<option>` estilizado, NO un combobox a medida:** la tentación es construir un desplegable propio (un botón + una lista `role="listbox"` con `role="option"`) para tener control total del render. No hace falta: Chrome, Firefox y Edge respetan `font-family` y `font-size` puestos con `style=` directamente en cada `<option>` (y en `<optgroup>`) de un `<select>` NATIVO — el propio navegador pinta cada opción en su tipografía real dentro del desplegable. Esto da la vista previa que se pide, gratis, sin escribir gestión de foco, teclado (flechas/Enter/Escape/type-ahead) ni comportamiento móvil a mano — el `<select>` nativo ya lo tiene todo, con soporte de lector de pantalla garantizado. Safari no respeta esos estilos en `<option>` y cae a la fuente del sistema para el texto de las opciones — degradación aceptable (el selector sigue siendo 100% operable y accesible en Safari, solo pierde la vista previa visual), muy preferible al coste y riesgo de accesibilidad de un combobox construido desde cero solo para evitar esa limitación puntual.

```html
<select>
  <option style="font-family: 'Playfair Display', serif; font-size: 1.15rem;">Playfair Display</option>
  <option style="font-family: 'Poppins', sans-serif; font-size: 1.15rem;">Poppins</option>
  <!-- ... -->
</select>
```

**Carga de las tipografías para la vista previa:** para que el navegador tenga con qué pintar cada `<option>` en su fuente real, hace falta cargar TODO el catálogo curado de una vez (no solo la fuente ya elegida) — una única petición combinada a la API de Google Fonts (`family=Fuente+Uno&family=Fuente+Dos&...&display=swap`) pidiendo solo el peso 400 (basta para distinguir la forma de la letra, no hace falta cada peso de cada fuente). Cargar esto de forma perezosa, solo cuando el propio selector se monta en pantalla (no en cada carga del panel de administración) — mismo criterio de "el admin es fijo/AAA, la tipografía dinámica solo se carga donde de verdad hace falta" que el resto de la cascada de marca.

**Catálogo curado, no el completo:** un catálogo de ~40-50 fuentes conocidas (agrupadas por categoría: sans-serif, serif, display, monoespaciada) mantiene el desplegable usable — el catálogo completo de Google Fonts supera las 1800 entradas, inmanejable en un `<select>`. Guardar, junto a cada fuente, sus pesos REALES publicados (no asumir que todas tienen los 9 pasos estándar 100-900) para poblar correctamente cualquier selector de grosor asociado.

**Varias familias en una sola petición cuando hay overrides por elemento:** si el proyecto permite elegir una fuente distinta por cada elemento (títulos, párrafo, botón...) además de la familia global, cargar cada una con su propia etiqueta/petición dispara N peticiones de red innecesarias. La API css2 de Google Fonts acepta varios parámetros `family=` en la MISMA url (`?family=Poppins:wght@400;700&family=Lora:wght@600&display=swap`) — construir un único href combinando todas las familias/pesos que de verdad hacen falta en esa página (la global siempre, más cada override real de cada elemento) en vez de una petición por familia. Un método que ya construye la url de una sola familia puede delegar en el método de varias (`cssHref(f, pesos) = cssHrefMultiple({f: pesos})`) para no duplicar la lógica de construcción de query string.

---

### SelectorTamanoTipografico (escala proporcional vs. propiedades individuales por tipo de elemento)

Toggle de dos modos EXCLUYENTES para las propiedades tipográficas de un sistema configurable, patrón que apareció en el mismo CMS de landings que SelectorFondo/SelectorFuente (paso 15): (1) **proporcional**, un único porcentaje que escala todos los tamaños base a la vez manteniendo las proporciones entre ellos (`font-size: calc(base * escala)`), y (2) **individual**, un conjunto de campos por cada tipo de elemento semántico (h1, h2, h3, h4, párrafo, botón, ítem de menú...) que sustituye por completo al modo proporcional para ese elemento. Nunca se combinan — es un toggle real, no ajustes independientes.

**Por qué como variables CSS con fallback, no como una condicional en cada plantilla:** cada regla de un elemento se escribe con una variable de "valor individual" cuyo *fallback* es el cálculo/valor proporcional de siempre —

```css
.elemento-h1 { font-size: var(--tamano-h1, calc(var(--font-size-base-h1) * var(--escala, 1))); }
```

— y el backend solo EMITE la variable `--tamano-h1` cuando el modo activo es "individual"; en modo "proporcional" la variable nunca se declara, así que la regla cae sola a su cálculo de toda la vida. Resultado: activar el toggle no exige tocar ninguna plantilla ni duplicar CSS por modo, y el modo proporcional queda bit a bit idéntico a como era antes de que existiera el modo individual (cero riesgo de regresión visual para quien no lo activa).

**Generalización a más propiedades que solo el tamaño (mismo mecanismo, más columnas por fila):** el patrón de "una fila compacta por elemento semántico" generaliza limpio a cualquier conjunto de propiedades tipográficas por elemento, no solo el tamaño — fuente, color, grosor, cursiva/subrayado (estilo/decoración CSS), espaciado entre letras, altura de línea — todas con el mismo mecanismo de variable-CSS-con-fallback: la variable individual solo se emite en modo "individual"; su fallback es siempre la variable global de marca correspondiente, que a su vez siempre tiene un valor real (nunca puede faltar). Cuando el conjunto de propiedades por fila crece, generar la fila desde una única estructura de datos del lado servidor (un array `elemento => {etiqueta, valoresPorDefecto}`) y reutilizar ese mismo array tanto para el HTML de cada fila como para el JSON de "campos que pertenecen a este bloque" (ver Registro compartido de bloques de estilo más abajo) — evita mantener la misma lista de elementos duplicada a mano en varios sitios que se acaban desincronizando.

**Un color de marca ya reutilizado como fondo de un componente nunca debe auto-aplicarse también como su color de texto:** si `color_primario` ya es el fondo de un botón (`background: var(--marca-color-primario)`), un fallback automático de "todo texto sin color propio hereda `color_primario`" aplicado sin excepción convertiría el texto del propio botón en invisible (mismo color que su propio fondo). Excluir explícitamente ese elemento del fallback automático — su color de texto debe quedar siempre opt-in (una variable propia, sin fallback automático al color de marca que ya está usando para otra cosa en ese mismo componente).

**Encabezados insertados a mano dentro de un editor de texto enriquecido (no solo los de cada módulo):** si el proyecto tiene un editor de texto enriquecido que permite insertar h1-h4 dentro de un campo de contenido largo, esos encabezados necesitan su propio tamaño aunque no tengan la clase específica de ningún módulo. Solución de bajo riesgo: reglas por ETIQUETA envueltas en `:where()` —

```css
:where(h1) { font-size: var(--tamano-h1, calc(...)); }
:where(h2) { font-size: var(--tamano-h2, calc(...)); }
```

— `:where()` tiene especificidad CERO a propósito, así que nunca puede ganarle a la clase específica de un módulo (`.modulo-hero__titulo`, etc.), sea cual sea el orden de las reglas en la hoja de estilos; solo actúa como valor por defecto para un encabezado "suelto" sin clase propia. Ojo con selectores que combinen un ID de contenedor (`#main-content h1`) para intentar "acotar" esta regla genérica: un ID tiene MÁS especificidad que una clase, así que en vez de quedar por debajo de `.modulo-hero__titulo` como se pretende, la pisaría — usar siempre `:where(...)` (o una clase de especificidad baja real) para este tipo de hook genérico, nunca un ID.

**Campos "preparados" sin consumidor real todavía:** es válido añadir un campo individual (ej. "menú de navegación") aunque el proyecto todavía no tenga ningún elemento real que lo consuma, si se sabe que se va a construir pronto — pero debe quedar dicho explícitamente en el propio formulario (hint de "no tiene efecto visible por ahora") para que quien lo configure no piense que está roto.

**Encabezados en el editor de texto enriquecido — cuidado con la jerarquía de h1:** si el proyecto ya tiene una regla de accesibilidad de "un único h1 por página" (ver un módulo tipo Hero que imprime su propio `<h1>` de verdad), permitir insertar TAMBIÉN un h1 a mano dentro de un campo de texto enriquecido puede acabar produciendo más de un h1 en la misma página. Puede ser una decisión consciente y válida (ej. como red de seguridad para cuando ese módulo no está presente en la página) — pero es una decisión de accesibilidad real que hay que plantear explícitamente al responsable del proyecto, nunca dar por hecho en silencio ni en una ni en otra dirección.

---

### ComprobadorDeContraste (WCAG en cliente, para color configurable por el usuario)

Cuando un proyecto permite al usuario final elegir colores de texto libremente (ej. un color primario/secundario de marca aplicado a títulos/párrafos de contenido publicado), un color mal elegido puede quedar con un contraste insuficiente contra el fondo real sin que nada lo avise en el momento de guardarlo. Patrón: una utilidad de solo-cliente (sin librería — la fórmula de luminancia relativa WCAG cabe en ~20 líneas) que calcula el ratio de contraste y muestra un aviso junto al selector de color en cuanto cambia — nunca bloqueante, solo informativo (el usuario puede tener razones válidas para ignorarlo, ej. un color de marca ya establecido en otro medio).

**Fórmula:** luminancia relativa por canal (`sRGB → lineal: c<=0.03928 ? c/12.92 : ((c+0.055)/1.055)^2.4`, luego `L = 0.2126*R + 0.7152*G + 0.0722*B`), ratio = `(L1+0.05)/(L2+0.05)` con L1 el más claro de los dos colores. Umbral único 4.5:1 (AA texto normal) aplicado de forma uniforme aunque el criterio real distinga 7:1 para texto normal (AAA) de 4.5:1 para texto grande — usar el umbral más permisivo de forma pareja es más simple de comunicar en la UI y sigue siendo seguro incluso para el caso de texto grande, evitando falsos positivos frecuentes en botones/titulares grandes.

**Contra qué fondo comparar cuando no hay un color de fondo plano explícito configurado:** si el fondo real es una imagen, un degradado, o simplemente "no configurado todavía", no hay UN color contra el que calcular el ratio. Comprobar contra AMBOS fondos por defecto del sistema (el de modo claro y el de modo oscuro, ej. `#ffffff`/`#121212`, tomados de los propios tokens del proyecto) y avisar si falla en cualquiera de los dos — un visitante público puede estar en cualquiera de los dos modos según su sistema operativo, así que el color debe funcionar en ambos. Solo cuando el fondo configurado es un color plano explícito se compara contra ese único valor real, en vez de contra los dos por defecto.

---

### Registro compartido de bloques de estilo (para reset/reinicio parcial)

Cuando un formulario de estilo/marca se organiza en bloques visuales (colores, tipografía, espaciado, layout, fondos...) y se quiere ofrecer un botón de "reset" por bloque — un icono de reset pequeño (ghost, flecha circular antihoraria tipo "deshacer") junto a la cabecera de cada bloque, nunca un único botón grande que borra todo el formulario a la vez, que compite visualmente con las acciones principales y es fácil de pulsar por error — conviene extraer UNA lista de qué campos pertenece a cada bloque a un módulo compartido en vez de duplicarla en cada sitio que necesita esa información (el propio formulario, y cualquier lógica de reset a distintos niveles de una cascada empresa→landing→módulo). Un objeto `{ nombreBloque: { campos: [...], defectos: {...} } }`, generado programáticamente a partir de la misma lista de elementos/campos que ya usa el backend (nunca una segunda lista mantenida a mano por separado — se desincroniza con el tiempo, sobre todo cuando el bloque de tipografía crece con nuevas propiedades, ver SelectorTamanoTipografico arriba).

**El significado de "reset" cambia según el nivel de la cascada, con la MISMA lista de campos:** en el nivel raíz de la cascada (ej. "empresa", donde no hay ningún nivel superior del que heredar) resetear un bloque significa devolver esos campos a sus valores por defecto del sistema (`Object.assign(estado, bloque.defectos)`). En cualquier nivel que SÍ hereda de otro (ej. "landing" respecto a "empresa", o "módulo" respecto a "landing" cuando ese nivel exista), resetear ese mismo bloque significa BORRAR el override — quitar del objeto guardado cada campo del bloque (`delete estado[campo]` por cada uno) — para que el objeto quede sin esas claves y el renderer vuelva a heredar del nivel superior, en vez de fijar un valor concreto igual al por defecto. Si la arquitectura de guardado ya es "override por campo, campo ausente = hereda" (el patrón más simple y el que evita tener que distinguir explícitamente "no configurado" de "configurado igual al valor por defecto"), este reset no exige ningún cambio de backend — es puro comportamiento de cliente antes de guardar, construido sobre un contrato de guardado que ya existía por otras razones.

---

### PanelFlotanteArrastrable (visor/widget auxiliar arrastrable y plegable, con posición persistida por contexto)

Cuando un widget auxiliar de solo-lectura (una vista previa en vivo, un mini-mapa, un asistente contextual) necesita flotar sobre un formulario largo y ese mismo componente compartido se incluye en más de un contexto de layout — apareció primero en el visor de vista previa de tipografía del mismo CMS de landings (paso 15, ronda 6), cuando ninguna esquina fija (`position:fixed`/`sticky`) resultó segura a la vez en una página completa alineada a la izquierda y en un drawer lateral acoplado a la derecha.

**Diagnóstico: por qué "elegir mejor la esquina" no es la solución general.** Un widget flotante compartido entre dos o más contextos de layout distintos (una página de ancho completo vs. un panel lateral fijo, un formulario corto vs. uno largo con scroll) no tiene garantizado un corner seguro: cualquier esquina puede coincidir con el propio contenido que el widget debería complementar, no tapar. Además, si el widget vive DENTRO del árbol DOM de un contenedor que a su vez tiene `position` + `z-index` propios (un drawer, un modal), sigue perteneciendo al stacking context de ese contenedor para el orden de PINTADO aunque escape de su flujo de layout con `position:fixed` — un z-index bajo en el widget puede perder contra el propio contenedor si llegan a solaparse en pantalla, sorprendentemente incluso estando "fuera" de él visualmente en otras condiciones.

**Solución: hacerlo arrastrable y plegable, con posición persistida POR CONTEXTO, no una posición global.** En vez de perseguir una esquina universalmente segura, dejar que el propio usuario reubique el panel donde le convenga en cada pantalla, y recordarlo:
- Arranca en una posición CSS por defecto razonable (la mejor esquina disponible en el contexto más común).
- Arrastrable con ratón (`mousedown`/`mousemove`/`mouseup`), touch (`touchstart`/`touchmove`/`touchend`, con `touch-action:none` en el asa para que el navegador no interprete el gesto como scroll de página) y teclado (flechas con un paso fijo en px, mismo criterio de accesibilidad que un recortador de imagen con teclado — ver SelectorFondo arriba).
- Clamped a los límites del viewport usando las dimensiones REALES del panel en cada movimiento (no un valor fijo asumido), para que nunca pueda arrastrarse fuera de la pantalla.
- Plegable a solo su cabecera (icono de "asa"/grip + etiqueta + botón de plegar con `aria-expanded`), para minimizarlo sin cerrarlo del todo.
- Posición (x/y) y estado plegado se guardan en `localStorage`, con una CLAVE DISTINTA por contexto de uso (ej. el mismo prefijo de `id` que ya use el formulario que lo incluye) — la posición elegida en un contexto (página completa) no debe interferir con la elegida en otro (dentro de un drawer), aunque sea la misma instancia del componente compartido.

**Bug real a evitar — un botón hijo dentro de la cabecera de arrastre dispara el arrastre además de su propia acción:** si el asa/cabecera entera tiene un listener de `mousedown` que inicia el arrastre, cualquier botón interactivo DENTRO de esa misma cabecera (ej. el botón de plegar) recibe el mismo `mousedown` por burbujeo antes de que llegue su propio `click` — el resultado es que una simple pulsación en ese botón también "fija" la posición del panel a sus coordenadas actuales (pasa de "usando la posición CSS por defecto" a "posición explícita guardada") aunque el usuario no haya arrastrado nada. Cortar la propagación en el botón hijo tanto para `mousedown` como para `touchstart` (no solo para `click`) — un guard solo en `click` no es suficiente, porque el arrastre ya se disparó en el evento anterior de la cadena. Verificar con una prueba real (headless o manual) que la posición no cambia tras pulsar el botón hijo sin arrastrar.

**Reutilizable para cualquier widget flotante compartido entre contextos, no solo vistas previas de tipografía** — mini-mapas, asistentes contextuales, paneles de depuración en desarrollo, cualquier "segunda superficie" flotante que conviva con un formulario o contenido principal en más de un layout del mismo proyecto.

---

### PieFormularioFijo (footer de acciones siempre visible, en drawer y en página completa)

En un formulario largo con scroll (un drawer con varias pestañas, o una página de configuración con secciones), el botón de guardar al final del contenido queda fuera de vista tras el primer scroll — el usuario tiene que desplazarse hasta el final para encontrarlo, incluso después de haber hecho el cambio que quería guardar. Apareció como bug real en el mismo CMS de landings (paso 15, ronda 6): un drawer con pestañas ya tenía un pie fijo correcto en UNA pestaña (activado con una condición `x-show`/`v-if` sobre esa pestaña en concreto) y las demás enterraban cada una su propio botón al final de su formulario — el fix no fue "añadir un pie a cada pestaña", sino quitar la condición del pie ya existente y hacer que muestre las acciones de la pestaña activa, sea cual sea.

**Dos mecanismos según si el contenedor ya es un panel de altura fija (drawer/modal) o una página normal:**
- **Dentro de un drawer o modal ya `position:fixed` con su propio scroll interno** (ej. `.drawer { position:fixed; display:flex; flex-direction:column }` con `.drawer__cuerpo { flex:1; overflow-y:auto }`): un simple elemento HERMANO del cuerpo scrollable, después de él en el DOM (`.drawer__pie`), queda anclado al fondo del panel automáticamente por el propio `flex-direction:column` — sin CSS extra, sin `position:fixed` propio. Es el mecanismo más simple y el que hay que preferir si el contenedor ya tiene esta estructura.
- **En una página normal sin ningún panel de altura fija** (contenido que fluye con el scroll del propio documento): un nuevo elemento `position:fixed; left:0; right:0; bottom:0` con su propio `z-index` — por debajo del z-index de cualquier drawer/modal que pueda abrirse SOBRE esa página, para que un diálogo abierto siga ganando visualmente. Añadir `padding-bottom` al contenedor de contenido scrollable para que la barra fija nunca tape el último campo del formulario.

**Un único pie compartido con bloques condicionales por pestaña, no un pie por pestaña ni una acción de guardado unificada:** cuando el formulario tiene varias pestañas y cada una guarda datos genuinamente distintos (llama a un endpoint distinto, tiene su propio estado de carga/error), el pie sigue siendo UN solo elemento del DOM — pero su contenido interior se condiciona por pestaña activa (`<template x-if="tabActiva === 'x'">`/equivalente por cada pestaña), reutilizando el método/propiedad de guardado que YA existía para esa pestaña. Nunca inventar una acción de "guardar todo" unificada cuando las pestañas guardan cosas distintas — el usuario debe seguir pudiendo guardar solo la sección en la que está.

**Antes de tocar el pie de un formulario con pestañas, comprobar si ya existe un pie condicionado a una sola pestaña** (un `x-show`/`v-if` sobre el contenedor del pie apuntando a la pestaña por defecto) — es la señal de que el pie se diseñó pensando solo en esa pestaña y se generalizó tarde; el fix es casi siempre quitar esa condición del contenedor y mover la condición hacia adentro, a bloques por pestaña, en vez de construir un mecanismo nuevo desde cero.

---

### Modal / Dialog

```ts
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  size?: 'sm' | 'md' | 'lg' | 'fullscreen';
  children: React.ReactNode;
  footer?: React.ReactNode;
  closeOnOverlayClick?: boolean;
  closeOnEsc?: boolean;
}
```

**Comportamiento obligatorio:**
- Al abrirse: foco se mueve al primer elemento focusable del modal (o al título si no hay)
- Focus trap: Tab/Shift+Tab no salen del modal mientras está abierto
- Al cerrarse: foco regresa al elemento que lo abrió (trigger)
- Escape cierra el modal (salvo `closeOnEsc={false}` justificado)
- Overlay click cierra por defecto
- Scroll del body bloqueado mientras el modal está abierto
- aria-modal="true", role="dialog", aria-labelledby apuntando al título

**Estructura HTML obligatoria:**
```html
<div role="dialog" aria-modal="true" aria-labelledby="modal-title">
  <h2 id="modal-title">[Título]</h2>
  <div>[Contenido]</div>
  <div>[Footer con acciones]</div>
  <button aria-label="Cerrar">×</button>
</div>
```

---

### Toast / Notification

```ts
interface ToastProps {
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;      // ms. 0 = no auto-cierra
  action?: {
    label: string;
    onClick: () => void;
  };
  onClose?: () => void;
}
```

**Comportamiento:**
- Posición: bottom-right (desktop) / bottom-center (mobile)
- Auto-cierre: 4000ms (success/info), 6000ms (warning), no auto-cierra (error)
- aria-live="polite" para success/info/warning
- aria-live="assertive" para errores críticos
- Botón de cierre siempre presente
- Acción de undo: máximo 1 acción por toast

---

### Badge / Tag / Chip

```ts
interface BadgeProps {
  label: string;
  variant: 'neutral' | 'primary' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md';
  removable?: boolean;    // Chip
  onRemove?: () => void;
  dot?: boolean;          // Solo indicador de estado, sin texto
}
```

**Regla de accesibilidad:**
- Si el badge comunica estado (ej: "Activo", "Error") → no solo con color, siempre con texto
- Si es removable: botón de cierre con aria-label="Eliminar [label]"

---

### Card

```ts
interface CardProps {
  children: React.ReactNode;
  padding?: 'sm' | 'md' | 'lg' | 'none';
  shadow?: 'sm' | 'md' | 'lg' | 'none';
  clickable?: boolean;
  href?: string;          // si es un enlace
  onClick?: () => void;
}
```

**Regla:** Si la Card es clickable, el área completa debe ser interactiva.
- Si tiene un link principal: `<a>` que cubre toda la Card
- Si tiene múltiples acciones: no hacer la Card entera clickable, usar botones individuales

---

### Table

```ts
interface TableProps<T> {
  columns: Array<{
    key: keyof T;
    label: string;
    sortable?: boolean;
    render?: (value: T[keyof T], row: T) => React.ReactNode;
    width?: string;
  }>;
  data: T[];
  loading?: boolean;
  emptyMessage?: string;
  onSort?: (key: keyof T, direction: 'asc' | 'desc') => void;
  selectable?: boolean;
  onSelectionChange?: (selected: T[]) => void;
}
```

**Accesibilidad obligatoria:**
- `<table>` semántico con `<thead>`, `<tbody>`, `<th scope="col">`
- Si hay ordenación: aria-sort="ascending|descending|none" en el `<th>` activo
- Si hay selección: `<th scope="col">` con checkbox para "seleccionar todos"
- Loading: aria-busy="true" en la tabla, skeleton en las celdas
- Empty state: fila con `colspan` completo y mensaje centrado

---

### Skeleton / Loading placeholder

```ts
interface SkeletonProps {
  variant: 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
  lines?: number;         // Para variant="text", número de líneas
  animated?: boolean;     // shimmer effect
}
```

**Regla:** Usar Skeleton por sección, no Spinner global.
- Spinner: solo para acciones puntuales (submit de formulario, upload)
- Skeleton: para carga inicial de contenido de página o sección

---

### EmptyState

```ts
interface EmptyStateProps {
  title: string;
  description?: string;
  illustration?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary';
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
}
```

**Tipos de empty state (mensajes distintos):**
- Primera vez / sin datos: mensaje de bienvenida + CTA para crear
- Sin resultados de búsqueda: "No encontramos resultados para [término]" + limpiar filtros
- Error de carga: mensaje de error + retry
- Sin permisos: explicar qué se necesita + acción para solicitarlo

---

### ErrorBoundary

```tsx
// Patrón estándar — no modificar
class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  state = { hasError: false };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Log to error tracking service
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <EmptyState
          title="Algo salió mal"
          description="Recarga la página o contacta con soporte si el problema persiste."
          action={{ label: 'Recargar', onClick: () => window.location.reload() }}
        />
      );
    }
    return this.props.children;
  }
}
```

---

## PATRONES DE COMPOSICIÓN COMUNES

### Form con validación

```tsx
// Estructura base — adaptar al formulario concreto
const Form = () => {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (name: string, value: string) => {
    // Validar al salir del campo (onBlur), no en cada keystroke
  };

  return (
    <form noValidate onSubmit={handleSubmit}>
      <Input
        label="Email"
        name="email"
        type="email"
        error={errors.email}
        onBlur={(e) => validate('email', e.target.value)}
        // ...
      />
      <Button type="submit" loading={isSubmitting}>
        Enviar
      </Button>
    </form>
  );
};
```

**Reglas de validación:**
- Validar al perder el foco (blur), no en cada keystroke
- En submit: validar todos los campos y hacer scroll al primero con error
- Mensajes de error: específicos y accionables ("El email no es válido" no "Error")
- No mostrar errores en campos no tocados todavía

### ConfirmationModal (destructive actions)

```tsx
// Patrón estándar para acciones destructivas
const ConfirmDeleteModal = ({ isOpen, onClose, onConfirm, itemName }) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title={`¿Eliminar ${itemName}?`}
    size="sm"
    footer={
      <>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button variant="danger" onClick={onConfirm}>Eliminar</Button>
      </>
    }
  >
    <p>Esta acción no se puede deshacer.</p>
  </Modal>
);
```

---

## PATRONES DE LAYOUT RESPONSIVE

Bug real y recurrente en dashboards/paneles de administración: un layout de dos columnas (contenido + sidebar) o una barra de cabecera (título + botones de acción) en `display:flex` sin `flex-wrap` y sin `min-width:0` en los hijos no se adapta a pantallas estrechas. En vez de apilarse o encogerse, empuja el ancho de toda la página y aparece scroll horizontal — el fallo no se ve probando solo en escritorio, hace falta un ancho de viewport realmente estrecho (320-400px).

**Regla para todo contenedor flex/grid de nivel de página** (no un botón individual dentro de un componente):
- `flex-wrap: wrap` si sus hijos son de ancho variable (fila de botones de acción, cabecera con título+acciones).
- `min-width: 0` en los hijos directos que puedan contener texto largo, tablas o listas — es lo que permite que se encojan/trunquen en vez de forzar el ancho del padre (un flex item, por defecto, nunca se encoge por debajo del ancho intrínseco de su contenido).
- Layout de columnas (contenido + sidebar/aside): apilarlas en una sola columna por debajo de un breakpoint razonable (~768-900px) vía media query — no basta con que quepan técnicamente, dos columnas muy estrechas son ilegibles en móvil.
- Si estos contenedores se definen con estilos inline (`style="display:flex; ..."`) en vez de una clase CSS, sacarlos a una clase desde el principio — un estilo inline no se puede sobrescribir con una media query sin `!important`, así que corregirlo después obliga a un cambio adicional que se evita definiéndolo bien la primera vez.

Probar siempre a un ancho real de 320-400px, no solo achicando un poco la ventana de escritorio — ver también wcag-aaa-reference.md (criterio 1.4.10 Reflow).

---

## CHECKLIST DE COMPONENTE COMPLETO

Antes de considerar un componente implementado:

- [ ] Todas las variantes del design system implementadas
- [ ] Todos los estados: default, hover, focus, active, disabled, loading (si aplica)
- [ ] Props tipadas con TypeScript
- [ ] Sin valores hardcodeados (solo tokens CSS)
- [ ] Focus visible con contraste ≥ 3:1
- [ ] Atributos ARIA según tipo de componente
- [ ] Soporte de teclado (Enter/Space/flechas según patrón)
- [ ] Error boundary si el componente puede fallar
- [ ] EmptyState si el componente puede estar vacío
- [ ] Si el componente vive dentro de un layout flex/grid de página: sin scroll horizontal a 320-400px de ancho (ver PATRONES DE LAYOUT RESPONSIVE)
- [ ] Si el componente es un widget flotante compartido entre más de un contexto de layout (página completa, drawer, modal): considerar si es arrastrable/plegable en vez de anclado a una esquina fija (ver PanelFlotanteArrastrable)
- [ ] Si el formulario que lo contiene tiene scroll largo (pestañas, secciones): el botón de guardar debe quedar siempre visible sin depender de hacer scroll hasta el final (ver PieFormularioFijo)
