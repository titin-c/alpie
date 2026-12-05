---
name: aria-patterns
description: Patrones ARIA validados para componentes interactivos. Referencia para accessibility-agent, usability-agent y dev-agent. Evita inferir roles y atributos en cada componente.
used-by: accessibility-agent [system], accessibility-agent [interface], usability-agent, dev-agent
---

## Regla fundamental

ARIA mal usado es peor que no usarlo.
Usar ARIA solo cuando el HTML semántico no es suficiente.
Siempre preferir el elemento HTML nativo antes que un div con roles.

**Orden de preferencia:**
1. Elemento HTML nativo (`<button>`, `<input>`, `<select>`)
2. HTML nativo + atributos ARIA adicionales
3. Elemento genérico (`<div>`) + roles ARIA completos

---

## LANDMARKS (estructura de página)

```html
<header role="banner">          <!-- Una sola vez por página -->
  <nav aria-label="Principal">  <!-- Distinguir con aria-label si hay varios nav -->
  </nav>
</header>

<main id="main-content">        <!-- Una sola vez. Target del skip link -->
</main>

<aside aria-label="Filtros">    <!-- Contenido complementario -->
</aside>

<footer role="contentinfo">     <!-- Una sola vez por página -->
</footer>
```

**Skip link obligatorio:**
```html
<a href="#main-content" class="skip-link">
  Saltar al contenido principal
</a>
```
```css
.skip-link {
  position: absolute;
  transform: translateY(-100%);
}
.skip-link:focus {
  transform: translateY(0);
}
```

---

## BOTONES Y ENLACES

### Cuándo usar button vs a

```
<button> → acción (submit, abrir modal, toggle, eliminar)
<a href> → navegación (cambio de URL, nueva página)
```

**Nunca:**
```html
<!-- ❌ -->
<div onClick={handleClick}>Enviar</div>
<a href="#" onClick={doSomething}>Eliminar</a>

<!-- ✅ -->
<button onClick={handleClick}>Enviar</button>
<button onClick={doSomething}>Eliminar</button>
```

### Botón con solo icono

```html
<!-- ❌ Sin label -->
<button><svg>...</svg></button>

<!-- ✅ Con aria-label -->
<button aria-label="Cerrar panel">
  <svg aria-hidden="true" focusable="false">...</svg>
</button>
```

### Botón con estado toggle

```html
<button
  aria-pressed="true"    <!-- true / false -->
  aria-label="Silenciar notificaciones"
>
  <svg aria-hidden="true">...</svg>
</button>
```

### Botón que expande/colapsa

```html
<button
  aria-expanded="false"
  aria-controls="menu-id"
>
  Opciones
</button>
<div id="menu-id" hidden>...</div>
```

---

## FORMULARIOS

### Input con label

```html
<!-- Siempre asociar label con input -->
<label for="email">
  Correo electrónico
  <span aria-hidden="true">*</span>  <!-- asterisco decorativo -->
</label>
<input
  type="email"
  id="email"
  name="email"
  required
  aria-required="true"
  aria-describedby="email-hint email-error"
/>
<span id="email-hint">Usaremos este email para enviarte confirmaciones.</span>
<span id="email-error" role="alert" aria-live="polite">
  <!-- Mensaje de error inyectado dinámicamente -->
</span>
```

### Input con error

```html
<input
  type="email"
  id="email"
  aria-invalid="true"
  aria-describedby="email-error"
/>
<span id="email-error" role="alert">
  El formato del email no es válido. Ejemplo: nombre@dominio.com
</span>
```

**Regla:** role="alert" anuncia el mensaje automáticamente cuando aparece en el DOM.

### Fieldset para grupos de inputs relacionados

```html
<fieldset>
  <legend>Método de pago</legend>
  
  <label>
    <input type="radio" name="payment" value="card"> Tarjeta
  </label>
  <label>
    <input type="radio" name="payment" value="paypal"> PayPal
  </label>
</fieldset>
```

---

## MODALES Y DIÁLOGOS

```html
<!-- Overlay -->
<div
  role="dialog"
  aria-modal="true"
  aria-labelledby="modal-title"
  aria-describedby="modal-description"  <!-- opcional, si tiene descripción -->
>
  <h2 id="modal-title">Confirmar eliminación</h2>
  <p id="modal-description">Esta acción no se puede deshacer.</p>
  
  <div><!-- Contenido --></div>
  
  <div>
    <button>Cancelar</button>
    <button>Eliminar</button>
  </div>
  
  <button aria-label="Cerrar">×</button>
</div>
```

**Focus management obligatorio:**
```ts
// Al abrir: mover foco al primer elemento focusable (o al título)
useEffect(() => {
  if (isOpen) {
    const firstFocusable = modalRef.current?.querySelector(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    firstFocusable?.focus();
  }
}, [isOpen]);

// Al cerrar: devolver foco al trigger
useEffect(() => {
  if (!isOpen && triggerRef.current) {
    triggerRef.current.focus();
  }
}, [isOpen]);
```

**Focus trap:**
```ts
const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key !== 'Tab') return;
  
  const focusableElements = modalRef.current?.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const first = focusableElements?.[0] as HTMLElement;
  const last = focusableElements?.[focusableElements.length - 1] as HTMLElement;
  
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
};
```

---

## MENÚS Y DROPDOWNS

### Menú de navegación

```html
<nav aria-label="Cuenta de usuario">
  <button
    aria-expanded="false"
    aria-haspopup="menu"
    aria-controls="user-menu"
    id="user-menu-trigger"
  >
    Mi cuenta
  </button>
  
  <ul
    id="user-menu"
    role="menu"
    aria-labelledby="user-menu-trigger"
  >
    <li role="none">
      <a role="menuitem" href="/perfil">Perfil</a>
    </li>
    <li role="none">
      <a role="menuitem" href="/ajustes">Ajustes</a>
    </li>
    <li role="none">
      <button role="menuitem" onClick={logout}>Cerrar sesión</button>
    </li>
  </ul>
</nav>
```

**Teclado para menús:**
| Tecla | Acción |
|---|---|
| Enter / Space | Abre el menú / activa el item |
| Escape | Cierra el menú, foco al trigger |
| ↓ Arrow | Siguiente item |
| ↑ Arrow | Item anterior |
| Home | Primer item |
| End | Último item |

---

## COMBOBOX / AUTOCOMPLETE

```html
<label for="search">Buscar ciudad</label>
<input
  type="text"
  id="search"
  role="combobox"
  aria-expanded="false"
  aria-autocomplete="list"
  aria-controls="search-listbox"
  aria-activedescendant=""  <!-- ID del item activo mientras se navega -->
  autocomplete="off"
/>

<ul id="search-listbox" role="listbox" aria-label="Sugerencias">
  <li role="option" id="option-1" aria-selected="false">Madrid</li>
  <li role="option" id="option-2" aria-selected="false">Barcelona</li>
</ul>
```

---

## TABS

```html
<div>
  <div role="tablist" aria-label="Secciones del producto">
    <button
      role="tab"
      id="tab-1"
      aria-selected="true"
      aria-controls="panel-1"
    >
      Descripción
    </button>
    <button
      role="tab"
      id="tab-2"
      aria-selected="false"
      aria-controls="panel-2"
      tabindex="-1"  <!-- Solo el tab activo tiene tabindex 0 -->
    >
      Reseñas
    </button>
  </div>

  <div
    role="tabpanel"
    id="panel-1"
    aria-labelledby="tab-1"
  >
    <!-- Contenido activo -->
  </div>
  
  <div
    role="tabpanel"
    id="panel-2"
    aria-labelledby="tab-2"
    hidden
  >
    <!-- Contenido inactivo -->
  </div>
</div>
```

**Teclado:**
| Tecla | Acción |
|---|---|
| Tab | Entra al tablist → pasa al panel activo |
| ← → Arrow | Navega entre tabs (y activa automáticamente) |
| Home / End | Primer / último tab |

---

## ACCORDION

```html
<div>
  <h3>
    <button
      aria-expanded="false"
      aria-controls="section-1-content"
      id="section-1-header"
    >
      ¿Cuánto tarda el envío?
    </button>
  </h3>
  <div
    id="section-1-content"
    role="region"
    aria-labelledby="section-1-header"
    hidden
  >
    El envío tarda entre 2 y 5 días laborables.
  </div>
</div>
```

---

## TABLAS

```html
<table aria-label="Listado de pedidos">  <!-- o aria-labelledby -->
  <caption>Pedidos de los últimos 30 días</caption>  <!-- alternativa a aria-label -->
  <thead>
    <tr>
      <th scope="col">Número</th>
      <th scope="col" aria-sort="ascending">
        <button>Fecha ↑</button>
      </th>
      <th scope="col">Estado</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>001</td>
      <td>12/05/2026</td>
      <td>
        <!-- Estado con texto, no solo color -->
        <span>
          <span aria-hidden="true">●</span>
          Enviado
        </span>
      </td>
    </tr>
  </tbody>
</table>
```

---

## LIVE REGIONS (anuncios dinámicos)

```html
<!-- Para mensajes de status (éxito, info) — polite espera al silencio -->
<div aria-live="polite" aria-atomic="true" class="sr-only">
  <!-- Inyectar aquí el mensaje cuando ocurra -->
</div>

<!-- Para errores críticos o alertas urgentes — assertive interrumpe -->
<div role="alert" aria-live="assertive" aria-atomic="true">
  <!-- Solo para mensajes críticos -->
</div>
```

**Reglas:**
- `aria-live="polite"`: confirmaciones, resultados de búsqueda, contadores
- `aria-live="assertive"` / `role="alert"`: errores críticos, tiempo agotado
- `aria-atomic="true"`: leer el contenido completo, no solo los cambios
- Nunca actualizar un live region cuando no es necesario (genera ruido)

---

## LOADING STATES

```html
<!-- Spinner con estado -->
<button aria-busy="true" disabled>
  <span aria-hidden="true" class="spinner"></span>
  <span>Guardando...</span>
</button>

<!-- Sección cargando -->
<section aria-busy="true" aria-label="Cargando resultados">
  <!-- Skeleton content -->
</section>

<!-- Indicador de progreso -->
<div
  role="progressbar"
  aria-valuenow="45"
  aria-valuemin="0"
  aria-valuemax="100"
  aria-label="Subiendo archivo: 45%"
>
  <div style="width: 45%"></div>
</div>
```

---

## IMÁGENES E ICONOS

```html
<!-- Imagen informativa -->
<img src="graph.png" alt="Gráfico de ventas: incremento del 23% en Q2 2026" />

<!-- Imagen decorativa -->
<img src="decoration.png" alt="" role="presentation" />

<!-- Icono con significado (standalone) -->
<svg aria-hidden="true" focusable="false">...</svg>
<span class="sr-only">Cerrar</span>

<!-- O bien: -->
<svg aria-label="Cerrar" role="img" focusable="false">
  <title>Cerrar</title>
  ...
</svg>

<!-- Icono decorativo (junto a texto) -->
<button>
  <svg aria-hidden="true" focusable="false">...</svg>
  Guardar
</button>
```

**Regla:** `focusable="false"` siempre en SVG dentro de elementos interactivos (bug IE/Edge).

---

## CLASE SR-ONLY (texto solo para lectores)

```css
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
```

Usar para: labels de iconos, contexto adicional para AT, skip links antes de focus.

---

## CHECKLIST DE REVISIÓN ARIA

Para cada componente interactivo verificar:

- [ ] ¿Usa el elemento HTML nativo cuando es posible?
- [ ] ¿Todos los elementos sin texto visible tienen aria-label?
- [ ] ¿Los formularios tienen labels asociados correctamente?
- [ ] ¿Los errores usan aria-invalid + aria-describedby?
- [ ] ¿Los modales tienen focus trap + gestión de foco?
- [ ] ¿Los botones de solo icono tienen aria-label?
- [ ] ¿Los iconos decorativos tienen aria-hidden="true"?
- [ ] ¿Los estados dinámicos usan aria-live o role="alert"?
- [ ] ¿Los botones toggle usan aria-pressed?
- [ ] ¿Los elementos expandibles usan aria-expanded + aria-controls?
