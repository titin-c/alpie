---
name: design-system-monochrome-accent
description: "Sistema de diseño monocromo (blanco/negro/gris) tipo Zara con acento de color reservado exclusivamente para estados de atención — reutilizable como base para design-system-agent en nuevos proyectos."
---

## Cuándo usar este skill

Cuando el usuario pida una dirección visual minimalista, monocroma, "tipo Zara", o pida reutilizar el design system de un proyecto anterior basado en este criterio. No es la única dirección visual válida — se aplica solo si el usuario la pide o aprueba explícitamente.

## Principios

- Paleta estrictamente acromática para toda la UI estructural (fondos, texto, bordes, botones). El negro/blanco ES el color de acción — no hay un color de marca separado para botones primarios.
- El acento de color se reserva EXCLUSIVAMENTE para estados que requieren atención (error, aviso, informativo) — nunca decorativo, nunca para "celebrar" (no hay verde de éxito; el éxito se comunica en negro/blanco + icono).
- `border-radius: 0` en todo el sistema, sin excepciones salvo justificación explícita caso por caso.
- Sin sombras — toda separación visual se resuelve con borde de 1px.
- Foco: anillo de doble capa blanco+negro (no un color de marca) — `box-shadow: 0 0 0 2px white, 0 0 0 4px black` en claro; invertido en oscuro.
- Tipografía: Inter, peso regular (400) dominante; medium (500) para labels/énfasis puntual; bold (700) reservado a títulos.
- Modo oscuro: fondo `#121212`, texto `#efefef`, acción primaria invertida a blanco; los tonos de acento se aclaran (tints, nunca el mismo tono saturado) — verificar ratio exacto con accessibility-agent, no asumir.

## Tokens base (claro)

```
color-white:        #ffffff
color-neutral-50:    #fafafa
color-neutral-200:   #e0e0e0
color-neutral-500:   #757575
color-neutral-700:   #595959
color-neutral-900:   #212121
color-black:         #000000

color-error:      #b71c1c (borde/icono) / #7a0000 (texto)
color-warning:    #e65100
color-inherited:  #8d6e00   (estado "heredado", no es error ni aviso)
color-info:       #0d47a1

spacing-1..16:  escala base 4px (4/8/12/16/24/32/48/64)
border-width:   1px
border-radius:  0px (sin excepciones no justificadas)
shadow:         ninguna
```

## Tokens base (oscuro)

```
background:        #121212
superficie sutil:  #1e1e1e
borde:             #333333
texto secundario:  #bdbdbd
texto primario:    #efefef
acción primaria:   #ffffff (texto negro encima)
foco:              negro 2px + blanco 4px (orden invertido respecto al claro)
acento:            mismos tonos que en claro pero aclarados (tint) — cerrar ratio exacto con accessibility-agent
```

## Cómo adaptar los 4 tonos de acento a un proyecto nuevo

Estos 4 tonos (rojo/naranja/oliva/azul) nacieron como escala de severidad en un proyecto de auditoría SEO, y se reutilizaron con éxito como estados genéricos en un CMS de landings. Al reutilizar en un proyecto nuevo, no copiar el significado literal — remapear a los 3-4 estados reales que ese proyecto necesite (ej: error bloqueante / aviso no bloqueante / informativo neutro / y un cuarto si hace falta, como "heredado" o "pendiente"). No crear un token de color sin un uso real y nombrado en el flujo del proyecto — si un proyecto solo necesita 2 estados, usar solo 2 de los 4 tonos, no forzar los otros dos.

## Componentes que ya se han derivado de esta base

- Button, Input, Textarea, Select, Checkbox (component-library-base, adaptados a radio 0 y sin sombra)
- Drawer lateral (edición de contenido) — modal reservado para confirmaciones destructivas o contenido sin ruta propia
- Toast en negro sólido (no verde) para confirmaciones

## Verificación obligatoria

Todo par de color de este skill debe volver a verificarse con `contrast-ratios.md` en el proyecto concreto — los valores aquí son el punto de partida, no una garantía de AAA en cualquier combinación nueva que se invente sobre ellos.