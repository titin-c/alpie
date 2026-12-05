---
name: wcag-aaa-reference
description: Referencia rápida de criterios WCAG 2.1 nivel AAA relevantes para producto digital
used-by: accessibility-agent, qa-agent
---

## Contraste

| Tipo de elemento | AA mínimo | AAA mínimo |
|-----------------|-----------|------------|
| Texto normal (<18px) | 4.5:1 | 7:1 |
| Texto grande (≥18px o ≥14px bold) | 3:1 | 4.5:1 |
| Componentes UI / estados | 3:1 | 3:1 |
| Foco visible | 3:1 | 3:1 |

## Teclado

- 2.1.1 — Toda funcionalidad accesible por teclado
- 2.1.3 — Sin excepción (AAA): absolutamente todo por teclado
- 2.4.7 — Foco visible en todo elemento interactivo
- 2.4.3 — Orden de foco lógico y predecible

## Contenido no textual

- 1.1.1 — Alt text en imágenes informativas
- Decorativas: alt="" o aria-hidden="true"
- Iconos con significado: aria-label obligatorio

## Formularios

- Cada input asociado a su label (for/id o aria-labelledby)
- Errores: identifican el campo + describen el problema + sugieren solución
- No depender solo del color para comunicar error
- Un checkbox/radio nunca debe heredar reglas de ancho pensadas para campos de texto (ver component-library-base.md) — comprobarlo siempre que los estilos de formulario se apliquen por contenedor en vez de por tipo de control.

## Responsive / Reflow

- 1.4.10 — Reflow (AA): el contenido debe presentarse sin scroll horizontal en un viewport de 320px de ancho (a 100% de zoom), salvo contenido que por naturaleza requiere desplazamiento en 2D (tablas de datos anchas, mapas, etc.).
- Probarlo a un ancho real de 320-400px, no solo redimensionando un poco la ventana de escritorio — es donde aparecen los fallos que un vistazo rápido no detecta.
- Causa técnica más común: un contenedor `display:flex`/`grid` sin `flex-wrap` y sin `min-width:0` en sus hijos — por defecto un flex item no se encoge por debajo del ancho intrínseco de su contenido, así que el contenedor entero fuerza el ancho de la página en vez de apilarse o encogerse.
