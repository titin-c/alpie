# Paso 12 — Testing (testing-agent)

Fecha: 07-12-2026. Encargo: escribir tests reales sobre el código del paso 11 (unitarios, de
componentes, de rutas y de integración) y reportar los huecos con su severidad. Prioridades del
encargo: (1) reglas de precio y de ofertas en la base de datos, (2) lógica de TypeScript (consultas,
formato, filtros, canonical y noindex, migas, redirecciones, robots.txt), (3) componentes y su
accesibilidad básica, (4) textos públicos (menores) y marca desde la configuración.

Entradas: CLAUDE.md, ARCHITECTURE.md (§3 y §5.4: pruebas junto al archivo, e2e en `apps/web/e2e`,
base de datos en `supabase/tests`), 11-dev.md (con las respuestas del usuario del 07-12-2026) y
PENDIENTES §16. Durante el paso, el coordinador cambió la regla de ofertas a la variante elegida por
el usuario (precio anterior de la tienda con filtro de seguridad, commit `cbb6a39`); los tests de
bordes se reescribieron para esa regla.

---

## 1. Qué se testea y con qué

| Capa | Herramienta | Dónde | Cómo se ejecuta |
| --- | --- | --- | --- |
| Base de datos (reglas de precio válido y de ofertas, permisos) | SQL con `assert` en Postgres 16 | `supabase/tests/05_*.sql`, `06_*.sql` (nuevos) y 01-04 (ya estaban) | `DATABASE_URL=… pnpm db:check` |
| Lógica, rutas y componentes | Vitest 5 + Testing Library + jsdom | junto a cada archivo (`*.test.ts(x)`) | `pnpm test` / `pnpm test:coverage` |
| Recorridos y accesibilidad automatizable | Playwright 1.63 (Chromium) + axe-core | `apps/web/e2e/*.spec.ts` | `pnpm build && pnpm test:e2e` |

CI (`.github/workflows/ci.yml`): `pnpm test:coverage` tras el formato; Playwright tras la compilación
(instala Chromium con `playwright install --with-deps chromium` y sube el informe si algo falla). Los
tests SQL ya corrían en `pnpm db:check`. `pnpm typecheck` de la web incluye ahora `e2e/`.

Componentes de servidor (Price, OfferTable, Breadcrumbs…): se pintan en Vitest con un ayudante
(`apps/web/src/test/intl.tsx`) que resuelve los componentes asíncronos y usa los mismos textos de
`messages/es.json`; en Playwright se prueban sobre la web compilada.

### 1.1 Prioridad 1: precio válido y ofertas (SQL)

`05_price_status_edges.sql` (37 comprobaciones, todo en una transacción que se deshace):
- 24 h exactas = comprobado; 24 h + 1 s = "puede haber cambiado"; 168 h exactas aún cuenta; 168 h + 1 s
  no cuenta (CLAUDE.md dice "más de", así que el borde exacto queda dentro).
- Sin fecha de comprobación: no cuenta. Disponibilidad desconocida: cuenta. Agotada: no cuenta aunque
  sea reciente (usuario, pregunta 3 A). Amazon sin cifra: `no_price`, nunca cuenta.
- Umbral por tienda de 48 h, de 12 h (pasa de comprobado a no contar sin aviso intermedio) y de 500 h
  (no amplía la regla general); el umbral de una tienda no afecta a otra.
- Umbrales generales cambiados en `settings` (48 h / 72 h) y valores por defecto si faltan las filas.
- "Desde" con varias tiendas: ignora la más barata caducada y la agotada; en un empate gana la
  comprobación más reciente; `next_status_change_at` es el más próximo; el resumen solo cambia al
  refrescar; producto sin ofertas; refresco de una lista.

`06_deal_status_edges.sql` (20 comprobaciones), sobre la regla nueva: 10,0 % justo sobre el precio
anterior de la tienda es oferta y 9,9 % no; igualdad en el filtro de seguridad (mismo precio en los
30 días = no es oferta); el precio que regía al empezar la ventana cuenta aunque se fijara antes;
historial corto; el descuento se calcula sobre el precio de la tienda; subida de precio; caducado y
"puede haber cambiado"; Amazon sin cifra; ventana y mínimo cambiados en `settings` y por defecto;
resumen por producto (mayor descuento solo de las que son oferta); la clave pública lee la vista pero
no el historial.

Prueba de que los tests pueden fallar: se cambiaron a mano, de uno en uno, el borde de 24 h (`<=` por
`<`), la condición de agotada, el desempate del "desde", el `>=` del mínimo, la igualdad del filtro
de seguridad y el precio de inicio de la ventana. Cada cambio rompió al menos un test; después se
restauraron.

### 1.2 Prioridad 2: lógica de TypeScript (Vitest)

| Área | Archivo de test | Qué comprueba |
| --- | --- | --- |
| Filtros y orden del listado | `lib/listing/filter-state.test.ts` | lectura y escritura en la URL, valores desconocidos, parámetros ajenos, O dentro del grupo e Y entre grupos, orden por precio con Amazon y "sin precio" al final en los dos sentidos, empates estables |
| Formato de precio | `lib/format/price.test.ts` | "12,99 €", dos decimales, miles |
| "Hoy a las…" / "hace N días" | `lib/format/checked-at.test.ts` | hora de Madrid en invierno y verano, medianoche de Madrid frente a UTC, días de calendario, cambio de hora |
| Canonical y metadatos | `lib/seo/metadata.test.ts`, `urls.test.ts` | canonical absoluto con barra final y sin filtros, prefijos traducidos, `noindex` → `index: false, follow: true`, marca en el título |
| noindex de combinaciones de URL | `proxy.test.ts` | cada parámetro de filtro y orden y sus combinaciones dan `noindex, follow`; campañas (`utm_*`) no; fuera de producción, siempre |
| Migas | `lib/seo/breadcrumbs.test.ts`, `example-catalog-source.test.ts` | visibles y BreadcrumbList con los mismos datos; la ficha se añade solo al JSON-LD; cada nivel cuelga del anterior |
| JSON-LD | `lib/seo/json-ld/json-ld.test.ts` | solo precios válidos en Offer/AggregateOffer, nada de precios en los datos de ejemplo ni en listados, FAQ solo si hay preguntas, escape de `<` |
| Redirecciones antes del 404 | `lib/data/redirect-action.test.ts`, `find-redirect.test.ts` | 301 y 308 permanentes, 410 → 404, caché con etiqueta `redirects` |
| robots.txt | `app/robots.test.ts` | lectura como un rastreador (RFC 9309): Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot y Claude-User permitidos; GPTBot, ClaudeBot, Google-Extended y CCBot bloqueados; buscar, comparar, `/ir/` y `/api/` fuera; todo bloqueado fuera de producción |
| Fuente de datos | `catalog-source.test.ts`, `example-catalog-source.test.ts` | Supabase solo con las dos variables; la fuente real sin programar falla de forma explícita; los datos de ejemplo van marcados, `noindex` y sin cifras, coherentes con la regla de precio, recuentos de filtros correctos y la redirección de ejemplo apunta a una página que existe |
| Marca | `lib/seo/brand-config.test.ts` | con otra marca en `@repo/brand`, cambian título, `og:site_name` y el JSON-LD |
| Panel | `apps/panel/src/*.test.ts` | todo a `/login` sin arrastrar la consulta, `/login` sin bucle, robots y `X-Robots-Tag: noindex, nofollow` |

### 1.3 Prioridad 3: componentes y accesibilidad básica

- `@repo/ui`: Button (tipo `button` por defecto, teclado, desactivado, `aria-pressed`), IconButton
  (nombre y `title`), Icon (decorativo oculto; con etiqueta, `img`), Chip (la X no se anuncia),
  Checkbox (etiqueta asociada, recuento 0 desactiva, radio), InlineAlert (`status` solo si `live`),
  Drawer (diálogo con nombre, foco inicial, Escape y X cierran, el foco vuelve al botón).
- Web: SaveButton (`aria-pressed` false/true, nombre con el producto, anuncio en `status`, Deshacer,
  teclado, dos corazones del mismo producto a la vez, otra pestaña, lista estropeada, almacenamiento
  lleno); PriceCheck (reloj frente a "puede haber cambiado", nota con foco y Escape); Price ("Desde",
  Amazon sin cifra, nada si no hay precio, ejemplo sin cifra); OfferTable (estados de aviso: agotado,
  sin precio en nuestra web, sin comprobar recientemente; "Ahora no está disponible"; enlaces `/ir/`
  con `rel="sponsored nofollow"`; ejemplo con botones desactivados); Breadcrumbs (`nav` con nombre,
  `ol`, `aria-current` solo en listados); carrusel (avance cada 5 s, Pausar/Reanudar, parada con
  ratón o foco, sin avance con "reducir movimiento"); isla del listado (recorrido completo).
- Playwright + axe-core (WCAG 2.0/2.1/2.2 A y AA) en portada, listado, ficha, 404 y con el drawer de
  filtros abierto, a 375 y 1280 px; campos con etiqueta; "Saltar al contenido" como primer tabulador.
  Esto no sustituye la auditoría manual de accesibilidad del paso 13.

### 1.4 Recorridos críticos (02-ux) en el navegador

- Listado: Filtrar → Velcro → "Ver 1 bota" → URL `?cierre=velcro`, una fila, chip y foco de vuelta en
  "Filtrar (1)"; quitar el chip; URL con filtros que llega ya filtrada, con `noindex` y canonical
  limpio; Ordenar por precio con Amazon al final; estado vacío y "Quitar filtros".
- Ficha: grupos de ofertas y "Ver 3 tiendas más"; Guardar que se conserva al recargar; migas (en móvil
  solo el nivel anterior); BreadcrumbList que termina en la ficha y Product sin ofertas de ejemplo.
- Rutas: `/botas-de-futbol/nino/` → 308; 404 de ruta y de ficha; barra final; `/es/`; robots.txt y
  `noindex` fuera de producción; sin errores de consola ni desbordamiento horizontal.
- Cabecera en móvil: Menú y Buscar en drawers, foco de vuelta al cerrar.

### 1.5 Prioridad 4: textos públicos y marca

`apps/web/src/i18n/public-text.test.ts` recorre `messages/es.json`, los datos de ejemplo que pinta la
web y la frase de Amazon, y falla si alguna frase invita a un menor a comprar o a pedirlo ("pídeselo",
"a tus padres", "que te lo compren", "cómpratelo", "compra ya", "dile a…", "tu carta a los Reyes").
Incluye un control de que la red detecta esas frases. También: el botón se llama solo "Compartir", los
textos de interfaz reciben la marca como `{brand}` y la firma es "Equipo {marca}". La lista de
expresiones es una red de seguridad, no sustituye la revisión humana de los textos. `pnpm check:brand`
sigue comprobando que el nombre no se escribe fuera de `packages/brand`.

---

## 2. Cifras

| | Número |
| --- | --- |
| Tests de Vitest | 214 en 33 archivos (todos pasan) |
| Tests de Playwright | 28 por tamaño de pantalla, 56 en total: 54 pasan, 2 se saltan a propósito (cabecera móvil en escritorio); la 404 sin `<title>` está marcada como fallo conocido |
| Comprobaciones SQL nuevas | 57 (37 en 05 y 20 en 06); en total 90 en los seis archivos |

Cobertura de Vitest (líneas): **67,5 %** en total (sentencias 67,4 %, ramas 61,8 %, funciones 62,4 %).

| Área | Líneas cubiertas |
| --- | --- |
| `apps/web/src/lib`, `proxy.ts` y `robots.ts` | 89 % |
| `apps/web/src/hooks` | 95 % |
| `packages/db` | 93 % |
| `packages/ui` | 92 % |
| Componentes de la web | 65 % |
| Páginas y layouts de `apps/web/src/app` | 14 % (se prueban con Playwright, que no cuenta en esta cifra) |
| Panel | 45 % (sus páginas son solo el esqueleto) |

No se ha fijado un mínimo de cobertura en la CI (PENDIENTES §17): hoy casi todo lo que falta son
plantillas y páginas que ya recorre Playwright.

---

## 3. Fallos encontrados en el código

| Id | Severidad | Qué pasa | Estado |
| --- | --- | --- | --- |
| F-01 | Media | Una redirección guardada con código 308 en `redirects` salía como **307 temporal** (`redirect()` en vez de `permanentRedirect()`): Google no pasaría la autoridad a la URL nueva. | **Arreglado** (trivial): la decisión está en `lib/data/redirect-action.ts`, con test; 301 y 308 salen 308. |
| F-02 | Baja | "Hace N días" contaba bloques de 24 h, no días de calendario: comprobado el 5 a las 23:00 y visto el 7 a la 1:00 decía "ayer"; del 6 a las 8:00 al 7 a las 22:00 decía "anteayer". | **Arreglado** (trivial) en `lib/format/checked-at.ts`, con tests (incluido el cambio de hora). |
| F-03 | Baja | `?cierre=velcro,velcro` contaba dos filtros ("Filtrar (2)", dos chips iguales y aviso de React por claves repetidas) y un grupo de opción única (precio máximo) aceptaba varios valores. | **Arreglado** (trivial) en `lib/listing/filter-state.ts`, con tests. |
| F-04 | Media | La página 404 **no tiene `<title>`** (axe `document-title`; WCAG 2.4.2, nivel A). | Sin arreglar. Propuesta para dev-agent: dar a `[locale]/layout.tsx` un título por defecto (`title: { default, template }` con la marca) o metadatos propios en `not-found.tsx` con "No encontramos esta página \| {marca}" y `noindex`. El test de axe de la 404 está marcado `test.fail`: cuando se arregle, avisará para quitar la marca. |
| F-05 | Media | `pages.parent_page_id` admite **ciclos** (probado: hub → subcategoría → hub se guarda sin error). Solo se impide que una página sea su propio padre. Cuando las migas se calculen por la cadena de páginas padre, un ciclo dejaría la consulta sin fin o las migas mal. | Sin arreglar. Propuesta: disparador que recorra los padres al guardar y rechace el ciclo (con límite de profundidad), y un test en `supabase/tests/`. |
| F-06 | Baja | El JSON-LD de la ficha pone `availability: InStock` también en ofertas con disponibilidad desconocida ("Disponible según la tienda"). | Sin arreglar: depende de la pregunta 1. |
| F-07 | Baja | En la ficha, el mensaje "Guardado en tu lista. Deshacer" solo lo oyen los lectores de pantalla: `SaveButton` admite `visibleMessage` (su comentario dice "mensaje visible bajo el botón (ficha)"), pero `ProductTemplate` no lo pasa. | Sin arreglar: depende de la pregunta 2. |
| F-08 | Baja | Las funciones `security definer` (`price_thresholds`, `offer_previous_low`, `deal_min_discount_pct`, `is_visible_product`) se pueden ejecutar con la clave pública (probado con `price_thresholds`), también para ofertas de productos no publicados. Exponen poco (umbrales y el precio más bajo reciente de una oferta), pero saltan los permisos por fila. | Para security-agent (paso 13). Propuesta: `revoke execute … from public, anon` en las que la web no llama directamente y comprobar que la vista sigue funcionando. |
| F-09 | Baja | La redirección antes del 404 busca la ruta sin decodificar y la página, decodificada: con caracteres especiales en la URL podrían no coincidir. | Sin arreglar (PENDIENTES §17). Propuesta: usar en los dos la misma ruta decodificada. |

Nota de proceso: mi commit `88db2b4` incluyó por error los cambios que el coordinador estaba haciendo a
la vez en `supabase/migrations/20261206000500_deal_rule.sql` y `supabase/tests/04_deal_status.sql`
(se trabaja sobre la misma copia del repositorio y usé `git add -A`). El contenido es el que el
coordinador dejó (su commit `cbb6a39` solo lleva la documentación); no se ha perdido nada, pero la
autoría de esos dos archivos queda en ese commit. Después se añadieron siempre rutas concretas.

---

## 4. Huecos de cobertura

### Alta
- **Fuente real `supabaseCatalogSource`**: sin programar. Hoy solo se prueba que falla de forma
  explícita. Riesgo: cuando se programe, las lecturas (precio "desde" de `product_price_summary`,
  permisos con la clave pública, migas por la cadena de padres, redirecciones de la tabla) no tendrán
  red. Recomendación: tests de integración contra el Postgres local de `db:check`, con el mismo seed.
- **Migas por la cadena de páginas padre**: no existe aún el código que las calcula (los datos de
  ejemplo las traen hechas). Se prueba la forma (cada nivel cuelga del anterior), no el cálculo.
  Además, F-05.

### Media
- **robots.txt de producción**: se genera al compilar con `VERCEL_ENV`; Vitest lo prueba en los dos
  modos, pero el e2e solo ve el de fuera de producción. Comprobar el archivo real en el primer
  despliegue.
- **Avisos "fallo del feed" y "talla agotada"**: están en el design system, pero aún no hay código que
  los pinte; no se pueden probar.
- **Compartir con el menú del teléfono** (`navigator.share`) y "Copiar enlace": ni jsdom ni Chromium
  de escritorio lo tienen; se prueba solo el drawer alternativo. Probarlo a mano en un móvil.
- **Plantillas y páginas** (portada, listado, ficha): solo con Playwright; en Vitest no tienen tests
  propios (por eso el 14 % de `app/`).

### Baja
- Comparación visual con el boceto (capturas de referencia): no montada; el diseño aún cambia.
- `icon.tsx`, `fonts.ts`, `tokens.ts`, `Divider`, `Tag`: sin lógica que probar.
- Panel: solo el esqueleto (proxy, robots y cabecera están probados).
- Presupuestos de peso (`check:budgets`) y rutas estáticas (`check:static`): ya los comprueba la CI;
  no se han duplicado.
- `/es/` redirige con 307 (ya en PENDIENTES §16): el test acepta 301, 307 o 308 hasta que se decida.

---

## 5. Preguntas para el usuario

**1. Precio en Google cuando la tienda no dice si hay existencias.** Algunas tiendas no indican en su
feed si el producto está disponible; en la ficha lo enseñamos como "Disponible según la tienda" y ese
precio cuenta para el "desde". En los datos que leen Google y otros buscadores (datos estructurados)
hoy se marca como "en stock", que es más de lo que sabemos.
- A) Seguir marcándolo "en stock".
- B) Dejar esas ofertas fuera de los datos estructurados (el precio se sigue viendo en la ficha).
- C) Incluirlas sin decir nada de existencias: el precio aparece en Google y no afirmamos que haya
  stock. **(Recomendada)**

**2. Mensaje al guardar en la ficha.** Al pulsar el corazón de Guardar en la ficha de un producto,
el mensaje "Guardado en tu lista. Deshacer" hoy solo lo oyen quienes usan lector de pantalla; quien
mira la pantalla solo ve el corazón relleno. En las filas de los listados se queda así a propósito
(no hay sitio).
- A) Mostrarlo también en pantalla en la ficha, bajo el corazón, como describe el design system.
  **(Recomendada)**
- B) Dejarlo como ahora: solo el corazón relleno.

**3. Tiendas que exigen refrescar el precio antes de 24 horas.** Si un programa de afiliación exige
que su precio tenga menos de, por ejemplo, 12 horas, hoy ese precio pasa directamente de "comprobado"
a "no cuenta" a las 12 horas, sin la fase intermedia de "puede haber cambiado" que tienen las demás
tiendas (aviso entre 24 horas y 7 días).
- A) Dejarlo así: pasado el límite de esa tienda, el precio deja de contar. **(Recomendada)**
- B) Avisar de "puede haber cambiado" a partir de la mitad del límite de esa tienda (6 horas en el
  ejemplo).
- C) Otra forma: dinos cuál.

**4. Migas de pan en el móvil para quien usa lector de pantalla.** En el móvil las migas muestran solo
"‹ nivel anterior" para que quepan en una línea. Hoy los demás niveles están ocultos también para los
lectores de pantalla, que solo oyen ese enlace.
- A) Dejarlo así: lo mismo para todos.
- B) Ocultar los demás niveles solo a la vista, para que el lector de pantalla oiga el camino
  completo ("Inicio / Botas de fútbol / Para niños y niñas"). No cambia nada de lo que se ve.
  **(Recomendada)**

### Respuestas del usuario (07-12-2026)

"1. c / 2. a / 3. a / 4. b"

| # | Decisión | Aplicada |
| --- | --- | --- |
| 1 | C: precio en los datos estructurados sin `availability` si la tienda no confirma existencias (en AggregateOffer, solo si todas las confirman). | `lib/seo/json-ld/product.ts` + test. |
| 2 | A: "Guardado en tu lista. Deshacer" visible en la ficha. | Nuevo átomo `SaveMessage` bajo las etiquetas (no empuja el título); de paso, el corazón guardado salía negro: el color va ahora en el icono. |
| 3 | A: pasado el límite de la tienda, el precio deja de contar. | Sin cambios. |
| 4 | B: en móvil, el lector de pantalla oye las migas completas. | `Breadcrumbs`: `sr-only` en vez de `hidden` + tests. |

Arreglados también F-04 (`<title>` en la 404) y F-05 (disparador contra ciclos en `pages`, test 07).

---

## 6. Cómo ejecutar los tests

```bash
pnpm install
pnpm test                    # Vitest: unitarios, componentes y rutas
pnpm test:coverage           # con cobertura (coverage/index.html)
pnpm build
pnpm --filter @repo/web exec playwright install chromium   # solo la primera vez
pnpm test:e2e                # Playwright + axe sobre la web compilada (puerto 3100)
DATABASE_URL=postgres://… pnpm db:check   # tests SQL (Postgres local; ver 11-dev.md §2)
```
