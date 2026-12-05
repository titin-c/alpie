---
name: web-performance-reference
description: Referencia de umbrales de Core Web Vitals, checklist de eficiencia de código/servidor y checklist de rendimiento de carga (imágenes, fuentes, CSS/JS, caché). Evita recalcular criterios en wpo-agent. Incluye herramientas de análisis más allá de Lighthouse.
used-by: wpo-agent [architecture], wpo-agent [audit], architecture-agent, dev-agent
---

## Core Web Vitals — umbrales oficiales (Google)

| Métrica | Qué mide | Bueno | Necesita mejora | Pobre |
|---|---|---|---|---|
| LCP (Largest Contentful Paint) | tiempo hasta que se pinta el elemento más grande del viewport inicial | **< 2.5s** | 2.5s – 4s | > 4s |
| INP (Interaction to Next Paint) | latencia entre una interacción y el siguiente frame pintado | **< 200ms** | 200ms – 500ms | > 500ms |
| CLS (Cumulative Layout Shift) | cuánto "salta" el layout mientras carga | **< 0.1** | 0.1 – 0.25 | > 0.25 |
| TTFB (Time to First Byte) | tiempo hasta el primer byte de respuesta del servidor | **< 0.8s** | 0.8s – 1.8s | > 1.8s |

**Regla para este pipeline:** el objetivo siempre es la columna "Bueno" en las cuatro métricas, en pública y en admin. INP sustituyó a FID como métrica oficial de Core Web Vitals desde marzo de 2024 — no medir FID en proyectos nuevos.

---

## Checklist de eficiencia de código y servidor

### Base de datos
- [ ] Ninguna consulta dentro de un bucle que podría ser una sola consulta con `JOIN`/`WHERE IN`/eager loading (patrón N+1)
- [ ] Índices en toda columna usada en `WHERE`, `ORDER BY`, `JOIN` de una tabla con volumen real de filas
- [ ] `SELECT` solo de las columnas que se van a usar, nunca `SELECT *` por comodidad
- [ ] Todo listado que pueda crecer sin límite tiene paginación (o scroll infinito con límite de página), nunca "cargar todo"
- [ ] `EXPLAIN` (o equivalente del motor usado) revisado en cualquier consulta sospechosa de lentitud, no optimizada "a ojo"

### Bucles y algoritmos
- [ ] Sin recorridos anidados (O(n²) o peor) donde una estructura de datos intermedia (mapa/set) evitaría el segundo recorrido
- [ ] Nada que se recalcule dentro de un bucle pudiendo calcularse una sola vez fuera de él
- [ ] Nada que se recalcule en cada request pudiendo cachearse (resultado que cambia poco, cálculo costoso y repetido)

### Servidor y red
- [ ] Llamadas a servicios externos o a la propia base de datos agrupadas/paralelizadas cuando es posible, no en serie sin motivo
- [ ] Caché de aplicación o de cabeceras HTTP en datos que cambian poco
- [ ] Ninguna respuesta de API significativamente más grande de lo que la pantalla que la consume necesita (over-fetching)

### Assets y build
- [ ] Ninguna dependencia pesada importada por completo cuando solo se usa una función suya (tree-shaking funcionando de verdad, no solo asumido)
- [ ] Sin librerías duplicadas (dos versiones de la misma dependencia en el bundle)
- [ ] Sin código muerto detectable en el bundle final

---

## Checklist de rendimiento de carga (frontend)

### Imágenes
- [ ] Formato moderno (WebP/AVIF) con fallback si el soporte de navegador lo requiere
- [ ] Dimensiones servidas acordes al contenedor real de destino (`srcset`/`sizes` si el mismo asset se muestra a distintos tamaños)
- [ ] `loading="lazy"` en toda imagen fuera del viewport inicial; la del LCP nunca lleva `lazy` (retrasaría justo la que más importa)
- [ ] `width`/`height` explícitos o `aspect-ratio` reservado — evita layout shift al cargar

### Fuentes
- [ ] `font-display: swap` u `optional`, nunca el bloqueante por defecto
- [ ] Subconjunto de caracteres si el proyecto solo usa un alfabeto/idioma concreto
- [ ] `preload` solo de la fuente realmente crítica para el primer render de texto visible

### CSS / JS
- [ ] CSS crítico del above-the-fold inline o precargado, el resto no bloquea el render
- [ ] JS no crítico con `defer`/`async`
- [ ] Sin CSS/JS cargado que la página en cuestión no use
- [ ] Minificación y compresión (gzip/brotli) activas en producción

### Resource hints
- [ ] `preconnect`/`dns-prefetch` solo a orígenes externos realmente usados (CDN, fuentes) — cada uno de sobra tiene coste, no es gratis "por si acaso"
- [ ] `preload` solo del recurso crítico para el LCP — sobre-precargar compite con lo que sí importa

### Caché HTTP
- [ ] Assets estáticos versionados por hash de contenido, con caché "para siempre" (`immutable`)
- [ ] Nunca cachear por error contenido que cambia por usuario/sesión

### Panel de administración
- [ ] Se aplica el mismo checklist de este bloque que a la parte pública — un panel lento cuesta tiempo real acumulado a quien lo usa cada día, aunque no tenga tráfico anónimo ni relevancia SEO

---

## Herramientas de análisis

No limitarse a Lighthouse — es una auditoría de laboratorio, en un único dispositivo/red simulada, y no todos los problemas se ven igual con esa sola herramienta.

| Herramienta | Para qué sirve | Cuándo usarla |
|---|---|---|
| **Lighthouse / PageSpeed Insights** | Auditoría de laboratorio + (si hay tráfico indexado real) datos de campo CrUX | Primera pasada, visión general de una página completa |
| — Modo **Navigation** | Mide la carga completa de una página desde cero | Auditoría estándar de una URL |
| — Modo **Timespan** | Mide una interacción o secuencia de acciones a lo largo del tiempo | Depurar algo que pasa DESPUÉS de la carga inicial (ej. abrir un modal, cambiar de pestaña) |
| — Modo **Snapshot** | Mide el estado puntual de la página en un momento dado | Auditar un estado concreto ya alcanzado (ej. un modal ya abierto) |
| **WebPageTest** | Waterfall detallado de peticiones, simula conexiones/dispositivos reales | Cuando Lighthouse no explica bien POR QUÉ algo tarda |
| **Chrome DevTools — Performance** | Perfilado real de una interacción concreta (qué tarea de JS bloquea el hilo principal) | Depurar un problema de INP concreto, no la carga inicial |
| **Chrome DevTools — Network** | Qué se descarga, en qué orden, con qué tamaño y qué tiempo | Ver si algo bloquea el render por orden de carga, no solo por peso |
| **Profiler de backend** (Xdebug/Blackfire en PHP, equivalente en otros stacks) | Dónde se gasta el tiempo de servidor de verdad | Cuando TTFB es alto y no está claro si es la app, la BD o la red |
| **`EXPLAIN` de la base de datos** | Si una consulta usa índices o hace un escaneo completo de tabla | Antes de "optimizar a ciegas" cualquier consulta sospechosa |
| **Bundle analyzer** (del bundler usado) | Qué pesa cada dependencia dentro del JS final | Cuando el bundle es más grande de lo esperado y no está claro por qué |

**Regla:** medir antes de optimizar. Un cambio de rendimiento sin medición previa puede mejorar la métrica equivocada mientras la que realmente importaba sigue igual.
