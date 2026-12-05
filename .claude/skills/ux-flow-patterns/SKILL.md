---
name: ux-flow-patterns
description: Patrones de flujo UX estándar por tipo de feature. Referencia para research-agent y ux-agent. Evita razonar flujos comunes desde cero.
used-by: research-agent, ux-agent
---

## Cómo usar este archivo

Identificar el tipo de feature y usar el patrón como **base**, no como plantilla rígida.
Adaptar siempre al contexto del producto y las personas definidas.
Marcar cualquier desviación del estándar con justificación explícita.

---

## PATRONES POR TIPO DE FEATURE

---

### AUTH — Registro / Login

**Flujo estándar esperado (must-have):**
```
Landing/trigger → Formulario → Validación inline → Submit → Feedback → Destino
```

**Pantallas mínimas:**
- Login (email + password, o social auth)
- Registro (nombre + email + password)
- Recuperación de contraseña (email → confirmación → nueva pass)
- Verificación de email (si aplica)

**Estados obligatorios por pantalla:**
- Campo vacío / con valor / con error / validado
- Submit: idle / loading / error / success
- Sesión expirada → redirect a login con mensaje

**Flujos alternativos críticos:**
- Usuario ya registrado intenta registrarse → mostrar "ya tienes cuenta" + login
- Contraseña incorrecta → mensaje sin revelar qué campo falla (seguridad)
- Social auth falla → fallback a formulario
- Email no verificado → reenvío de verificación

**Convenciones de mercado (no romper):**
- "Olvidé mi contraseña" siempre visible en pantalla de login
- Mostrar/ocultar contraseña (toggle)
- Validación de email en tiempo real, password solo al salir del campo
- Redirect al destino original tras login exitoso

**Oportunidades de diferenciación:**
- Magic link / passwordless
- Passkeys
- Onboarding progresivo tras registro

---

### ONBOARDING — Primera experiencia

**Flujo estándar esperado:**
```
Welcome → Personalización (2-3 pasos) → Setup mínimo → Estado vacío guiado → Primera acción
```

**Pantallas mínimas:**
- Welcome (propuesta de valor en una línea)
- 1-3 pasos de configuración (máximo)
- Estado vacío con CTA claro

**Reglas de oro del onboarding:**
- Máximo 3 pasos obligatorios
- Progreso siempre visible (step 1 de 3)
- Skip siempre disponible (excepto si el paso es crítico para funcionar)
- Primera acción de valor en menos de 60 segundos desde registro

**Estados obligatorios:**
- Step activo / completado / bloqueado
- Progreso parcial guardado (si el usuario abandona)
- Completion: celebración mínima + siguiente acción clara

**Flujos alternativos:**
- Usuario salta el onboarding → estado vacío con guía persistente
- Usuario vuelve al onboarding → marcar lo ya completado
- Error en configuración → no bloquear, guardar lo que hay

---

### CRUD — Gestión de entidades (listas + detalle)

**Flujo estándar esperado:**
```
Lista → [Crear / Ver detalle / Editar / Eliminar]
```

**Pantallas mínimas:**
- Lista con búsqueda y/o filtros
- Formulario de creación/edición (mismo componente si es posible)
- Vista de detalle (si la entidad lo requiere)
- Confirmación de eliminación (destructiva → siempre confirmar)

**Estados obligatorios en lista:**
- Loading (skeleton, no spinner global)
- Vacío (primera vez vs sin resultados de búsqueda → mensajes distintos)
- Error de carga + retry
- Lista con items
- Lista con paginación o infinite scroll

**Estados obligatorios en formulario:**
- Vacío / con valores / con errores
- Submit: idle / loading / error / success
- Cambios sin guardar → advertencia al salir

**Convenciones de mercado:**
- Confirmación explícita en acciones destructivas (modal o inline con texto "Eliminar" que el usuario escribe)
- Deshacer disponible durante 5-10s tras eliminar (preferible a modal de confirmación)
- Edición inline para campos simples, formulario completo para entidades complejas
- Feedback inmediato en acciones (optimistic UI cuando sea posible)

**Flujos alternativos:**
- Crear entidad desde contexto relacionado (ej: crear tarea desde proyecto)
- Edición concurrente → advertencia de conflicto
- Eliminación en cascada → informar qué se perderá

---

### SEARCH — Búsqueda y filtrado

**Flujo estándar esperado:**
```
Input → [resultados en tiempo real / submit] → Lista resultados → Selección
```

**Patrones estándar:**
- Búsqueda en tiempo real: debounce 300ms, mínimo 2 caracteres
- Búsqueda con submit: Enter o botón explícito
- Filtros: chips / sidebar / dropdown según complejidad
- Ordenación: dropdown o headers de columna clicables

**Estados obligatorios:**
- Sin búsqueda → estado por defecto (recientes, sugeridos, o lista completa)
- Buscando → loading state (sin bloquear el input)
- Sin resultados → mensaje + sugerencia de acción
- Con resultados → destacar término buscado en resultados
- Filtros activos → indicador visual claro + opción de limpiar

**Convenciones de mercado:**
- Limpiar búsqueda con × dentro del campo
- Filtros aplicados siempre visibles (chips o badge en botón)
- Número de resultados visible
- Historial de búsqueda reciente (si aplica)

---

### CHECKOUT / FORMULARIO MULTIPASO

**Flujo estándar esperado:**
```
Resumen → Datos personales → Pago → Confirmación
```

**Reglas críticas:**
- Progreso siempre visible (stepper)
- Volver atrás sin perder datos ya introducidos
- Validación al salir del campo, no al submit
- Resumen persistente visible en cada paso (sidebar o top bar)
- Paso de pago: indicadores de seguridad visibles

**Estados obligatorios:**
- Cada step: idle / en progreso / completado / con error
- Submit: loading con texto "Procesando..." (no doble submit)
- Error de pago: específico y accionable
- Success: confirmación clara + número de referencia + siguiente acción

**Flujos alternativos:**
- Sesión expira durante el flujo → guardar estado, pedir re-autenticación
- Error de red → retry automático + mensaje al usuario
- Código de descuento inválido → mensaje inline, no bloquear flujo

---

### DASHBOARD — Vista de resumen y métricas

**Estructura estándar esperada:**
```
Header (período / filtros globales) → Métricas clave (KPIs) → Gráficos → Tablas/listas
```

**Convenciones de mercado:**
- KPIs en la parte superior, siempre visibles
- Período seleccionable (hoy / semana / mes / personalizado)
- Comparativa con período anterior (delta % con color)
- Drill-down disponible en métricas y gráficos

**Estados obligatorios:**
- Loading: skeleton por sección, no loader global
- Sin datos (nuevo usuario / sin actividad): empty state guiado
- Error por sección: no colapsar todo el dashboard
- Datos desactualizados: indicar última actualización

**Flujos alternativos:**
- Sin permisos para una sección → mostrar placeholder con upgrade/request
- Datos parciales → mostrar lo disponible, indicar qué falta

---

## ANTIPATRONES COMUNES (evitar siempre)

| Antipatrón | Problema | Alternativa |
|---|---|---|
| Modal para confirmar acciones no destructivas | Fricción innecesaria | Toast con undo |
| Formulario de registro de más de 5 campos | Abandono | Registro mínimo + completar perfil después |
| Redirección tras error de login a página de error | Pérdida de contexto | Error inline en el formulario |
| Loading global que bloquea toda la UI | UX pobre | Skeleton por sección |
| "Algo salió mal" como mensaje de error | No accionable | Descripción + acción concreta |
| Validación solo al submit | Frustración | Validación inline al salir del campo |
| Paginación con "página 1 de 847" sin jump | Inutilizable | Infinite scroll o paginación con jump |
| Eliminar sin confirmación | Irreversible | Modal de confirmación o undo |

---

## REFERENCIA DE COMPLEJIDAD

| Tipo de feature | Pantallas mínimas | Estados mínimos | Flujos alternativos mínimos |
|---|---|---|---|
| Auth | 3 | 12 | 4 |
| Onboarding | 3-5 | 8 | 3 |
| CRUD simple | 2 | 15 | 4 |
| Search | 1-2 | 6 | 3 |
| Checkout | 4 | 18 | 4 |
| Dashboard | 1 | 8 | 2 |
