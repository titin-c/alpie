---
name: contrast-ratios
description: Referencia de cálculo de contraste WCAG y combinaciones comunes pre-evaluadas. Evita recalcular ratios en design-system-agent y accessibility-agent. Incluye fórmula, tabla de valores y correcciones rápidas.
used-by: design-system-agent, accessibility-agent [system], accessibility-agent [interface]
---

## Umbrales WCAG 2.1

| Tipo de elemento | Nivel AA | Nivel AAA |
|---|---|---|
| Texto normal (< 18px regular, < 14px bold) | 4.5:1 | **7:1** |
| Texto grande (≥ 18px regular o ≥ 14px bold) | 3:1 | **4.5:1** |
| Componentes UI (bordes, iconos, controles) | **3:1** | 3:1 |
| Estado de foco (outline/ring) | **3:1** | 3:1 |
| Placeholder en inputs | 4.5:1 | 7:1 |
| Texto deshabilitado | exento | exento |

**Regla para este pipeline:** El target es **AAA**. Usar la columna derecha.

---

## Fórmula de contraste

```
Ratio = (L1 + 0.05) / (L2 + 0.05)

Donde:
  L1 = luminancia relativa del color más claro
  L2 = luminancia relativa del color más oscuro

Luminancia relativa de un canal (R, G, B en 0-1):
  Si canal ≤ 0.04045 → canal / 12.92
  Si canal > 0.04045 → ((canal + 0.055) / 1.055) ^ 2.4

L = 0.2126 * R + 0.7152 * G + 0.0722 * B
```

**Herramientas recomendadas para cálculo en tiempo real:**
- https://webaim.org/resources/contrastchecker/
- https://www.siegemedia.com/contrast-ratio
- Figma plugin: Contrast

---

## Luminancias relativas de colores base

Referencia rápida para cálculo sin herramienta:

| Color | Hex | Luminancia (L) |
|---|---|---|
| Blanco puro | #FFFFFF | 1.000 |
| Negro puro | #000000 | 0.000 |
| Gris muy claro | #F5F5F5 | 0.913 |
| Gris claro | #E0E0E0 | 0.749 |
| Gris medio claro | #9E9E9E | 0.352 |
| Gris medio | #757575 | 0.179 |
| Gris oscuro | #424242 | 0.052 |
| Gris muy oscuro | #212121 | 0.016 |
| Azul estándar | #1976D2 | 0.155 |
| Verde estándar | #388E3C | 0.105 |
| Rojo estándar | #D32F2F | 0.069 |
| Amarillo estándar | #F9A825 | 0.364 |

---

## Combinaciones comunes y sus ratios

### Texto sobre blancos / grises claros

| Texto | Fondo | Ratio | AA texto normal | AAA texto normal |
|---|---|---|---|---|
| #000000 | #FFFFFF | **21:1** | ✅ | ✅ |
| #212121 | #FFFFFF | **16.1:1** | ✅ | ✅ |
| #424242 | #FFFFFF | **9.73:1** | ✅ | ✅ |
| #757575 | #FFFFFF | **4.48:1** | ✅ | ❌ (necesita 7:1) |
| #9E9E9E | #FFFFFF | **2.85:1** | ❌ | ❌ |
| #212121 | #F5F5F5 | **14.7:1** | ✅ | ✅ |
| #424242 | #F5F5F5 | **8.59:1** | ✅ | ✅ |
| #757575 | #F5F5F5 | **3.95:1** | ❌ | ❌ |

### Texto blanco sobre colores de marca

| Texto | Fondo | Ratio | AA | AAA |
|---|---|---|---|---|
| #FFFFFF | #1976D2 (azul) | **4.56:1** | ✅ | ❌ (texto normal) |
| #FFFFFF | #1565C0 (azul oscuro) | **5.9:1** | ✅ | ❌ |
| #FFFFFF | #0D47A1 (azul muy oscuro) | **8.59:1** | ✅ | ✅ |
| #FFFFFF | #388E3C (verde) | **4.54:1** | ✅ | ❌ |
| #FFFFFF | #2E7D32 (verde oscuro) | **6.13:1** | ✅ | ❌ |
| #FFFFFF | #1B5E20 (verde muy oscuro) | **9.5:1** | ✅ | ✅ |
| #FFFFFF | #D32F2F (rojo) | **4.53:1** | ✅ | ❌ |
| #FFFFFF | #B71C1C (rojo oscuro) | **6.5:1** | ✅ | ❌ |

### Colores de estado sobre blanco (textos de feedback)

| Texto | Fondo | Ratio | AA | AAA | Uso |
|---|---|---|---|---|---|
| #1B5E20 | #FFFFFF | **9.5:1** | ✅ | ✅ | Texto éxito |
| #B71C1C | #FFFFFF | **6.5:1** | ✅ | ❌ | Texto error |
| #E65100 | #FFFFFF | **5.0:1** | ✅ | ❌ | Texto warning |
| #0D47A1 | #FFFFFF | **8.59:1** | ✅ | ✅ | Texto info |

---

## Correcciones rápidas para AAA

Cuando un color falla el ratio de 7:1 sobre blanco, usar estas versiones más oscuras:

| Color que falla | Corrección para 7:1 sobre #FFF | Ratio resultante |
|---|---|---|
| #1976D2 (azul primario) | #0D47A1 | 8.59:1 ✅ |
| #388E3C (verde) | #1B5E20 | 9.5:1 ✅ |
| #D32F2F (rojo) | #7F0000 | 9.2:1 ✅ |
| #F57C00 (naranja) | #E65100 | 5.0:1 ⚠️ (solo AA) |
| #FBC02D (amarillo) | No viable sobre blanco | usar texto oscuro |
| #757575 (gris) | #595959 | 7.0:1 ✅ |

**Nota sobre amarillos y naranjas claros:** No pueden alcanzar 7:1 sobre blanco.
Solución: usar texto oscuro (#212121) sobre fondo amarillo/naranja claro.

---

## Validación de estados de formulario

Para que los estados no dependan solo del color:

| Estado | Color borde | Ícono | Texto | Accesible sin color |
|---|---|---|---|---|
| Error | #B71C1C (rojo) | ❌ icono error | Mensaje de error visible | ✅ |
| Success | #2E7D32 (verde) | ✅ icono check | Mensaje opcional | ✅ |
| Warning | #E65100 (naranja) | ⚠️ icono warning | Texto explicativo | ✅ |
| Focus | outline primary | — | — | ✅ |

---

## Contraste de componentes UI (3:1 mínimo)

Para bordes de inputs, iconos interactivos y estados de foco:

| Elemento | Color | Fondo | Ratio | Cumple 3:1 |
|---|---|---|---|---|
| Borde input default | #9E9E9E | #FFFFFF | 2.85:1 | ❌ |
| Borde input default | #757575 | #FFFFFF | 4.48:1 | ✅ |
| Ícono deshabilitado | #BDBDBD | #FFFFFF | 1.6:1 | ❌ (exento si deshabilitado) |
| Focus ring 3px | #1976D2 | #FFFFFF | 3.1:1 | ✅ |
| Focus ring 3px | #0D47A1 | #FFFFFF | 8.59:1 | ✅✅ |
| Checkbox borde | #757575 | #FFFFFF | 4.48:1 | ✅ |

---

## Modo oscuro — principios de inversión

En modo oscuro los ratios se invierten. Los colores de texto/fondo deben re-evaluarse:

| Equivalencia | Claro | Oscuro |
|---|---|---|
| Fondo base | #FFFFFF | #121212 |
| Texto primario | #212121 (L=0.016) | #EFEFEF (L=0.872) |
| Texto secundario | #595959 (L=0.09) | #BDBDBD (L=0.578) |
| Color primario | #0D47A1 | #90CAF9 (más claro para fondo oscuro) |

**Regla:** En modo oscuro, los colores de marca deben ser más claros (tints, no shades).
Los tints de 300-400 suelen funcionar donde los 700-800 funcionaban en modo claro.

---

## Procedimiento de validación (para accessibility-agent)

### MODO [system] — sobre tokens del design-system-agent

1. Para cada token de color de texto: calcular ratio sobre todos los fondos posibles donde se use.
2. Para cada componente: verificar ratio de bordes y elementos UI (mínimo 3:1).
3. Para estados de foco: verificar que el outline/ring cumple 3:1 sobre el fondo donde aparece.
4. Documentar cada par fallido con valor actual, valor requerido y corrección concreta.

### MODO [interface] — sobre código del dev-agent

1. Verificar que los tokens del design system están aplicados (no valores hardcodeados).
2. Si hay valores hardcodeados → calcular su ratio y reportar como issue.
3. Verificar estados hover/focus/active en todos los elementos interactivos.
4. Verificar que los estados de error/success/warning no dependen solo del color.
