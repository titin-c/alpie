# Paso 17 — QA final de la fase "web y panel con datos de ejemplo" (qa-agent)

Fecha: 14-12-2026. Modo: final (alcance del modo [implementation] de `.claude/agents/qa-agent.md`
más coherencia global y lista del próximo hito). Solo informe: no se ha cambiado código ni otros
documentos.

Fase revisada: web pública con datos de ejemplo + panel interno con datos de ejemplo. La conexión a
Supabase y Vercel y los datos reales son la fase siguiente y no existen aún.

Commit revisado: `fcac022` (main). Nota: mientras se hacía esta revisión entró `fcac022`, que ya
registra las respuestas del usuario a las dos preguntas abiertas de la ronda 8 (dirección **sin www** y
**titles largos aceptados** con aviso en el panel, ambas opción A, 14-12-2026). Por eso no se vuelven a
preguntar abajo; se comprueba que están apuntadas.

---

## Cómo se ha comprobado

Todo en una copia propia del repositorio (`git clone` en la carpeta temporal de la sesión), sin tocar
`/home/user/alpie` ni los servidores de otros procesos. Servidores propios parados por su PID al acabar.

| Prueba | Resultado |
| --- | --- |
| `pnpm install --frozen-lockfile --offline` | OK |
| `pnpm build` (web y panel, producción) | OK; `check-amazon` y `check-site-url` pasan fuera de producción; `check-legal` avisa de huecos y "Relleno" en 67 páginas |
| `pnpm test` (Vitest) | 480 pruebas en 74 archivos, todas en verde |
| `pnpm typecheck` y `pnpm lint` (+ `check-tokens`) | 0 errores |
| `pnpm check:brand` | OK: la marca solo está en `packages/brand` (excepto 2 pruebas e2e, ver B5) |
| `db:check` (Postgres 16 local, `pg_ctlcluster 16 main start`) | 13 migraciones, seed, 13 archivos de tests SQL y aviso de Amazon: OK |
| Playwright de la web (`CI=1`, puerto 3100, servidor propio) | 301 pasan, 9 se saltan, 0 fallan (incluye axe WCAG 2.2 AA en todas las páginas y estados) |
| Rastreo propio de la web compilada (`next start` en el puerto 3300) desde la portada | 122 páginas HTML, todas 200; 0 enlaces rotos |
| Presupuestos (`check-budgets.mjs` contra el puerto 3300) | Todas dentro; regalos 174,7 de 175 KB (margen 0,3 KB) |
| Panel compilado (`next start`, puerto 3301) | Todo redirige a `/login` ("nadie puede entrar"), también con la cookie de ejemplo puesta a mano y en rutas con punto |
| Panel en `next dev` (puerto 3302) con perfiles de ejemplo | Hoy, Revisar, Páginas, Productos, Registro y Ajustes responden 200 y muestran "Datos de ejemplo"; Edición no puede cambiar límites |
| Bloqueos de producción ejecutados a mano con `VERCEL_ENV=production` | `check-site-url`: falla sin URL y con `*.vercel.app`, pasa con `https://cortitayalpie.com`; `check-legal`: sale con 1 |
| Base de datos: pruebas propias como `anon` y del bloqueo de Amazon (bases de usar y tirar, borradas) | Ver hallazgos M1 y "Verificación de lo marcado como arreglado" |
| Historial de git (196 commits, todas las ramas) buscando claves y archivos `.env` | Ninguna credencial real (ver sección 6) |
| CI en GitHub (`gh run list`) | Los últimos 7 commits de main, en verde (incluidas las e2e del panel) |

**No comprobado por mí** (se dice para no suponer):
- Comparación visual con el boceto `08-ui-pantallas.html` (no he hecho capturas; me apoyo en las e2e, en
  axe y en las revisiones de los pasos 13-16).
- Lectores de pantalla reales (VoiceOver, NVDA), Safari y Firefox.
- Las e2e del panel en local (no las he lanzado para no ocupar el puerto 3001, que usan otros
  procesos); sí están en verde en la CI.
- Comportamiento en Vercel (cabeceras reales, HSTS, cortafuegos, rutas con codificación rota, Data Cache).
- Requisitos concretos de Awin, Tradedoubler, Webgains y Amazon para aceptar una web (no consultados).
- Solo he mirado 1 de las 5 fotos de banco a la vista (ver A1).

---

## 1. Estado general

**Aprobado con cambios** para cerrar esta fase.

Motivo: lo construido cumple lo aprobado y las pruebas propias lo confirman (compila, 480 + 301 pruebas
en verde, 0 enlaces rotos, axe limpio, panel cerrado en producción, bloqueos legales y de URL que
bloquean de verdad). No hay nada que impida cerrar la fase con datos de ejemplo. Sí hay cosas que deben
corregirse **antes de la vista previa con datos reales** (A1, M1, M2) y una documentación de pendientes
que ya no refleja el estado real (M4).

---

## 2. Problemas detectados

### Bloqueantes (para cerrar esta fase)

Ninguno.

### Altos

**A1. Fotos de portada y bloques con marcas o logos visibles, sin bloqueo antes de publicar.**
- Origen: dev-agent (paso 11, fotos de `apps/web/src/assets/photos/`).
- Dónde: `apps/web/src/assets/photos/credits.json`: las 5 fotos llevan `"visibleBrandsToReview": true`.
  La de `unsplash-101.jpg` (jugadora de espaldas) tiene un balón con el logo de la Champions League bien
  visible; la propia URL de Unsplash la describe como "girl-in-blue-and-white-nike-soccer-jersey". Las
  otras 4 no las he mirado.
- Cómo reproducirlo: abrir `apps/web/src/assets/photos/unsplash-101.jpg`; aparece en la portada y en el
  aviso legal (créditos).
- Impacto: CLAUDE.md pide fotos "sin marcas visibles". En cuanto la vista previa se enseñe a las redes de
  afiliación, una web de comparación con logos de terceros en su portada resta confianza y puede
  plantear problemas de uso de marca. Nada en la compilación lo impide (solo hay una línea en PENDIENTES
  §16).
- Solución requerida: el equipo revisa las 5 fotos; las que tengan marca se sustituyen (pregunta 3).
  Recomendación técnica: que `check-legal` (o un script hermano) falle en producción si alguna foto usada
  sigue con `visibleBrandsToReview: true`.

### Medios

**M1. El bloqueo de Amazon en la base se puede saltar cambiando la tienda, no la oferta.**
- Origen: dev-agent / security-agent (13-security A-2, migración `20261213000100_security.sql`).
- Dónde: los disparadores vigilan `offers` (insert/update de `store_id`, `product_id`, `is_example`) y
  `products` (status), pero no `stores`.
- Cómo reproducirlo (probado en una base de usar y tirar con migraciones y seed):
  1. `insert into stores (…, network, is_example) values (…, 'awin', false)`; oferta real de esa tienda en
     un producto publicado (se acepta).
  2. `update stores set network = 'amazon' where id = …` → aceptado: queda 1 oferta real de Amazon
     publicada con `amazon.associates_enrolled = false`.
  3. Igual con `update stores set is_example = false` en la tienda de ejemplo de Amazon → 3 ofertas.
- Impacto: bajo hoy (sin datos reales) y con otras dos redes que sí funcionan: `check-amazon-disclosure.mjs`
  lo detectó (salida 1, comprobado) y la web oculta esas ofertas en ejecución
  (`amazon-disclosure-guard.ts`). Pero la base, que se presentó como la barrera "a prueba de olvidos",
  tiene una puerta lateral.
- Solución requerida: disparador `before update of network, is_example on stores` que rechace el cambio
  si deja ofertas reales de Amazon en productos publicados sin el alta; prueba en
  `supabase/tests/10_amazon_disclosure.sql`.

**M2. Ninguna comprobación impide publicar en producción textos marcados "Ejemplo".**
- Origen: dev-agent (ronda 7, `scripts/check-legal.mjs`; átomo `ExampleTag`).
- Dónde: `ExampleTag` solo pone `data-legal-placeholder` en la variante "Relleno"; la variante
  "Ejemplo" no lleva marca y `check-legal.mjs` no la busca. El banner de cookies pinta `<ExampleTag />`
  sin condición (`CookieBanner.tsx:30`, `CookiePanel.tsx:50`), igual que Afiliación y Autenticidad.
- Cómo reproducirlo: `grep -n "<ExampleTag" apps/web/src -r`; `grep -n "Ejemplo" scripts/check-legal.mjs`
  (sin resultados).
- Impacto: hoy la producción está bloqueada igualmente, porque el panel de cookies (en todas las páginas)
  tiene "Relleno". Pero el día que se redacte lo legal, la compilación de producción pasaría con el
  banner, Afiliación, Autenticidad o textos de guías aún marcados "Ejemplo": textos en nombre de la marca
  sin aprobación humana (CLAUDE.md: "Nunca sin aprobación humana").
- Solución requerida: marcar también la variante "Ejemplo" (`data-example`) y que la compilación de
  producción falle si queda alguna; en vista previa, solo aviso.

**M3. La página 404 llega vacía (`<html id="__next_error__">`) y solo se pinta con JavaScript.**
- Origen: dev-agent (16-wpo M1, abierto y apuntado en PENDIENTES §19).
- Cómo reproducirlo: `curl -s http://localhost:{puerto}/no-existe/` sobre la web compilada.
- Impacto: sin JavaScript no hay 404 visible ni banner de cookies en el HTML; Google ve un 404 correcto
  (estado 404), así que no afecta al SEO, pero sí a la robustez. Ya está en PENDIENTES con lo probado.
- Solución requerida: la ya apuntada (mover `<html>` al layout raíz o `global-not-found`).

**M4. `docs/PENDIENTES.md` tiene puntos abiertos que ya están hechos, duplicados y una contradicción.**
- Origen: varios agentes (paso 11 a ronda 8) y coordinador.
- Detalle (cada uno comprobado):
  - Cabecera: "Última actualización: 06-12-2026" (hay cambios hasta el 14-12-2026).
  - §16 "Sitemap (aún sin programar)": existe desde la ronda 6 (`/sitemap.xml` y 3 hijos, comprobados).
  - §16 "Páginas enlazadas que aún no existen (dan 404)": el rastreo da 122 páginas, 0 errores.
  - §16 "Evento `outbound_click` a GA4": programado en la ronda 7 (`lib/analytics/events.ts`).
  - §16 "CI: presupuesto de JS al límite en la ficha (174,2 de 175 KB)": la ficha tiene 200 KB desde la
    ronda 2 (hoy 175,7 de 200).
  - §16 "`/ir/` sin límite de clics" duplica §19 M-2 (que ya dice lo hecho y lo que falta).
  - §16 ronda 7 (d) "combobox con VoiceOver y NVDA" duplica §19 Accesibilidad (dispositivos).
  - §16 ronda 7 (e) dice "Necesita proveedor de envío (decidir cuál)", y §14 dice que el usuario eligió
    Brevo el 13-12-2026: **contradicción**.
  - §17 F-08 abierto: resuelto por 13-security M-1 (comprobado: ninguna función `security definer` de
    `public` ejecutable por `anon` salvo `record_outbound_click`, que es a propósito).
  - §17 F-09: lo cubre B-1 (`safeDecode`), según 11-dev; no lo he podido probar (las rutas con codificación
    rota dan 500 antes de nuestro código, B-1 abajo). Cerrar o reformular.
  - §17 "Después de la ronda 4: … y el paso 13": el paso 13 está hecho.
  - §18 puntos 3 y 5 con casilla abierta y todo su contenido hecho (créditos en el aviso legal desde la
    ronda 7; frases de afiliación decididas y programadas).
  - §18 "Al darnos de alta en Amazon Afiliados" solo nombra `brand.ts`; CLAUDE.md y §19 A-2 dicen que hay
    que cambiar **a la vez** el ajuste `amazon.associates_enrolled` de la base. Duplicado e incompleto.
  - §18 "CI en rojo desde 05a19e4 (probablemente resuelto)": los 7 últimos commits de main, en verde.
  - §14 "design-system-agent: tabla de equivalencias castellano ↔ inglés": existe (06 §9.2).
- Impacto: la lista del próximo hito no se puede sacar de PENDIENTES sin releer todo; riesgo de repetir
  trabajo o de olvidar el segundo interruptor de Amazon.
- Solución requerida: limpieza de PENDIENTES (sección "Para PENDIENTES" de este informe).

### Bajos

**B1. Rutas con codificación rota siguen dando 500** (`/producto/%E0%A4%A/`, `/botas-de-futbol/%E0%A4%A/`,
`/guias/%E0%A4%A/` y también `/api/listing/es/%E0%A4%A/`, "Internal Server Error"). Origen: 13-security
B-1; ya apuntado como comportamiento de Next 16.5 anterior a nuestro código, por comprobar en Vercel. Se
añade aquí que también afecta a `/api/listing/`.

**B2. El panel dice que los límites "aún no los ha decidido el equipo".** Origen: dev-agent (panel).
`apps/panel/messages/es.json:279` ("Valor de ejemplo: el equipo aún no lo ha decidido."), visible en
Ajustes junto a 20 y 10. El usuario los decidió el 13-12-2026 (respuestas 1 A y 2 A del panel). Cambiar a
"decidido el 13-12-2026", como ya se hace con "Páginas nuevas del agente por semana".

**B3. Normas del usuario que no están en CLAUDE.md.** Origen: coordinador. Son reglas estables, no
detalles de una ronda, y hoy solo constan en 11-dev, PENDIENTES o ARCHITECTURE: panel con segundo factor
TOTP obligatorio (13-12-2026); GA4 solo tras aceptar las cookies y sin Tag Manager; elección de cookies
durante 6 meses; Brevo como proveedor de correo; Node 26. Proponer al usuario añadirlas (CLAUDE.md solo
lo cambia el usuario).

**B4. Contradicción dentro de CLAUDE.md sobre imágenes.** "Reglas para todo texto público" dice "Mientras
no haya feeds, ilustración genérica o iconos por categoría"; "Rediseño sport" y "Design system" dicen
"Sin ilustraciones" y fotos de banco. Lo programado sigue al rediseño. Proponer al usuario reescribir esa
línea ("Mientras no haya feeds: fotos de banco o iconos por categoría; nunca fotos de tiendas ni marcas").

**B5. Dos pruebas e2e escriben la marca a mano** (`apps/web/e2e/layout.spec.ts:71`,
`apps/web/e2e/pagination.spec.ts:16`, "Cortita y al pie"). Si cambia la marca en `packages/brand`, la web
cambia bien pero esas pruebas fallan. Leer `brand.name` en las pruebas.

**B6. Titles de más de 60 caracteres: 23 en la web compilada, no 20.** Los 20 de la ronda 8 más 3 fichas de
ejemplo ("Calendario de adviento de fútbol, modelo AA", "Juego de conos y escalera de agilidad, modelo
G", "Zapatilla de fútbol sala con velcro, modelo U"). Con la decisión A del usuario se aceptan; solo
confirma que las fichas reales también pasarán de 60 a menudo y que el aviso del panel (pendiente) debe
cubrir fichas, no solo páginas.

---

## 3. Inconsistencias entre agentes

- dev-agent (panel, Ajustes) vs respuestas del usuario a la ronda 8: límites "sin decidir" frente a 1 A y
  2 A (B2).
- security-agent (13 A-2, "la base no deja publicar") vs implementación: la base sí deja si se cambia la
  tienda (M1).
- dev-agent (ronda 7, newsletter "decidir proveedor") vs coordinador (§14, Brevo decidido) (M4).
- PENDIENTES §18 (Amazon: solo `brand.ts`) vs CLAUDE.md y §19 (los dos interruptores a la vez) (M4).
- CLAUDE.md "Reglas para todo texto público" vs "Rediseño sport" sobre ilustraciones (B4).
- 08-ui / boceto vs código: no he encontrado ninguna nueva más allá de las desviaciones ya listadas en
  11-dev (rondas 1-8), todas con su decisión o en PENDIENTES.

---

## 4. Validación por área

**Fidelidad a lo aprobado (CLAUDE.md, 02, 03, 06, 08, 09, 09b, 11 rondas 1-8, 13-16): ok, con las
desviaciones ya documentadas.**
- Portada con los tres accesos y bloque estacional (Navidad) presentes; buscador con sinónimos y
  búsquedas populares de ejemplo marcadas; asistente de 4 preguntas con la primera en el HTML; filtros,
  ficha con tabla de ofertas, comparador de hasta 3, regalos con "Si no sabes cuál elegir" y Ruleta;
  "Compartir" en ficha, listado, regalos y resultado del asistente (comprobado en el HTML); guías,
  legales, banner de cookies; ninguna página "más vendidos".
- Amazon sin cifra ("Precio: consúltalo en Amazon") y fuera de filtros y tramos (nota visible); frase de
  Amazon oculta (0 apariciones en 122 páginas); frase general de afiliación una vez por pantalla.
- SEO: 122 páginas con un solo H1, canonical, `og:image`, description ≤ 155; `noindex, follow` en todas
  (datos de ejemplo y fuera de producción); robots.txt "Disallow: /" fuera de producción y, en producción,
  la lista de 03 §7.8 (leído en `app/robots.ts`, no ejecutado); sitemaps vacíos con datos de ejemplo
  (correcto); `/es/` → 308.
- Panel: lo descrito en 09b en el orden pedido, con datos de ejemplo; cerrado en producción.

**Comportamiento funcional: ok.** e2e 301/301 pasan (filtros, paginación, comparador, talla, asistente,
regalos, buscador, cookies, `/ir/`). `/ir/` con `Sec-Fetch-Dest: image` → 204 (no redirige), comprobado.

**Accesibilidad implementada: ok** en lo automatizable (axe sin fallos; pruebas de foco no tapado, 320 px,
texto al 200 %). Abierto y apuntado: H1 repetido en el resultado del asistente (14 b3, comprobado: los
dos dicen "¿Qué botas necesitas?") y la prueba con lectores de pantalla reales.

**Usabilidad: ok** respecto a lo decidido; sin fricciones críticas nuevas detectadas (no he hecho prueba con
personas).

**Cookies y tracking: ok.** 15.484 elementos `a`/`button`/`summary` en las 122 páginas, 0 sin
`data-track-id`; todos derivados de su destino (`{zona}:{destino}`). Consentimiento propio (no Cookiebot):
GA4 no se carga sin ID ni sin aceptar; no hay scripts de terceros que eximir.

**Reglas transversales: ok, salvo A1 y M2.**
- Menores: 0 apariciones de fórmulas que inviten a pedir o comprar ("pídele", "tus padres", "que te lo
  compren"…) en el texto visible de las 122 páginas.
- Equipo: 0 cifras sobre el tamaño del equipo ni textos en primera persona de una persona; la frase
  aprobada "Entre nosotros también hay padres…" aparece una vez; firma "Equipo Cortita y al pie" en todas
  las páginas; "Respuesta corta" en 75 de 122.
- Nada inventado: precios simbólicos "00,00 €", productos "Ejemplo …", tiendas `.example`, textos
  "Ejemplo" y "Relleno" marcados en pantalla (también "Respuesta aprobada por el equipo." va siempre tras
  la etiqueta "Ejemplo").
- Marca configurable desde `packages/brand` (nombre, dominio, firma, titular, frase de Amazon, color del
  favicon) y `brand.css`; `check:brand` en verde.
- Idiomas preparados: rutas traducidas en `i18n/routing.ts`, textos en `messages/es.json` (sin cadenas en
  castellano sueltas en los componentes en la búsqueda hecha), `hreflang.ts` listo, segmento de
  paginación por idioma.
- Bloqueos de producción: comprobados uno a uno (sección "Cómo se ha comprobado" y sección 5).

---

## 5. Verificación de lo marcado como arreglado en 13-16 (muestra propia)

| Informe | Punto | Prueba propia | Resultado |
| --- | --- | --- | --- |
| 13 | A-1 cabeceras y CSP | `curl -I` web y panel | OK: CSP en modo informe, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` |
| 13 | A-2 Amazon | Base: oferta real rechazada (test SQL OK); runtime oculta; script falla con oferta real | OK, con la puerta lateral de M1 |
| 13 | A-3 bloqueo legal | `vercel.json` con `buildCommand`; `check-legal` con `VERCEL_ENV=production` | OK: sale con 1 |
| 13 | M-1 funciones definer | Lista de `prosecdef` en `public` y permisos de `anon` | OK (F-08 también resuelto) |
| 13 | M-2 `/ir/` | Petición con `Sec-Fetch-Dest: image` | OK: 204; `anon` no puede `insert` directo |
| 13 | M-3 columnas | Como `anon`: `author_id`, `created_by`, `override_reason` | OK: permiso denegado |
| 13 | M-4 panel | Rutas con punto y cookie de ejemplo en producción | OK: 307 a `/login` |
| 13 | B-1 codificación rota | 4 rutas | Sigue 500 (documentado; B1) |
| 13 | B-7 `noopener` | `OutboundLink.tsx` | OK |
| 14 | axe, foco, 320 px, 200 % | e2e `a11y*.spec.ts` | OK (pasan) |
| 15 | A1 URL de producción | `check-site-url` con y sin URL | OK |
| 15 | A2 noindex por host | `Host: …vercel.app` | OK: `noindex, follow` |
| 15 | B2 H1 | 122 páginas | OK: 1 H1 cada una |
| 15 | M3 og:image | 122 páginas | OK |
| 15 | M8 "Foto prevista" en enlaces | HTML | OK: ahora en `data-planned-photo` dentro de `aria-hidden`, fuera del texto del enlace |
| 15 | L3 `/es/` 308 | `curl` | OK |
| 15 | L5 descriptions > 155 | 122 páginas | OK: ninguna |
| 16 | A2 asistente en el HTML | e2e `wpo-ronda8` | OK |
| 16 | A3 resumen de precios en una pasada | test SQL 12 | OK |
| 16 | M4 búsqueda sin tildes | test SQL 13 | OK |
| 16 | M1 404 vacía | `curl` | Sigue abierta (M3; en PENDIENTES) |
| 16 | Presupuestos | `check-budgets` | OK; regalos a 0,3 KB del límite (en PENDIENTES) |

Lo que sigue abierto de 13-16 está en PENDIENTES §19 con su origen (comprobado punto por punto), salvo lo
que añade este informe.

---

## 6. Credenciales

- Archivos `.env*` en el historial: solo `apps/web/.env.example` y `apps/panel/.env.example`, sin valores.
  `.gitignore` excluye `.env` y `.env.*`.
- Sin claves de Supabase, JWT, `service_role`, GitHub, AWS ni claves privadas en ningún commit.
- En commits antiguos aparece `postgres://postgres:postgres@localhost:5432/postgres` (el Postgres de usar y
  tirar de la CI) y `usuario:clave` como ejemplo en la documentación; ya se quitaron (APRENDIZAJE,
  e30ebd5). No son credenciales de ningún servicio real. `G-PRUEBA123` es un ID inventado de prueba.

---

## 7. Lista para el próximo hito

Hito de CLAUDE.md: "Web real en vista previa con una primera selección de productos reales y guías, lista
para pedir el alta en las redes de afiliación".

### 7.1 Lo que debe hacer el equipo

1. Comprobar la marca "Cortita y al pie" en OEPM y EUIPO (clases 25, 28 y 35) y, si está libre, comprar
   `cortitayalpie.com` (titular con datos fiscales, renovación automática, privacidad whois).
2. Crear las cuentas de Vercel (plan Pro, ya decidido) y Supabase (región UE); elegir la región de Vercel
   según la de Supabase (hoy `fra1` provisional).
3. Rellenar en `packages/brand/src/brand.ts` el titular, NIF, dirección, correo de contacto y fecha de los
   textos legales.
4. Revisión legal: aviso legal, privacidad, cookies (con la duración de cada cookie), texto del banner y
   del panel de cookies, Afiliación y Autenticidad de camisetas (hoy "Relleno" y "Ejemplo").
5. Elegir la primera selección de productos reales (con EAN, marca, modelo y datos técnicos con fuente) y
   decidir cómo se cargan y se muestran sin feeds (preguntas 1 y 2).
6. Aprobar o reescribir los textos "Ejemplo": respuestas cortas, "Qué mirar" y preguntas de hubs y
   categorías; las 11 guías; motivos de las ideas de regalo; "Cómo elegimos"; textos del asistente;
   búsquedas populares y sinónimos; pasos de "No sé su talla".
7. Fuentes con fecha para las tablas que hoy salen sin datos (tallas de balón por categoría, siglas MG,
   equivalencias edad-talla).
8. Fotos: revisar las 5 actuales (A1) y conseguir las 6 que faltan (Fútbol sala, Balones, Guantes,
   Espinilleras, Camisetas, Entrenador y árbitro).
9. Dar de alta en Supabase Auth a las personas del equipo, con su código TOTP.
10. Configurar en Vercel: `NEXT_PUBLIC_SITE_URL`, claves de Supabase (solo en el servidor la de servicio),
    Node 26, el comando de compilación, el dominio sin www con la forma www redirigiendo (308) y, si se
    quiere analítica, `NEXT_PUBLIC_GA_MEASUREMENT_ID`.
11. Al publicar: Search Console y Bing Webmaster; reservar perfiles sociales; después, pedir el alta en
    Awin, Tradedoubler y Webgains; Amazon Afiliados cuando la web esté publicada (y ese día, los dos
    interruptores de Amazon a la vez).
12. Borrar en GitHub las ramas `wip/avisos-opcion-c` y `wip/ronda5-comparador` (la sesión no puede).

### 7.2 Lo que debe programarse

1. Fuente real de la web `supabaseCatalogSource` (hoy las 17 funciones lanzan "sin programar"), tipos
   generados y sus pruebas contra Postgres; etiquetas de caché por producto y página (16 M5) y
   `api/revalidate`.
2. Tablas y fuente del panel (`supabase-panel-source.ts`) y acceso real con Supabase Auth y segundo factor
   (`supabase-auth.ts`); revisión de seguridad de esa parte antes de abrirlo (PENDIENTES §19).
3. Forma de cargar los productos reales sin feeds y de llevar a la web los textos aprobados (según las
   preguntas 1 y 2; hoy el editor de páginas por bloques del panel no está programado).
4. Bloqueo en producción de lo marcado "Ejemplo" (M2) y, si se acepta, de las fotos sin revisar (A1).
5. Disparador de Amazon en `stores` (M1).
6. Aviso del panel al guardar un title de más de 60 caracteres (decisión del 14-12-2026), también en fichas (B6).
7. 404 con HTML propio (M3).
8. Textos del panel y pruebas: B2 y B5.
9. Cuando lleguen los feeds (después del alta): importador por lotes, aviso de fallo del feed y dominios
   permitidos por tienda en `/ir/` (13 B-3). No hace falta para pedir el alta.

### 7.3 Lo que debe decidir el usuario

- Las 4 preguntas de abajo.
- Si se añaden a CLAUDE.md las normas de B3 y se corrige la línea de B4.
- Ya decididas el 14-12-2026 (registradas en `fcac022`, no se vuelven a preguntar): dirección sin www, con
  la forma www redirigiendo con 308; los 20 titles de más de 60 caracteres se aceptan y el panel avisará
  al guardar para acortarlos a mano.

---

## Para PENDIENTES

Añadir (origen: 17-qa-final):
- [ ] M1: disparador en `stores` (cambio de `network` o `is_example`) para que la base no deje ofertas
      reales de Amazon publicadas sin el alta; prueba en `10_amazon_disclosure.sql`.
- [ ] M2: marcar la variante "Ejemplo" de `ExampleTag` y que la compilación de producción falle si queda
      alguna (como "Relleno").
- [ ] A1: revisar las 5 fotos de `credits.json` (la 101 tiene el logo de la Champions League) y sustituir
      las que tengan marcas; valorar que la producción falle con `visibleBrandsToReview: true`.
- [ ] B1: también `/api/listing/es/%E0%A4%A/` da 500 (añadir a 13 B-1).
- [ ] B2: texto "Valor de ejemplo: el equipo aún no lo ha decidido" del panel → decidido el 13-12-2026.
- [ ] B3/B4: proponer al usuario las normas para CLAUDE.md y la línea de imágenes.
- [ ] B5: leer `brand.name` en `layout.spec.ts` y `pagination.spec.ts`.
- [ ] B6: el aviso de titles largos del panel, también para fichas.
- [ ] Preguntas 1 a 4 de este informe.

Corregir o cerrar (M4):
- Cabecera "Última actualización".
- §16: cerrar "Sitemap (aún sin programar)", "Páginas enlazadas que aún no existen", "Evento
  `outbound_click` a GA4" y "presupuesto de JS al límite en la ficha"; quitar "`/ir/` sin límite de clics"
  (queda en §19 M-2); en ronda 7 (d) remitir a §19 y en (e) poner "Brevo (decidido el 13-12-2026)".
- §17: cerrar F-08 (13 M-1) y el punto "paso 13"; F-09, cerrar o dejar solo la parte de Vercel.
- §18: cerrar los puntos 3 y 5; fundir "Al darnos de alta en Amazon Afiliados" con §19 A-2 (los dos
  interruptores); cerrar "CI en rojo" (CI en verde).
- §14: cerrar "tabla de equivalencias" (06 §9.2).

---

## Preguntas para el usuario

**1. ¿Cómo enseñamos los productos reales antes de tener el alta en las redes de afiliación?**
Las redes (Awin, Tradedoubler, Webgains) y Amazon piden ver la web con contenido antes de aceptarnos,
pero hasta que nos acepten no tenemos sus feeds: ni enlaces de afiliado, ni precios automáticos, ni sus
fotos de producto (y la norma es no copiar fotos de tiendas ni de marcas).
- A) Fichas reales con los datos del fabricante y nuestro consejo, sin precio ni botón de tienda, con un
  icono por categoría en lugar de foto, hasta tener el alta. Las guías y selecciones muestran el criterio,
  que es lo que se valora. **(Recomendada: no se inventa ningún precio ni se copia ninguna foto.)**
- B) Igual que A, pero con un enlace normal (sin afiliación) a una tienda y precio comprobado a mano.
  Obliga a revisar cada precio cada día (regla de 24 horas) y a quitarlo si no se hace.
- C) No poner productos reales hasta tener el alta; pedirla solo con guías.

**2. ¿Cómo metemos esa primera selección de productos en la base de datos?**
Hoy no hay importador de feeds (no hay feeds) ni formulario en el panel para crear fichas o páginas.
- A) Una hoja de cálculo (CSV) que rellena el equipo con los campos de la ficha y un comando que la
  carga, con las mismas comprobaciones del panel. Rápido de hacer; las ediciones posteriores, también por
  hoja. **(Recomendada para llegar antes al hito.)**
- B) Programar antes el formulario de fichas y el editor de páginas del panel. Más cómodo después, pero
  retrasa el hito varias rondas.
- C) A ahora y B después, cuando lleguen los feeds.

**3. Fotos de la portada con marcas a la vista.**
Las 5 fotos de banco están marcadas "revisar marcas visibles". Al menos una (jugadora de espaldas con el
balón) muestra el logo de la Champions League, y la norma es "sin marcas visibles".
- A) Revisar las 5 y sustituir las que tengan marcas por otras de Unsplash o Pexels sin marcas, y que la
  publicación se bloquee mientras quede alguna sin revisar. **(Recomendada.)**
- B) Recortar o difuminar la marca en las que la tengan.
- C) Mantenerlas como están.

**4. ¿Con qué dirección pedimos el alta en las redes?**
Hoy, todo lo que no es producción sale con "no indexar" y con robots.txt que lo bloquea todo; y la
producción no compila mientras falten los datos legales o queden textos de relleno (bloqueo comprobado).
No he podido consultar qué exige cada red, solo que "piden web publicada con contenido".
- A) Publicar en `cortitayalpie.com` (producción) en cuanto estén los datos legales, los textos aprobados
  y la primera selección, y pedir el alta con esa dirección. **(Recomendada: es lo que suelen revisar y
  es la que quedará.)**
- B) Pedirla con una vista previa de Vercel (dirección `….vercel.app`, sin indexar).
- C) Publicar en producción pero sin indexar hasta tener más contenido, y pedir el alta con esa dirección.

### Respuestas del usuario (14-12-2026)

1. **Productos reales antes de las redes: sí, con foto y lo más automatizado posible.** El equipo sube a
   diario una hoja con los productos; lo que no funcione al principio se oculta hasta que esté conectado.
   Tienda inicial y fotos: **Amazon Afiliados** (fotos solo por SiteStripe o su API, servidas desde
   Amazon; sin precio hasta su API: "Ver precio en Amazon" y fuera de todo filtro o lista por precio;
   cuenta provisional hasta 3 ventas en 180 días; para cobrar, alta en el IAE). Precios (opción A del
   usuario): la columna de precio de la hoja queda para otras tiendas; mientras no haya precios válidos se
   ocultan solas, por los datos, todas las piezas que dependen del precio.
2. **A**: hoja (.xlsx o CSV) y comando de carga. Botón "Subir hoja" del panel y carga diaria programada,
   a PENDIENTES §20.
3. **B**: difuminar los logos y marcas visibles y marcar cada foto en `credits.json`.
4. **A**: publicar en `cortitayalpie.com` (producción) en cuanto estén los datos legales, los textos
   aprobados y la primera selección, y pedir el alta en las redes con esa dirección.

Aplicado en la ronda 9 de dev-agent (docs/pipeline/11-dev.md, "Ronda 9 (14-12-2026)").
