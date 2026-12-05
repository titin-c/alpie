---
name: heuristics-nielsen
description: Las 10 heurísticas de Nielsen como checklist operativo para usability-agent y qa-agent
used-by: usability-agent, qa-agent
---

| # | Heurística | Señales de fallo |
|---|-----------|-----------------|
| 1 | Visibilidad del estado | Sin feedback tras acción, sin loaders, sin confirmación |
| 2 | Correspondencia mundo real | Jerga técnica, iconos no reconocibles, orden anti-intuitivo |
| 3 | Control y libertad | Sin botón atrás, sin deshacer, sin cancelar proceso |
| 4 | Consistencia y estándares | Mismo patrón, comportamiento diferente en distintas pantallas |
| 5 | Prevención de errores | Sin validación inline, sin confirmación en destructivas |
| 6 | Reconocimiento vs memoria | Info necesaria no visible en pantalla actual |
| 7 | Flexibilidad y eficiencia | Sin atajos, sin accesos directos para usuarios expertos |
| 8 | Diseño minimalista | Información irrelevante compite con lo importante |
| 9 | Recuperación de errores | Mensajes de error sin causa ni solución |
| 10 | Ayuda y documentación | Sin tooltips, sin onboarding, sin ayuda contextual |

## Cómo usar este archivo

Para cada pantalla evaluada, marcar cada heurística como:
- ✅ Cumple
- ⚠️ Cumple parcialmente (documentar)
- ❌ Falla (clasificar severidad y documentar corrección)
