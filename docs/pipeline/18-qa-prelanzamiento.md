# Paso 18 — Revisión de prelanzamiento (qa-agent, modo [implementation])

Fecha: 18/19-12-2026. Pedido del usuario: "necesito que esté ya todo acabado para subirlo. revisa todo
que esté funcionando". Revisión de solo lectura: no se ha cambiado código ni otros documentos.

Commit revisado: `ea3aa2d` (main), en una copia propia (`git worktree`), sin tocar la carpeta del otro
agente. Mientras tanto entraron en main `de90738`, `1b2ca0a` y `35f0772` (editor de páginas del panel y
`api/revalidate`, del dev-agent): **no están revisados aquí**.

---

## 1. Estado general

**Rechazado para publicar hoy** (el código, en sí, está sano).

Motivo: lo programado funciona y todas las pruebas pasan, pero la web de producción **no puede
compilarse ni tendría contenido**: faltan las cuentas y variables, los datos y textos legales, y, sobre
todo, **todo el contenido de la base de datos real** (portada, menú, guías, categorías, tipos de
producto…), que hoy no hay forma práctica de crear (el editor de páginas se está programando ahora y no
existe una carga de la estructura inicial). Además, por cómo funciona hoy el alta en Amazon, la web
arrancaría **sin ningún producto visible** (pregunta 1).

---

## 2. Cómo se ha comprobado

| Prueba | Resultado |
| --- | --- |
| `pnpm typecheck` | OK (salida 0) |
| `pnpm lint` (+ `check-tokens`), `format:check`, `check:brand`, `pnpm audit --prod` | OK; 0 vulnerabilidades |
| `pnpm test` (Vitest) | 560 pruebas en 86 archivos, todas en verde |
| `db:check` completo (con PostgREST) | 16 migraciones, seed, 14 tests SQL, aviso de Amazon, carga por hoja, fuente de la web y del panel: OK |
| `pnpm build` (web y panel) | OK; `check-legal` avisa (fuera de producción no bloquea) |
| `check:static`, `check:amazon`, presupuestos (`check-budgets`) | OK; regalos 174,7 de 175 KB (margen 0,3 KB) |
| e2e de la web (`CI=1`, puertos 3500/3501) | 335 pasan, 9 se saltan, 0 fallan |
| e2e del panel (puertos 3520/3521) | 44 pasan, 0 fallan |
| Rastreo propio (puerto 3510) desde portada, sitemap y robots | 123 páginas HTML + 6 de herramientas; todas 200; 0 enlaces internos rotos; la 404 da 404 |
| Navegador a 390 px y 1280 px en las 129 páginas | 0 errores de consola, 0 imágenes rotas, 0 desbordamiento horizontal, todas las imágenes con `alt` |
| SEO en las 123 páginas | 1 H1 cada una, canonical, `og:image`, description ≤ 155, JSON-LD válido en todas (Organization/WebSite, CollectionPage, Product, Article, FAQPage, BreadcrumbList); 23 titles > 60 (aceptado por el usuario el 14-12) |
| Analítica: 0 elementos `a`/`button` sin `data-track-id` | OK |
| GA4 con un ID de prueba (compilación aparte, puerto 3550) | Sin petición a Google antes de elegir ni al rechazar; al aceptar carga `gtag.js`; cookie `consent` de 180 días |
| Compartir (ficha, listado, regalos, resultado del asistente; móvil y escritorio) | Abre el panel y "Copiar enlace" copia la URL canónica |
| Guardar | Marca el corazón y lo guarda en el dispositivo (ver A2) |
| Megamenú (escritorio) y menú por niveles (móvil) | OK (capturas) |
| Textos públicos: menores ("pídele", "tus padres", "que te lo compren"…), equipo (nombres, tamaño, "agente", "usuario", fechas internas), relleno ("Lorem", `undefined`, `{variable}`) | 0 apariciones. Solo quedan las etiquetas "Ejemplo" y "Relleno", que son a propósito |
| Panel en `next dev` con datos de ejemplo (puerto 3522) | Hoy, Revisar, Páginas, Productos, Subir hoja, Registro y Ajustes: 200, sin errores de consola |
| Panel contra una base local (migraciones + seed) | Entrada, todas las pantallas; Subir hoja con la plantilla y con una hoja con errores; carga de la fila buena y su línea en el Registro |
| `VERCEL_ENV=production` (cada bloqueo por separado) y compilación contra una base real **vacía** (PostgREST local) | Ver sección 4 |

**No comprobado** (para no suponer): entrada real con Supabase Auth y TOTP, Vercel (cabeceras reales,
cortafuegos, caché), imágenes reales de Amazon, lectores de pantalla, Safari y Firefox, y los commits
del editor de páginas que entraron durante la revisión.

---

## 3. Problemas detectados (a: fallos de código)

### Bloqueantes

Ninguno en el código. Lo que bloquea es contenido, cuentas y dos funciones sin programar (secciones
4 y 5).

### Altos

**A1. La compilación de producción puede reutilizar datos de otra fuente guardados en la caché.**
- Origen: dev-agent (fuente Supabase de la web, ronda 11A; `unstable_cache` con `DATA_CACHE_VERSION`).
- Cómo reproducirlo: 1) `pnpm build` sin variables (datos de ejemplo). 2) En la misma carpeta,
  `VERCEL_ENV=production NEXT_PUBLIC_SITE_URL=… NEXT_PUBLIC_SUPABASE_URL=<base vacía> … next build` →
  **compila** y sirve portada, menú y guías **de ejemplo** con la base vacía. 3) Borrando
  `apps/web/.next/cache/fetch-cache` y repitiendo → falla como debe ("Falta la portada publicada").
- Impacto: la clave de la caché no distingue de qué fuente salen los datos. En Vercel la caché de
  compilación se reutiliza entre despliegues: una vista previa sin base puede "colarse" en producción, o
  una producción puede enseñar datos viejos. Hoy lo frena `check-legal` (los datos de ejemplo llevan
  "Ejemplo"), pero solo por casualidad.
- Solución requerida: incluir la fuente (ejemplo / dirección de Supabase) en la clave de la caché o en
  `DATA_CACHE_VERSION`, con una prueba.

**A2. "Guardar en mi lista" guarda, pero no hay dónde ver la lista.**
- Origen: dev-agent (aprobado en 02-ux "fase 1: local" y en ARCHITECTURE §5.3 `/mi-lista/`; sin programar).
- Cómo reproducirlo: en una ficha, pulsar el corazón → "Guardado en tu lista"; no hay ningún enlace a la
  lista y `/mi-lista/` da 404.
- Impacto: un botón visible en todas las fichas y filas que no lleva a nada; resta confianza.
- Solución: pregunta 3.

### Medios

**M1. El aviso de Amazon del panel solo nombra uno de los dos interruptores, y el otro no se puede tocar
desde el panel.**
- Origen: dev-agent (panel, `apps/panel/messages/es.json`, `amazonDisclosureHelp`).
- Cómo reproducirlo: panel → Hoy → alerta de Amazon: "poned `amazonAssociatesEnrolled: true` en
  packages/brand/src/brand.ts". No dice nada del ajuste `amazon.associates_enrolled` de la base, y Ajustes
  no lo ofrece.
- Impacto: si el equipo sigue el aviso, la base sigue bloqueando las ofertas de Amazon y las fichas
  quedan en borrador sin que nadie sepa por qué. Además pide a personas no técnicas cambiar código.
- Solución: texto que diga los dos pasos y quién los hace (o un interruptor en Ajustes, solo
  Administración, que cambie el de la base y avise de que falta el de `brand.ts`).

**M2. Subir hoja manda a un comando de terminal para saber qué poner.**
- Origen: dev-agent (Subir hoja, ronda 11A).
- Cómo reproducirlo: subir una hoja con `tipo` o `categorias` inexistentes → "no existe (lista con
  --tipos)". En el panel no hay ninguna pantalla con los tipos, atributos y categorías válidos.
- Impacto: quien rellena la hoja desde el panel no puede saber los valores sin un terminal.
- Solución: en Subir hoja, un enlace o desplegable con lo que da `--tipos`; quitar "--tipos" y
  "pnpm load:products" de los textos del panel.

**M3. Resultado del asistente con el mismo H1 que el asistente** ("¿Qué botas necesitas?"). Abierto desde
14-accessibility b3 (PENDIENTES §19). Origen: dev-agent con seo-agent.

**M4. Las tres entradas de la portada ("Para mi hijo o hija", "Para regalar", "Para mí") enseñan un
cuadro gris** (foto prevista sin foto). Se ve en la portada a 390 y 1280 px. Origen: falta de fotos
(17-qa 7.1.8). Solución: fotos del equipo, o icono por categoría mientras tanto.

### Bajos

- **B1.** `/comparar/` sin productos dice "No hemos podido cargar la comparación." (estado de error, no el
  vacío E12 de 02-ux). Ya apuntado como provisional.
- **B2.** Plurales: "Se cargarán 1 fila" (Subir hoja) y "Importación: 1 productos nuevos" (Hoy).
- **B3.** Hoy: con 0 candidatas dice "Publicadas solas hoy: 0 de 20. Hoy no se publica ninguna más.",
  que se lee como límite alcanzado. Mejor "No hay ninguna esperando".
- **B4.** `check-amazon-disclosure.mjs` contra una base sin tablas sale con la traza de Node entera en vez
  de un mensaje claro.

---

## 4. Qué bloquea hoy la publicación (`VERCEL_ENV=production`), en orden

Cada comprobación para la compilación en la primera que falla; por eso se han lanzado una a una y, para
ver las siguientes capas, con datos de prueba **solo en la copia propia** (deshecho después).

1. `check-site-url`: falta `NEXT_PUBLIC_SITE_URL` (`https://cortitayalpie.com`).
2. `check-data-source`: faltan `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` (con `https`).
3. Datos legales: la compilación se para en `/cookies` con "Dato legal pendiente [Fecha]". Faltan en
   `packages/brand/src/brand.ts` titular, NIF, dirección, correo y fecha; y las duraciones de las cookies
   en `apps/web/src/lib/legal/cookie-list.ts`.
4. Contenido de la base (probado contra una base real vacía): falla con "Falta la portada publicada".
   Según el código, además: portada con H1, bloque "Cómo elegimos" con su página y foto, foto del bloque
   de temporada, índice de guías, asistente y menú. Sin eso no compila; con eso, las guías, categorías y
   colecciones que no estén en la base no existen (dan 404).
5. `check-legal`: textos "Relleno" (cookies 5, aviso legal 9, privacidad 6 y el panel de cookies de todas
   las páginas) y "Ejemplo" (banner y panel de cookies, Afiliación, Autenticidad de camisetas…).
   Las fotos ya pasan (marcas revisadas).
6. `check-amazon`: pasa.

El panel en producción necesita sus tres variables (`NEXT_PUBLIC_SUPABASE_URL`, `…_ANON_KEY` y
`CATALOG_DATABASE_URL`); sin ellas nadie entra (comprobado en las e2e).

---

## 5. (b) Funciones aprobadas sin programar que hacen falta para lanzar

1. **Editor de páginas por bloques del panel** (09b, PENDIENTES §15): sin él, la única forma de crear la
   portada, el menú, las guías o de editar una guía es escribir SQL. El dev-agent lo está programando
   ahora; hay que revisarlo cuando acabe.
2. **Estructura inicial en la base** (tipos de producto, atributos, categorías, colecciones, menú y las
   páginas que hoy son datos de ejemplo). Una base nueva está vacía: la hoja de productos rechaza todas
   las filas ("tipo no existe", "no es una categoría") y la web no compila. No está programado ni
   decidido cómo se hace → pregunta 2.
3. **`/mi-lista/`** o esconder Guardar → pregunta 3.
4. Corrección de A1 (caché) y M1 (aviso de Amazon) antes del primer despliegue.

Necesarias poco después, no para el primer día: carga diaria programada y correo de errores (§20),
tarea diaria que borre las hojas de más de 7 días (`purge_sheet_uploads`, §21), resumen diario por
Brevo.

---

## 6. (c) Lo que solo puede hacer el equipo, en orden

1. Comprobar la marca "Cortita y al pie" en OEPM y EUIPO (clases 25, 28 y 35).
2. Comprar `cortitayalpie.com` (titular con datos fiscales, renovación automática, privacidad whois).
3. Crear las cuentas de Supabase (región UE) y Vercel (Pro): un proyecto para la web y otro para el
   panel, con Node 26.
4. En Supabase: aplicar las migraciones (nunca `seed.sql`, que son datos de ejemplo), activar MFA
   TOTP, dar de alta a cada persona en Auth y en `team_members` (Administración o Edición).
5. Poner las variables en Vercel: web (`NEXT_PUBLIC_SITE_URL`, las dos de Supabase y, si se quiere,
   `NEXT_PUBLIC_GA_MEASUREMENT_ID`); panel (las dos de Supabase, `CATALOG_DATABASE_URL`,
   `AMAZON_ASSOCIATE_TAG` cuando exista). Dominio sin www, con la forma www redirigiendo.
6. Datos legales: titular, NIF, dirección, correo y fecha; duración de cada cookie; revisión legal de
   aviso legal, privacidad, cookies, banner, Afiliación y Autenticidad.
7. Aprobar o reescribir los textos "Ejemplo": portada, "Cómo elegimos", las guías, respuestas cortas y
   preguntas de cada página, ideas de regalo, asistente, búsquedas populares y sinónimos.
8. Fotos para las tres entradas de la portada y las categorías que no tienen (M4).
9. Crear en la base el contenido (con el editor o la carga de la pregunta 2) y revisarlo en la vista
   previa.
10. Publicar en producción y dar de alta Search Console y Bing Webmaster.
11. Amazon Afiliados (según la pregunta 1): alta, IAE, etiqueta de afiliado; ese día, los dos
    interruptores a la vez y comprobar la frase exacta.
12. Primera hoja de productos desde el panel (Productos → Subir hoja) y aprobar sus textos en Revisar.
13. Pedir el alta en Awin, Tradedoubler y Webgains con la web publicada.
14. Borrar en GitHub las ramas `wip/avisos-opcion-c` y `wip/ronda5-comparador`.

---

## 7. (d) Solo se puede comprobar con las cuentas reales

- Entrada al panel: contraseña, QR, código, salida, renovación de sesión y límites de intentos.
- Que la web lea bien la base real (RLS con la clave pública) y que el panel escriba y deshaga.
- Imágenes de Amazon (SiteStripe) en fichas y listados, y que los enlaces llevan la etiqueta correcta.
- Vercel: cabeceras reales y HSTS, redirección www, 500 con codificación rota, caché y cortafuegos de
  `/ir/`, región junto a Supabase.
- GA4: que lleguen datos a la propiedad tras aceptar; avisos de la CSP con GA4 durante 1-2 semanas.
- Brevo (cuando se programe el correo), Search Console, y velocidad real (LCP, INP, TTFB).
- VoiceOver, NVDA, Safari y Firefox.

---

## 8. Inconsistencias entre agentes

- dev-agent (alerta de Amazon del panel) vs CLAUDE.md / PENDIENTES §19 A-2: uno o dos interruptores (M1).
- dev-agent (carga por hoja: Amazon en borrador hasta el alta) vs decisión del usuario del 14-12
  ("productos reales antes de las redes, Amazon primero") y CLAUDE.md ("alta en Amazon tras publicar"):
  juntos dejan la web sin productos al publicar (pregunta 1).
- PENDIENTES §21 ("el equipo crea en la base las páginas") vs panel: no hay herramienta todavía (5.1, 5.2).

## 9. Validación por área

- Fidelidad UI → código: ok (capturas de portada, listado, ficha, regalos, guía, legal y menús; sin
  desviaciones nuevas), salvo M4.
- Comportamiento funcional: ok con datos de ejemplo; problemas A1, A2, M2.
- Accesibilidad implementada: ok en lo automatizable (axe en web y panel); abierto M3.
- Usabilidad: M2, B1-B3.
- Cookies y tracking: ok (GA4 solo tras aceptar, 6 meses; todos los clicables con `data-track-id`;
  consentimiento propio, sin scripts de terceros que eximir).

---

## Preguntas para el usuario

**1. ¿En qué orden van la publicación y Amazon?** Hoy la base no deja publicar fichas de Amazon hasta
el alta en Amazon Afiliados (para no enseñar enlaces sin la frase obligatoria), y Amazon pide una web
publicada para dar el alta. Si publicamos antes del alta, la web sale con guías y categorías pero **sin
productos**.
- A) Publicar primero con guías y categorías, pedir enseguida el alta en Amazon (la cuenta provisional da
  la etiqueta y SiteStripe al momento), activar los dos interruptores y subir la primera hoja.
  **(Recomendada: respeta la regla de la frase de Amazon y es lo que ya está programado.)**
- B) Pedir el alta en Amazon ahora, con la dirección aún sin contenido, y publicar ya con productos.
  Riesgo de rechazo.
- C) Dejar ver las fichas de Amazon antes del alta, sin botón a Amazon. Hay que programarlo y cambiar
  una salvaguarda.

**2. ¿Cómo llega a la base real la estructura y el contenido inicial?** (tipos de producto, atributos,
categorías, menú, portada, guías…). Hoy todo eso existe solo como datos de ejemplo; una base nueva está
vacía y ni la web compila ni la hoja de productos carga nada.
- A) Un comando de "carga inicial" que lleve a la base la estructura actual y los textos que el equipo
  apruebe, y después se mantiene con el editor del panel. **(Recomendada: es lo más rápido y no hay que
  teclear decenas de páginas a mano.)**
- B) Crearlo todo a mano con el editor del panel cuando esté acabado.
- C) A para la estructura (tipos, categorías, menú) y B para los textos.

**3. "Guardar en mi lista" sin página de lista.**
- A) Programar ahora `/mi-lista/` sencilla (lo guardado en el dispositivo, con enlace a cada ficha y
  estado vacío), como se aprobó. **(Recomendada: el botón ya está en todas las fichas.)**
- B) Esconder el corazón hasta tener la página.
- C) Dejarlo así.

## Respuestas del usuario (19-12-2026: "todas las recomendadas")

1. **A.** Publicar primero con guías y categorías; pedir el alta en Amazon Afiliados con la web publicada;
   al aprobarla, encender a la vez los dos interruptores (`amazonAssociatesEnrolled` en
   `packages/brand/src/brand.ts` y el ajuste `amazon.associates_enrolled`, ahora en el panel: Ajustes >
   Amazon Afiliados) y subir la primera hoja.
2. **A.** Comando de carga inicial (`pnpm db:seed-content`, con `--comprobar`; guía en
   `docs/guia-carga-inicial.md`) y después retoques con el editor. Hecho en la ronda 13.
3. **A.** `/mi-lista/` sencilla. Hecha en la ronda 13.

Estado de los hallazgos tras la ronda 13 (detalle en 11-dev.md, ronda 13): A1, M1, M2, M4 (sin cuadro
gris; fotos por decidir), B1, B2, B3 y B4 resueltos. M3 (H1 del resultado del asistente) espera una
respuesta: 03-seo-strategy no define palabra clave para el resultado (noindex).

## Para PENDIENTES

Añadir (origen: 18-qa-prelanzamiento): A1 caché por fuente; A2 / pregunta 3; M1 aviso de los dos
interruptores de Amazon; M2 lista de tipos y categorías en Subir hoja; M4 fotos de las entradas de la
portada; B1-B4; preguntas 1 y 2; revisar el editor de páginas y `api/revalidate` (commits posteriores a
`ea3aa2d`).

## Respuestas del usuario (21-12-2026), ronda 14

- **M3, opción A.** El resultado del asistente (`/encuentra-tu-bota/resultado/`) lleva su propio H1, "Tus
  botas recomendadas", y el mismo texto en el title ("Tus botas recomendadas | {marca}") y al compartir. Es
  noindex, así que no compite con ninguna página. El asistente conserva "¿Qué botas necesitas?". Hecho.
- **M4, opción B.** Los tres accesos de la portada llevan un icono Phosphor Light, decorativo
  (`aria-hidden`): "Para mi hijo o hija" dos personas (`Users`), "Para regalar" un regalo (`Gift`), "Para mí"
  una persona (`User`). Salen también donde se repiten los accesos (404, Mi lista vacía, comparador vacío).
  Hecho.
- **Accesos al asistente, opción B.** Además de los listados de botas: "Para mi hijo o hija" (texto a la
  familia), "Para mí" (texto al jugador, "Ejemplo"), menú de Botas (grupo Guías), guía de primeras botas y
  un bloque en la portada (texto "Ejemplo"). Hecho; detalle en 11-dev, ronda 14.
- **/no-existe/ con 200 en `next dev`.** Solo pasa en `next dev`; en la compilación de producción da 404
  (e2e). Sin arreglo razonable: apuntado en docs/APRENDIZAJE.md.
