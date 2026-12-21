# Pendientes y cosas aplazadas — Cortita y al pie

**Regla del proyecto:** todo lo que se deje "para luego", "para otra fase", "en seguimiento" o
"pendiente" se apunta aquí en el momento en que se decide, con su origen. Ningún agente puede
aplazar algo sin añadirlo a este archivo. Al hacerlo, se marca con `[x]` y la fecha.

Última actualización: 14-12-2026 (ronda 9 de dev-agent: limpieza pedida por 17-qa M4, decisiones del usuario del 14-12-2026 y sección 20). El historial de actualizaciones anteriores está en git.

## 1. Equipo: acciones fuera del código

- [ ] Alta en el IAE (Impuesto de Actividades Económicas) para poder cobrar de Amazon Afiliados, y
      crear la etiqueta de afiliado (`AMAZON_ASSOCIATE_TAG`, ver §20). La cuenta de Amazon es provisional
      hasta 3 ventas en 180 días. Origen: usuario, 14-12-2026.
- [ ] Comprobar marcas registradas "Cortita y al pie" en OEPM y EUIPO, clases 25, 28 y 35, antes
      de comprar el dominio. Hay otros usos (radio, libro, podcast, fútbol 5, tienda de camisetas).
      Origen: SEO Q1/Q2.
- [ ] Comprar cortitayalpie.com (y redirecciones: alpiefutbol.com/.es si se quieren). Titular con
      datos fiscales reales, renovación automática, privacidad whois, DNS a Vercel. Origen: traspaso.
      Nota QA paso 5: alpiefutbol era de cuando la marca era ALPIE; confirmar si sigue (QA Q3).
- [ ] Comprobar y reservar perfiles sociales "cortitayalpie" (Instagram, TikTok, YouTube,
      Pinterest, X). Origen: SEO Q3.
- [ ] Actualizar el nombre en el resumen del proyecto y el acuerdo de promotores (DEVS → Cortita
      y al pie). Origen: traspaso.
- [ ] Crear cuentas de Vercel y Supabase. Origen: traspaso.
- [ ] Alta como publisher en Awin, Tradedoubler y Webgains (cuando la web esté en vista previa
      con contenido) y solicitar los programas de cada tienda. Origen: traspaso, research P4.
- [ ] Alta en Amazon Afiliados España tras publicar. Fase manual con SiteStripe. Origen: traspaso.
- [ ] Completar aviso legal con datos del titular y verificar la frase de afiliado de Amazon.
      Origen: traspaso.
- [ ] Añadir a los textos legales que la autenticidad de los productos es responsabilidad de cada
      tienda. Origen: research validación 4.
- [ ] Revisión legal del recordatorio de cumpleaños (dato de menor). Origen: UX pregunta 8.
- [ ] Revisar las condiciones del programa de Amazon sobre cómo mostrar precios. Origen: UX A2.
- [ ] Dar de alta Search Console y Bing Webmaster (lo hace Titín, con acceso al DNS). Origen: SEO Q14.
- [ ] Conectar la app de escritorio de Claude a una sesión para revisar los resultados de Google
      España de las 20 búsquedas principales con Chrome. Hasta entonces, el mapa de palabras clave
      es provisional. Origen: SEO Q10 (opción B).
- [ ] Hacer fotos propias del material que tenga el equipo (sin menores ni datos personales).
      Origen: SEO Q8.
- [ ] 5-8 entrevistas o test rápido con familias y personas que regalan antes del diseño visual
      final. Origen: UX riesgos.

## 2. Producto: fase 2 (con tráfico y primeras ventas)

- [ ] Avisos de bajada de precio por email, sin cuenta. Origen: UX sección 9.
- [ ] Registro sin contraseña (enlace por email) y zona "Mi cuenta" (favoritos, listas, avisos).
      Origen: UX sección 9.
- [ ] Lista de regalos con cuenta y compartible. Origen: UX F2.
- [ ] Preguntas y respuestas en fichas con moderación previa. Origen: UX sección 9.
- [ ] "Más vendidos" con fuente B (clics propios) y luego C (redes). Fase 1 usa Amazon con fuente
      y fecha, o "Nuestra selección". Origen: UX pregunta 4.
- [ ] Precio de Amazon con cifra cuando haya acceso a la API (10 ventas en 30 días). Origen: UX A2.

## 3. Producto: fase 3

- [ ] Opiniones con valoración y "¿qué tal la talla?" (informar de que no se verifican, Directiva
      Ómnibus). Origen: UX sección 9.
- [ ] Recordatorio de cumpleaños (solo día y mes), tras revisión legal. Origen: UX pregunta 8.

## 4. Idiomas

- [ ] Abrir catalán/valenciano, gallego y euskera (rutas /ca/, /gl/, /eu/ ya preparadas), por
      bloques completos y con palabras clave medidas en cada idioma. Origen: research, SEO 7.
- [ ] Revisar la colección "Niña" como página propia si Search Console muestra demanda. Origen: UX
      pregunta 3.

## 5. SEO: páginas de segunda tanda (P2)

- [ ] Botas: hombre; por marca (`/botas-de-futbol/{nike, adidas, puma, new-balance, under-armour,
      joma}/`); guías de modelo con consulta (`/guias/adidas-predator/`, `nike-mercurial`,
      `nike-phantom`, `nike-tiempo`, `adidas-f50`, `adidas-copa`, `puma-future`); ofertas
      (`/botas-de-futbol/ofertas/`); más jugadores (Messi, Cristiano, Vinicius, Pedri, Haaland, Neymar,
      Griezmann).
- [ ] Secciones de catálogo (v2.1, 06-12-2026): marcas (`/nike/`, `/adidas/`, `/puma/`,
      `/new-balance/`, `/joma/`), `/ofertas/` y `/mas-vendidos/` (esta, solo con fuente válida); y
      combinaciones `/zapatillas-futbol-sala/{adidas, joma, ofertas}/`, `/guantes-de-portero/ofertas/`.
      Origen: 03-seo-strategy §3.1.1.
- [ ] Zapatillas de sala: hombre, baratas.
- [ ] Balones: personalizados, baratos.
- [ ] Guantes de portero baratos.
- [ ] Regalos: comunión, Día del Padre, hombre, por club (Atlético, Betis, Barça).
- [ ] Camisetas: por jugador, personalizadas.
- [ ] Ropa: hub, calcetines antideslizantes, medias.
- [ ] Material de entrenamiento: conos, petos, escaleras de agilidad.
- [ ] Guías: medidas de portería, balones de los Mundiales, camisetas originales y fiables, cuidar
      las botas.

Origen: SEO sección 3 (detalle de URL, palabra clave y volumen en docs/pipeline/03-seo-strategy.md).

## 6. SEO: tercera tanda (P3) y en seguimiento

- [ ] Botas de tacos de aluminio, para porteros, para pie ancho (solo con datos de horma con fuente).
- [ ] Balones de clubes (Real Madrid y otros).
- [ ] Combinaciones marca × categoría con búsqueda de rango 500, cuando tengan 6 o más productos:
      `/zapatillas-futbol-sala/puma/`, `/balones-de-futbol/{adidas, nike, puma}/`,
      `/guantes-de-portero/{adidas, nike, puma}/`, `/espinilleras/{nike, adidas}/`; y
      `/camisetas-de-futbol/ofertas/` (solo con tiendas de producto legítimo). Origen: 03 §3.1.1.
- [ ] Guantes adidas Predator ("guantes adidas predator", rango 5.000): decidir página cuando exista
      `/guantes-de-portero/adidas/`; hoy la guía de botas Predator enlaza a los guantes. Origen: 03 §13.
- [ ] Regalos para mujer.
- [ ] Bolsas para botas.
- [ ] Camisetas retro (solo con tiendas con licencia) y camisetas baratas (solo con producto
      legítimo). Nunca "réplicas". Origen: SEO Q7.
- [ ] Camisetas de club, equipaciones, "bambas" como página: en seguimiento con Search Console.
- [ ] Regalos de jugadores (Cristiano, Messi) sin producto propio claro.

## 7. Datos que faltan

- [ ] Volumen de búsquedas infantiles con "niño/niña" y por edad: Google Ads las retira. Cubrir
      con Google Trends, autocompletar y Search Console. Origen: docs/data/README.md.
- [ ] Equivalencia edad-talla con fuente (botas, guantes, espinilleras). Origen: UX.
- [ ] Qué traen los feeds (talla por oferta, gastos de envío, género, edad, plazo de entrega).
      Origen: UX, research P4.
- [ ] Cifras de mercado del research v1 (licencias, coste de equipar a un niño) sin reverificar.
      Origen: research P10.
- [ ] Fechas del Mundial femenino 2027. Origen: SEO calendario.

## 8. Usabilidad (paso 4, docs/pipeline/04-usability.md)

- [ ] Repetir una revisión corta de usabilidad sobre wireframes y UI cuando existan: el paso 4 se
      hizo sin interfaz visual (solo flujos y textos). Origen: usabilidad, sección 0.
- [ ] Ampliar el test con usuarios reales (5-8 entrevistas, ya pendiente en la sección 1) con las
      tareas de más riesgo: regalo sin saber talla (T4), asistente sin saber el campo (T5), persona
      mayor con poca soltura en el móvil (X1) y enlace recibido por WhatsApp (X4); incluir un niño
      con su familia. Origen: usabilidad, riesgos.
- [ ] "Avísame si vuelve" (stock o talla agotada, estado E5 del UX): fase 2, junto a los avisos de
      bajada de precio. Origen: UX E5, detectado sin apuntar en usabilidad.
- [ ] Medir tras el lanzamiento: peso de los navegadores integrados (WhatsApp, Instagram),
      abandono por pregunta del asistente, uso del comparador y del botón "Compartir". Origen:
      usabilidad U12, U25.
- [ ] Lista de deseos creada por el propio niño o niña ("carta a los Reyes") y compartible con su
      familia: fase 2, junto a la lista con cuenta. Origen: usabilidad X3.
- [ ] Versión ligera o estado sin conexión cuando falla la red: fase 2, según datos reales de
      rendimiento. Origen: usabilidad X2, U8.
- [ ] Comprobar en el acuerdo de Amazon Afiliados si la frase obligatoria admite plural (regla de no
      revelar cuántos somos) y si se puede indicar disponibilidad sin API. Origen: usabilidad U17,
      U24, pregunta P6. Nota QA paso 5: el singular ya está aceptado (P6); queda copiar el literal
      exacto del acuerdo de Amazon.es y la parte de disponibilidad.
- [ ] Conseguir y aprobar una fuente para la talla de balón por categoría o edad (norma de la
      federación). Origen: usabilidad U3, pregunta P5.

## 9. QA temprano (paso 5, docs/pipeline/05-qa-early.md)

Aplazados que faltaban en este archivo (detectados en el paso 5):

- [ ] Decidir la métrica principal de los tres primeros meses (clics salientes desde orgánico, clics
      orgánicos sin marca o páginas indexadas con tráfico). Origen: research P1, QA-21 (pregunta Q11).
- [ ] Decidir si habrá vídeo propio. Origen: research P8.
- [ ] Revisar a mano guías, categorías de regalo y "más vendidos" de Decathlon, El Corte Inglés y
      Sprinter (bloquean la lectura automática). Origen: research P14.
- [ ] Conseguir algún dato de venta de ropa de fútbol femenino (tiendas, clubes). Origen: research P7.
- [ ] Confirmar si el pico de mayo de "regalos de fútbol" son las comuniones (Search Console).
      Origen: research P6.
- [ ] Asistente de regalos (además del de botas): más adelante. Origen: research secciones 10 y 11.
- [ ] Comparativas "X vs Y": más adelante. Origen: research sección 7.
- [ ] Newsletter segmentada por edad de los hijos y temporada; invitación de temporada con las mismas
      reglas (fase 2). Contenido automático por temporada; inicio de sesión con Google o Apple (fase
      3). Origen: UX sección 9.1.
- [ ] Probar el carrusel de listas de productos (ItemList + Product completo) en listas "por menos de
      X €" tras revisar la documentación vigente de Google. Origen: SEO 7.6 (P2 provisional).
- [ ] Revisión de la estrategia SEO a los 3 meses de publicar (edades de regalo, "bambas",
      "espinilleras pequeñas", páginas de hombre, marcas y líneas). Origen: SEO 8.6.
- [ ] Herramienta de posiciones de pago, solo si hay presupuesto. Origen: SEO 8.3.
- [ ] En seguimiento: "botas de fútbol decathlon / sprinter" (si entran como programa de afiliación) y
      "botas de fútbol gama alta" (necesita histórico de precios y precio original en el feed).
      Origen: SEO 4.2.
- [ ] Decidir una vez si en otros idiomas se traduce el sufijo de público del slug de las fichas.
      Origen: SEO 7.5.
- [ ] Fechas límite de las páginas estacionales P2: Día del Padre (01-02-2027) y comunión
      (01-03-2027). Origen: SEO 5.3, QA-28.

Aplazados y encargos nuevos del paso 5 (con su dueño):

- [ ] Equipo: fijar la fecha límite del nombre definitivo (antes de comprar el dominio y antes de pedir
      el alta en redes y en Amazon). Origen: QA-02, pregunta Q3.
- [ ] Equipo / legal: revisión legal de comunicación con menores (ningún texto invita a menores a
      comprar ni a pedir que les compren; "carta a los Reyes" solo tras revisión) y edad mínima de 14
      años para la newsletter. Origen: QA-11, usabilidad U21.
- [ ] Equipo / legal: decidir el titular del aviso legal (persona física o sociedad), que la LSSI
      obliga a identificar. Origen: QA-24.
- [ ] Equipo: al revisar el acuerdo de Amazon, comprobar también el uso de su ranking "Los más
      vendidos" sin la API y el de imágenes de SiteStripe en tarjetas propias. Origen: QA-07, UX 9.4.
- [ ] Equipo: al solicitar cada programa de afiliación, comprobar si exige un plazo máximo de
      antigüedad del precio mostrado (si es menor de 7 días, manda el del anunciante). Origen: QA-25.
- [ ] Equipo: aprobar la tabla "tipo de campo → suelas válidas", con fuente de las marcas, para el
      asistente, el filtro de superficie y sus etiquetas. Antes del paso 11. Origen: QA-13.
- [ ] Equipo: elegir las ideas seguras de regalo (bloque "Si no sabes cuál elegir" y ruleta), unas 25,
      por edad y tramo. Antes del lanzamiento de las landings de regalo. Origen: usabilidad P7, QA-09.
- [ ] architecture-agent (paso 9): esquema de datos genérico según R-MODELO (tipos con jerarquía y
      atributos, producto → variante → oferta, claves de cruce en cascada, colecciones por reglas y
      curadas, función única de precio válido, configuración de marca). Origen: QA-04, QA-05, QA-08.
      Propuesto en el paso 9 (06-12-2026): esquema lógico en docs/pipeline/09-architecture.md §6 y
      marca en packages/brand (ARCHITECTURE.md §4.3). Se marca al validarlo el usuario.
- [ ] architecture-agent (paso 9): URLs y reglas de vistas compartidas (selección de regalos,
      resultado del asistente, comparador), `/mi-lista/` (fase 1) y `/mi-cuenta/` (fase 2). Origen:
      QA-18. Propuesto en el paso 9 (06-12-2026): ARCHITECTURE.md §5.3 (`/mi-lista/`,
      `/seleccion/?ids=`, `/encuentra-tu-bota/resultado/?…`, `/comparar/?ids=`, todas noindex). Se marca
      al validarlo.
- [x] architecture-agent (paso 9): herramienta de analítica y gestor de consentimiento de cookies.
      Origen: QA-22. Hecho el 06-12-2026: Google Analytics 4 con modo de consentimiento (respuesta C,
      ARCHITECTURE.md §4.6). Queda abierta la herramienta del banner (pregunta 1 de la segunda ronda,
      sección 14) y la revisión legal del modo avanzado (sección 14).
- [x] (06-12-2026: especificación hecha y validada, docs/pipeline/09b-panel-ux.md; integrada en
      ARCHITECTURE.md y 09-architecture.md v1.1) ux-agent o architecture-agent (según la respuesta a Q9): especificación del panel interno
      (roles, colas, estados, auditoría). Antes del paso 9. Origen: QA-12. Nota del paso 9 (06-12-2026): no se hizo antes del paso 9; cuándo
      hacerla es la pregunta 5 de docs/pipeline/09-architecture.md. Nota del 06-12-2026: el usuario
      respondió A; propuesta hecha en docs/pipeline/09b-panel-ux.md (se marca al decidir el usuario).
- [ ] testing-agent (paso 12): comprobación automática de que la marca no aparece escrita fuera de la
      configuración. Origen: QA-02 (R-MARCA punto 3).

## 10. Decisiones del paso 5 (05-12-2026)

- [ ] "Criterio de vestuario": venía del documento de traspaso, pero el equipo no sabe qué era.
      Quitado de las funcionalidades. Recuperarlo si alguien recuerda la idea. Origen: QA Q10.
- [ ] Especificación corta del panel interno (pantallas, roles, permisos) por ux-agent antes del
      paso 9. Origen: QA Q9. Propuesta en docs/pipeline/09b-panel-ux.md (06-12-2026), pendiente de las
      respuestas del usuario (sección 15).
- [ ] Páginas "más vendidas": no se publican hasta tener una fuente válida. Origen: QA Q7.
- [ ] Revisión legal (Àlex): "carta a los Reyes" y edad mínima de la newsletter. Origen: QA Q8.
- [ ] Nombre definitivo de la marca: decidir antes de comprar el dominio y pedir el alta en las
      redes de afiliación. Origen: QA Q3.

## 11. Design system (paso 6, docs/pipeline/06-design-system.md)

- [x] Ilustraciones definitivas (unos 12 iconos de tipo, 4-6 cabeceras, 5 estados vacíos y
      dibujos de guías): decidido pulir los bocetos con agentes; falta hacerlo y que una persona
      revise que son originales (sin copiar ni imitar obras de terceros). Origen: design system Q4.
      Cerrado en el design system v3.0 (06-12-2026): sin objeto, no hay ilustraciones (v2.0, pregunta 9 = B: fotos de banco).
- [x] Logo: el símbolo actual (el dibujo de la portada: balón sonriente con botas sobre fondo naranja) es provisional "por probar". Logo
      definitivo cuando el nombre sea definitivo, antes de comprar el dominio. Origen: design system
      Q7, R-MARCA.
      Cerrado en el design system v3.0 (06-12-2026): el logo es solo texto; el logo definitivo sigue el nombre definitivo (R-MARCA, apartado 1).
- [ ] Modo oscuro: fuera del lanzamiento (otra paleta, contrastes y adaptación de ilustraciones).
      Origen: design system Q6 (aprobado).
- [ ] Comprobar las fuentes elegidas con textos reales en catalán (punto volado "l·l"), gallego y
      euskera antes de abrir esos idiomas. Origen: design system 3.2.
- [ ] Componentes propios del panel interno (colas, estados de revisión, cambios con deshacer) cuando
      ux-agent entregue su especificación corta. Origen: design system 5.13, QA-12. Especificación
      entregada (06-12-2026, docs/pipeline/09b-panel-ux.md, secciones 4 y 6); pendiente de decisión.
- [ ] testing-agent (paso 12): catálogo interno de componentes (`noindex`), script de contrastes que
      recalcula los pares desde los tokens, lint que prohíbe valores fuera de tokens, capturas con
      nombre de marca corto y largo y con "reducir movimiento". Origen: design system 10.

- [x] Iconos: Phosphor en tritono por piezas (reglas en CLAUDE.md). El reparto de color se calcula
      automáticamente; revisar a mano los iconos importantes (por ejemplo el regalo) en la fase de
      ilustraciones. Origen: usuario, 05-12-2026.
      Cerrado en el design system v3.0 (06-12-2026): sin objeto, Phosphor Light sin tritono.
- [x] Comprobar en navegador real que el logo pequeño se lee a 16 px (favicon). Origen: paso 6.
      Cerrado en el design system v3.0 (06-12-2026): sin objeto; favicon = balón de Phosphor Light.
- [x] Paso 7 (accesibilidad): comprobar que el foco de una sola línea se ve bien en el botón negro
      (el borde negro crece sobre fondo blanco) y cumple WCAG 2.2 AA. Origen: usuario, 05-12-2026.
      Resuelto en v1.2 (05-12-2026): el paso 7 lo midió y el usuario eligió foco de una sola línea en
      color según contexto (verde #198443 en botones, buscador y filtros; naranja #C84A00 en
      formularios), ≥ 3:1 sobre blanco y sobre negro; aplicado en el documento y en el boceto.

- [x] Design system v2.0 «sport» (06-12-2026): respuestas del usuario a las preguntas 1-13
      (tipografía, formas, iconos, foco del botón negro, aviso de precio, bloques destacados,
      cabecera, negro #111111, sustitutos de ilustración, listado en filas o rejilla, logo y favicon,
      "Disponible" en verde, carrusel automático) y aplicarlas al boceto del paso 8.
      Origen: docs/pipeline/06-design-system.md, parte I, I.11.
      Cerrado en el design system v3.0 (06-12-2026): respondidas el 06-12-2026 y aplicadas (anexo B de 06-design-system.md).
- [ ] Elegir las fotos de banco (Unsplash, Pexels) del héroe, categorías y bloques destacados: licencia
      comercial, sin marcas visibles ni menores identificables, lo más deportivas posible; guardar autor
      y licencia de cada una. Nunca fotos de tiendas ni marcas. Origen: design system v2.0, I.5.
- [ ] Medir el velo de foto con cada foto real (texto ≥ 4,5:1 en su zona; velo mínimo 55 %).
      Origen: design system v2.0, I.3.1.
- [ ] Plus Jakarta Sans (elegida): ajustar el espacio del punto final en titulares en mayúsculas.
      Origen: design system v2.0, I.3.2.
- [x] Si se responde A a la pregunta 9 de la v2.0: esquemas de línea negra para las guías (medir el pie,
      tallas de balón). Origen: design system v2.0, I.11.
      Cerrado en el design system v3.0 (06-12-2026): sin objeto (respuesta B).
- [x] Retirados el 06-12-2026 ("borra todo lo que no sirva ya"): logo dibujado (06-logo-provisional*.svg),
      comparativa de iconos en tritono (06-iconos-comparativa.html), muestra v1.4
      (06-design-system-muestra.html), capturas sueltas de la raíz y las de las opciones del paso 8.
      Siguen en el historial de git. Los pendientes de ilustraciones y logo dibujado quedan sin objeto.
      Origen: design system v2.0, I.12.
- [ ] Margen lateral de tableta (16/24/32 px o 16/32 px): sigue sin decidir (pregunta P2 de la rama
      ds-v1.5-pop-sin-terminar). Origen: design system v1.5/v2.0, I.3.3.

- [ ] Usuario, preguntas del design system v3.0 (06-12-2026): 1) grosor máximo 600 o mantener 700
      en rótulos y énfasis; 2) quitar o mantener la tarjeta editorial y la rejilla de productos.
      Origen: docs/pipeline/06-design-system.md, sección 12.
- [ ] ui-agent: alinear el boceto 08-ui-pantallas.html con el design system v3.0 (logo del pie a 600
      y no 800; corazón con el token color-guardado; campos a 300; tamaños en rem por tokens; quitar
      tokens sobrantes; aplicar las respuestas a las preguntas 1 y 2 de la v3.0). Origen:
      06-design-system.md, sección 11.

## 12. Accesibilidad del design system (paso 7, docs/pipeline/07-accessibility-system.md)

- [x] Respuestas del usuario a Q1 (foco del botón negro), Q2 (excepción a "nada se desplaza" al
      agrandar la letra) y Q3 (foco y hueco de la ruleta). Origen: paso 7, preguntas Q1-Q3.
      Resuelto en v1.2 (05-12-2026): Q1 = C (color según contexto), Q2 = A, Q3 = A; aplicadas.
- [x] Aplicar los 4 bloqueantes antes de que ui-agent copie el boceto (o que ui-agent los aplique en su
      paso): B1 fila de producto (columna propia para Guardar, etiquetas que parten línea), B2 nombre
      accesible del logo, B3 etiqueta asociada al buscador, B4 color del placeholder (#595959).
      Origen: paso 7, sección 3.1. Resuelto en v1.2 (05-12-2026), en el boceto y en el documento;
      comprobado con Playwright a 320, 375 y 1280 px.
- [x] design-system-agent: actualizar el cuerpo de 06-design-system.md con lo vigente de los cambios
      posteriores (foco de una sola línea con box-shadow de 2 px en botones y campos; campos con borde
      negro de 2 px en píldora; iconos Phosphor; icono del botón a la derecha; tramos en píldora) y
      añadir las reglas de M1-M5 (contorno transparente para contraste alto, 4 px libres en
      contenedores con overflow, reservas con min-height en em, regiones de estado, pie de diálogos
      fuera de la zona que se desplaza). Origen: paso 7, m9 y M1-M5. Resuelto en v1.2 (05-12-2026),
      con los menores m1-m8 incluidos.
- [ ] Paso 10 (accessibility-agent [interface]): comprobar en Firefox y Safari (no disponibles en el
      paso 7) el color del placeholder, que el foco con tabulador respeta scroll-padding-bottom con la
      capa inferior, el modo de contraste alto de Windows, y recorrido con NVDA, VoiceOver y TalkBack
      (buscador combobox, asistente, ruleta, filtros, capa inferior). Origen: paso 7, "No medido".
- [ ] Al abrir catalán, gallego o euskera: comprobar palabras largas en títulos grandes a 320 px
      (overflow-wrap y hyphens con el lang correcto). Origen: paso 7, m6. La regla ya está en v1.2;
      queda la comprobación con textos reales.
- [ ] Paso 10: comprobar con lectores de pantalla el nombre del logo ("{marca}, inicio"); Chrome lo
      calcula con un espacio antes de la coma ("{marca} , inicio") por el texto oculto, sin efecto
      esperado en el control por voz. Origen: design system v1.2 (verificación de B2).
- [x] Usuario: decidir el color de la línea de foco en un campo de formulario con error (hoy naranja,
      como el resto de formularios; el paso 7, m2, sugería rojo). Origen: design system v1.2.
      Cerrado en el design system v3.0 (06-12-2026): rojo #B42318 con fondo #FBF3F2 (v1.3).

## 13. Pantallas (paso 8)

- [ ] Pantallas después de las seis primeras (portada, listado con filtros, ficha, regalos con
      ruleta, asistente, guía): buscador abierto, comparador, páginas legales, 404 y error, banner
      de cookies, newsletter. Origen: PRE del paso 8, 05-12-2026.
- [x] design-system-agent: incorporar a 06-design-system.md los componentes nuevos del paso 8
      (C-01 carrusel, C-02 drawer, C-03 modal de aviso, C-04 botón de icono con borde, C-05 entrada
      al hacer scroll) y los tokens propuestos --color-velo (negro al 60 %), --ancho-panel (440 px)
      y --ancho-aviso (480 px), si el usuario los aprueba. Origen: paso 8, docs/pipeline/08-ui.md §4.
      Cerrado en el design system v3.0 (06-12-2026): incorporados (carrusel, drawer, modal, botón de icono, entrada al hacer scroll y tokens de velo y anchos).
- [x] design-system-agent: corregir el cuerpo de 06-design-system.md donde aún dice "línea verde" o
      "foco verde" (5.0b botón, 5.5 tramos y chips, 5.6); CLAUDE.md manda foco negro en todo. Revisar
      también 5.5 (filtros en columna fija en escritorio) y 5.7 (pregunta del asistente como H1) según
      lo que decida el usuario. Origen: paso 8, 08-ui.md §6.
      Cerrado en el design system v3.0 (06-12-2026): foco negro (blanco en oscuro) en todo.
- [ ] Fase 2: ventana de aviso "el precio ha cambiado" al volver a una ficha guardada (exige guardar el
      precio visto), solo si el usuario lo pide. Origen: paso 8, pregunta 8.
- [ ] Fase 2: "Guardar" con panel para elegir entre varias listas (hoy, toque directo con "Deshacer").
      Origen: paso 8, pregunta 10.
- [x] Usuario: decidir si el panel "Compartir" de ordenador añade WhatsApp y correo además de
      "Copiar enlace". Origen: paso 8, pregunta 5.
      Cerrado en el design system v3.0 (06-12-2026): WhatsApp, Correo y Copiar enlace (paso 8 v3.2, A).
- [ ] Guía de talla de balón: la tabla de tallas por categoría queda con celdas "Pendiente" hasta
      aprobar la fuente (RFEF o federación territorial); la etiqueta "Elige según su edad" depende de
      la misma fuente. Origen: paso 8, pantalla 6.
- [ ] Asistente "Juega en varios": la sección "Para varios campos" espera la tabla campo → suela
      (QA-13). Origen: paso 8, pantalla 5.
- [x] design-system-agent: incorporar lo de la v2 del paso 8 (06-12-2026): cabecera #198443 con letra
      blanca (v3: logo sin círculo, variante "sobre verde"); bloques de color C-09 (#198443 y #C84A00 con letra
      blanca, sin tintes de sección) con alias propuestos --color-bloque-verde y --color-bloque-naranja;
      tamaños de botón C-08 (--boton-alto-s/-m/-l: 32/40/48 px, zona táctil ampliada); segmentado C-06;
      desplegable y nota emergente C-07; migas en una línea con "‹ nivel anterior"; drawer desde la
      derecha también en móvil; modales negros; carrusel único con controles de 32 px. Origen: paso 8
      v2, 08-ui.md §0 y §4.
      Cerrado en el design system v3.0 (06-12-2026): incorporado lo vigente; la cabecera verde y los bloques verde y naranja quedaron sustituidos por el rediseño sport.
- [x] ~~Usuario: si elige la opción B de la pregunta 16 del paso 8, dibujar una versión del logo pequeño
      en blanco para la cabecera verde. Origen: paso 8 v2.~~ Sustituido en la v3 (06-12-2026): el
      usuario pidió variantes del mismo logo por fondo, ya dibujadas en el boceto.
- [ ] Paso 10 (accessibility-agent [interface]): revisar con lectores de pantalla y en móvil real la
      franja de velo de 48 px que cierra los drawers, las notas emergentes ("¿Es para Reyes?",
      "Plazos y cambios"), las migas cortas ("‹ nivel anterior"), el modo "Comparar" del listado y las
      zonas táctiles ampliadas de los botones S y M. Origen: paso 8 v2.
- [x] design-system-agent: incorporar lo de la v3 del paso 8 (06-12-2026): bloques de color siempre a
      sangre con el contenido en la rejilla (16/32 px) y nunca naranja junto a verde; pie negro con foco
      naranja; token --borde-linea (2 px) para todas las líneas y sin líneas bajo los títulos ni en el
      menú; carrusel con línea vertical a la izquierda de cada elemento; logo pequeño con variantes por
      fondo (variables --logo-*, clases .logo--sobre-blanco/-naranja/-verde/-negro, trazo 3,9 unidades);
      nota C-10 (tooltip accesible) y botón de información; C-11 (lo aplicado en una línea); botones con
      el ancho de su texto en escritorio; X en lugar de "Cerrar". Origen: paso 8 v3, 08-ui.md §0 y §4.
      Cerrado en el design system v3.0 (06-12-2026): incorporado lo vigente (a sangre, pie negro con foco blanco, líneas de 1 px, carrusel, C-10, C-11, botones con ancho de texto); el logo dibujado quedó sustituido.
- [x] Logo pequeño: preparar una versión simplificada para tamaños por debajo de 16 px (favicon de
      16 × 16 y 32 × 32). A 16 px de alto se lee; más pequeño no está comprobado. Origen: paso 8 v3.
      Cerrado en el design system v3.0 (06-12-2026): sin objeto (logo de texto; favicon balón).
- [ ] Paso 10 (accessibility-agent [interface]): revisar con lectores de pantalla y en móvil real la
      nota C-10 (botones de icono e iconos de información de precio), el doble Escape (nota y luego
      drawer), la fila de chips y la línea de respuestas desplazables, y el drawer "Tus respuestas".
      Origen: paso 8 v3.
- [x] (06-12-2026: medido en 10-wpo-architecture.md §5; decisión en su pregunta 1) Formato de imagen (pregunta del usuario, 06-12-2026: "¿AVIF es mejor que WebP? Lo usa
      Decathlon"): decidir en el paso 10 (wpo-agent [architecture]) si las imágenes de los feeds se
      sirven optimizadas en AVIF con WebP/JPEG de respaldo (next/image) y qué cuesta en Vercel; las de
      Amazon se sirven desde Amazon tal cual (no se reconvierten). Origen: prueba de fotos del paso 8.
- [x] Paso 8, aclarado el 06-12-2026: Ordenar (A), pausa solo en el carrusel que se mueve solo (A),
      Compartir con icono y nombre (A), "Cambiar respuestas" por la izquierda (A). Ver 08-ui.md.
- [x] Paso 8: aviso al copiar (06-12-2026, opción A): "Enlace copiado en el portapapeles", bajo el
      campo del enlace y anunciado al lector de pantalla.
- [ ] Vista previa en Vercel (opción C elegida por el usuario el 06-12-2026): conectar el repo a
      Vercel cuando exista la web en Next.js (a partir del paso 9/11). Hasta entonces, los bocetos
      se publican como página privada en claude.ai (opción A). Origen: pregunta "¿puedo visualizar
      la web en la nube?".
- [x] Design system v1.5 (estética pop) aparcado a medias en la rama `ds-v1.5-pop-sin-terminar`
      (traslado del paso 8 interrumpido por el límite de uso). Reaprovechar su inventario de
      componentes en el design system v2 "sport". Origen: rediseño pedido por el usuario el 06-12-2026.
      Cerrado en el design system v3.0 (06-12-2026): inventario reaprovechado; la rama queda como historial.
- [ ] Fotos reales para las secciones con imagen de fondo (Unsplash/Pexels, licencia comercial, sin
      marcas): sus webs bloquean la descarga automática; hace falta una clave gratuita de su API o
      que el usuario las descargue. Mientras tanto, huecos marcados "Foto". Origen: rediseño sport.
- [ ] Fotos elegidas (Unsplash 101, 102, 103, 120, 125): antes del lanzamiento, retocar o sustituir
      las que muestran marcas o personas reconocibles (sobre todo 120, niñas y niños con logos y
      patrocinador, y 103, nombre del balón). Detalle en docs/pipeline/fotos/LEEME.md. Origen:
      selección de fotos del 06-12-2026.
- [x] Favicon: el balón de Phosphor en grosor Light, elegido por el usuario (06-12-2026). Origen: design system v2.
- [x] Usuario (paso 8 v4, 06-12-2026): bloques oscuros seguidos en la portada (temporada con foto →
      "Por tipo de producto" con foto → "Ideas por edad" en negro, y "Cómo elegimos" antes del pie
      negro). Hoy los separa un hueco blanco. A) Dejarlo así (recomendada); B) "Por tipo de
      producto" sobre blanco; C) reordenar la portada. Origen: paso 8 v4, 08-ui.md, sección v4.
      Cerrado en el design system v3.0 (06-12-2026): respondido en v4.1: "Por tipo de producto" sobre blanco.
- [x] Usuario (paso 8 v4): H1 sin título comercial y pregunta del asistente, ¿caja normal (A,
      recomendada: cumple "el H1 nunca en mayúsculas") o mayúsculas como los titulares (B)? Origen:
      paso 8 v4; contradicción interna de 06-design-system.md v2.0.
      Cerrado en el design system v3.0 (06-12-2026): respondido en v4.2: mayúsculas, como bouncewear.
- [x] Usuario (paso 8 v4): colecciones dentro de un bloque con foto o negro, ¿solo texto y flecha
      (A, recomendada) o cada una con su foto pequeña (B)? Origen: paso 8 v4.
      Cerrado en el design system v3.0 (06-12-2026): respondido en v4.2: sin imagen.
- [ ] Fotos que faltan (paso 8 v4): accesos de la portada, colecciones, opciones del asistente y guía
      de talla de balón llevan un hueco "Foto prevista: …" (lista en 08-ui.md, sección v4). Origen:
      paso 8 v4.

## 14. Arquitectura (paso 9, docs/pipeline/09-architecture.md y ARCHITECTURE.md)

- [x] Usuario: responder las preguntas 1-5 del paso 9 (nombres de tokens en inglés, dónde corre el
      importador, dirección del panel, analítica y cookies, cuándo se especifica el panel).
      Origen: paso 9, sección 9. Respondidas el 06-12-2026 e integradas en la versión 1.1.
- [x] (06-12-2026: respondidas "a" a las tres, en 09-architecture.md; integradas en ARCHITECTURE.md §4.4, §4.6 y §4.7 con la v1.4) Usuario: responder las 3 preguntas de la segunda ronda del paso 9 (herramienta del banner de
      cookies, cómo entra el agente al panel en las sesiones manuales, qué secciones fijas llevan
      candado). Origen: docs/pipeline/09-architecture.md, "Preguntas (segunda ronda)".
- [x] (06-12-2026: medido en docs/pipeline/10-wpo-architecture.md §3.1; cumple el límite comprimido, el de 50 KB sin comprimir depende de la pregunta 3 del paso 10) wpo-agent [architecture] (paso 10): verificar el presupuesto de CSS de Tailwind v4 (web ≤ 12 KB
      comprimido y ≤ 50 KB sin comprimir por página; panel ≤ 25 KB comprimido) con una prueba de peso;
      si no cumple, CSS Modules con los mismos tokens. Confirmarlo con páginas reales en el paso 16.
      Origen: PRE del paso 9 (respuesta 4 del usuario), ARCHITECTURE.md §5.2.
- [x] (06-12-2026: 10-wpo-architecture.md §2, §2.2 y §2.3: índices, tabla resumen de precio, tarea horaria de umbrales y revalidación por etiquetas) wpo-agent [architecture] (paso 10): revisar índices y consultas del esquema (09-architecture.md
      §6) y cada cuánto se regeneran las páginas en caché para que "puede haber cambiado" (24 h) y el
      JSON-LD no se queden atrás. Origen: paso 9.
- [x] (Hecho: 06 §9.2; cerrado en la ronda 9 por 17-qa M4.) design-system-agent: añadir a 06-design-system.md la tabla de equivalencias castellano ↔ inglés
      de cada token (respuesta A a la pregunta 1 del paso 9), con los espacios de nombres de Tailwind
      v4 (`--color-`, `--radius-`, `--font-`, `--text-`, `--spacing-`…; ARCHITECTURE.md §3), y el
      nombre de código de cada componente (tabla ya en ARCHITECTURE.md §3.1). Origen: PRE del paso 9
      (respuesta 5 del usuario) y pregunta 1 del paso 9.
- [ ] Newsletter: proveedor elegido, Brevo (usuario, 13-12-2026, A: gratis hasta 300 correos al día,
      servidores en la UE). Falta: que el equipo cree la cuenta y guarde la clave de la API como
      variable de entorno en Vercel (nunca en el repo ni en el chat); después programar alta con doble
      confirmación, baja en un clic y la sección de la newsletter en la política de privacidad. Valorar
      Brevo también para el resumen diario del panel. Origen: paso 9, esquema §6.4; ARCHITECTURE.md §4.5.
- [x] (06-12-2026: resuelto, hace falta Pro; ver el punto "Contratar Vercel Pro") Equipo: elegir plan de Vercel antes de crear los dos proyectos (web y panel). Según las
      condiciones de Vercel, el plan gratuito (Hobby) es para uso personal no comercial; comprobarlo,
      y también el tiempo máximo de las funciones (afecta al importador). Origen: paso 9, pregunta 2.
- [x] ~~dev-agent (paso 11), al montar el esqueleto: comprobar versión LTS de Node admitida por Vercel~~ (Node 26, usuario 07-12-2026),
      versión de Next.js (proxy.ts o middleware.ts), next/font desde packages/brand, @source de Tailwind
      sobre packages/ui y la regla de lint de solo tokens con Tailwind v4; anotar en ARCHITECTURE.md
      cualquier cambio. Origen: ARCHITECTURE.md §6.
- [ ] testing-agent (paso 12): la comprobación de marca (scripts/check-brand.mjs) busca "Cortita",
      "cortitayalpie" y "ALPIE" en todo el repositorio salvo packages/brand/ y docs/. Origen: R-MARCA,
      paso 9.
- [ ] Contratar Vercel Pro antes de publicar: el plan gratuito solo admite uso personal o no comercial
      (Términos de servicio de Vercel, comprobado el 06-12-2026). Comprobar precio actual. Origen: paso 9, P2.
- [ ] Revisión legal: ¿puede GA4 enviar sus avisos sin cookies (modo de consentimiento avanzado) a quien
      no acepta, según la AEPD? Si no, modo básico (sin datos de quien rechaza): se cambia la variable
      NEXT_PUBLIC_CONSENT_MODE a `basic`, sin tocar código (ARCHITECTURE.md §4.6). Preguntar también si
      hay que guardar prueba de cada consentimiento en el servidor. Origen: paso 9, P4.
- [ ] security-agent (paso 13): revisar las rutas de tareas programadas (CRON_SECRET), los tokens de
      vista previa (`preview_tokens` y función SQL que los comprueba), la cookie de sesión del panel
      limitada a su subdominio y la política de seguridad de contenidos con los dominios de Google
      Analytics. Origen: paso 9 v1.1, ARCHITECTURE.md §4.4-§4.6.
- [x] (06-12-2026: 10-wpo-architecture.md §4; peso de gtag.js por comprobar en el paso 16) wpo-agent (paso 10): incluir GA4 y el banner de cookies en el presupuesto de peso y comprobar
      que se cargan sin retrasar el pintado. Origen: paso 9 v1.1, ARCHITECTURE.md §4.6.
- [ ] dev-agent (paso 11): medir cuánto tarda en importarse el feed más grande; si pasa de 800 s
      (máximo del plan Pro), partirlo entre ejecuciones de la tarea programada. (06-12-2026: la
      continuación entre ejecuciones ya está diseñada en ARCHITECTURE.md §4.9; queda medir cuántas
      ejecuciones necesita y, si pasa de 4, revisar filtros y tamaño de lote.) Origen: paso 9 v1.1,
      ARCHITECTURE.md §4.5.

- [x] (06-12-2026: solo WebP; GA4 tras la primera interacción y nunca antes de terminar la carga; manda el CSS comprimido de 12 KB. Integradas en ARCHITECTURE.md §4.6, §4.9 y §5.2) Usuario: responder las 3 preguntas del paso 10 (formato de imagen AVIF/WebP, cuándo se carga
      GA4, qué límite de CSS manda para Tailwind). Origen: docs/pipeline/10-wpo-architecture.md, final.
- [x] (06-12-2026: 09-architecture.md v1.4, §6 y §13; ARCHITECTURE.md §2, §3, §4.3-§4.6, §4.9, §5.2, §5.8 y §6; incluye también `/ir/` con `after()`, consentimiento en el navegador, importador con continuación, región UE, WebP, GA4 y presupuestos) architecture-agent: añadir al esquema (09-architecture.md §6) y a ARCHITECTURE.md lo del paso 10:
      `product_queries.last_count` y `last_counted_at`, tabla `product_price_summary` (alimentada desde
      las vistas de precio válido y oferta), tarea programada horaria `api/cron/price-thresholds/`,
      redirecciones resueltas antes del 404 y no en `proxy.ts`. Origen: 10-wpo-architecture.md §2.
- [ ] dev-agent (paso 11): importador en flujo, por lotes, con continuación entre ejecuciones; índices
      de 10-wpo-architecture.md §2.3; configuración de `next/image` y `next/font` de §4; `/ir/` con
      `after()`; comprobación en CI de los presupuestos de CSS (12 KB gzip) y JS (175 KB gzip por página
      pública). Origen: 10-wpo-architecture.md §6.
- [ ] Equipo / dev-agent: crear Supabase en una región de la UE y fijar la región de las funciones de
      los dos proyectos de Vercel en la misma ciudad (nombres exactos de región por comprobar al
      crearlos). Origen: paso 10, §2.
- [ ] wpo-agent [audit] (paso 16): medir con páginas reales CSS, JS por página, peso de gtag.js,
      LCP/INP/CLS/TTFB en móvil y AVIF frente a WebP con fotos reales de feeds y con el servicio de
      imágenes de Vercel. Origen: paso 10 (no medible sin el proyecto ni sin acceso a esos dominios).
- [ ] Equipo: comprobar los precios de Vercel de optimización de imágenes y regeneración de páginas
      tras el primer mes (panel de uso). Origen: paso 10, pregunta 1.
- [ ] Comprobar en el acuerdo de Amazon Afiliados si se puede pedir un tamaño concreto de imagen en
      la URL (para no descargar fotos grandes en las filas). Origen: paso 10, §4.
- [ ] security-agent / dev-agent (paso 13): comprobar en la documentación vigente de Supabase la
      recomendación de envolver `auth.uid()` en una subconsulta en los permisos por fila. Origen: paso
      10, §2.3.
- [ ] accessibility-agent [interface] y dev-agent: decidir Radix Dialog (15 KB gzip medidos en todas
      las páginas, por el menú móvil) o `<dialog>` nativo para los drawers. Origen: paso 10, §4.
- [ ] Solo si la medición del paso 16 lo pide: columna JSON de filtros con índice GIN (listado con 3
      filtros > 100 ms) y tolerancia a erratas en la búsqueda (`pg_trgm`). Origen: paso 10, §2.

## 15. Panel interno, páginas por bloques y automatización (paso 9b, docs/pipeline/09b-panel-ux.md)

- [x] (06-12-2026: respondidas, tabla al final de 09b-panel-ux.md) Usuario: responder las preguntas 1-7 del paso 9b (autonomía del agente, páginas por semana que
      se pueden aprobar, cómo trabaja el agente, libertad de edición de las landings, dónde viven los
      posts, roles del equipo, landing de silbatos frente a la de árbitro). Origen: paso 9b, sección 12.
- [x] (06-12-2026: aplicado en 09-architecture.md v1.1 §6 y §10 y en ARCHITECTURE.md §2 y §4.3-§4.7) architecture-agent: aplicar a 09-architecture.md §6 y a ARCHITECTURE.md los cambios propuestos
      (revisiones de contenido, consultas guardadas, indexación calculada con motivo, registro de frases
      clave, enlaces entre páginas, cola única, ejecuciones del agente, bloqueos de edición, tipo de
      tienda, SKU, slugs reservados de tienda, paquete packages/agent) según las respuestas. Origen:
      paso 9b, sección 10.
- [ ] Comprobar en la documentación oficial de Google Search Central (políticas de spam, contenido
      generado a gran escala y uso de IA generativa) antes de activar la publicación de contenido
      escrito por el agente. No se pudo consultar en el paso 9b: developers.google.com no estaba
      permitido en la red de la sesión. Origen: paso 9b, 8.3.
- [ ] Comprobar el precio de la API de Claude y estimar el coste mensual del agente antes de pasarlo a
      tarea programada (la respuesta a la pregunta 3 fue B: solo sesiones manuales por ahora; esto se
      hace cuando se decida pasar a automático). Origen: paso 9b, pregunta 3.
- [ ] Comprobar qué fuentes de palabras clave se pueden leer de forma automática (autocompletar, Trends,
      Search Console) y cuáles exigen exportación manual del equipo (Keyword Planner). Origen: paso 9b,
      supuesto S2.
- [ ] design-system-agent: componentes del panel (cola, vista de revisión con diferencias, editor de
      bloques, editor de consultas con recuento en vivo, registro con deshacer, aviso de edición
      simultánea), con accesibilidad AA (A-16). Origen: paso 9b, secciones 4 y 6.
- [ ] Tienda propia (cuando se decida): carrito, pedidos, pagos, envíos, devoluciones, stock y textos
      legales de venta como módulo aparte; revisar entonces D8 de 02-ux.md (el botón no se llama
      "Comprar" porque no vendemos) y el texto de afiliación. Origen: paso 9b, sección 7.
- [ ] Medir cuánto se tarda en aprobar una página con la revisión rápida y ajustar el límite semanal del
      agente. Origen: paso 9b, pregunta 2.
- [ ] Agente de contenido: pasar de sesiones lanzadas a mano a tarea programada cuando el flujo
      funcione y se conozca el coste de la API de Claude. Origen: 09b-panel-ux, pregunta 3.
- [x] (06-12-2026: respuesta A de la segunda ronda del paso 9; integrada en ARCHITECTURE.md §4.4) Usuario: confirmar qué secciones fijas de las plantillas llevan candado (no se pueden apagar) por
      reglas SEO o legales. Planteado como pregunta 3 de la segunda ronda de
      docs/pipeline/09-architecture.md. Origen: 09b-panel-ux, respuesta a la pregunta 4.
- [x] URLs (decidido 06-12-2026: catálogo en /{categoria}/… y /producto/{slug}/; todo el contenido en
      /guias/{slug}/): aplicado el 06-12-2026 en docs/pipeline/03-seo-strategy.md v2 (§3, §6 C18, §7.1,
      §7.6, §7.7, §7.8 y tabla de cambios en §12), ARCHITECTURE.md (§2, §4.3, §4.6, §5.3, §6) y
      docs/pipeline/09-architecture.md v1.2 (§6 y §11). Origen: usuario, 06-12-2026, tras el paso 9.
- [x] Usuario: responder las preguntas U1-U6 de URLs (respondidas el 06-12-2026 en dos vueltas; aplicado
      en 03-seo-strategy v2.1, 09-architecture v1.3 y ARCHITECTURE.md) ("Preguntas (URLs)", al final de
      docs/pipeline/03-seo-strategy.md): página principal de regalos; páginas de "baratas"; "ofertas" y
      "más vendidas"; líneas de botas y balones de competición; páginas de jugador; calendario de
      adviento. Hasta entonces las tablas muestran la opción recomendada marcada [PENDIENTE Un].
      Origen: seo-agent, 06-12-2026, al aplicar la separación catálogo / contenido.
- [ ] seo-agent / dev-agent: comprobar en la documentación vigente de Google (Search Central) lo que
      03-seo-strategy §7.6 marca "por comprobar": autor como organización frente a la firma visible
      "Equipo …", marcado de variantes (ProductGroup + hasVariant) para fragmentos de producto,
      carruseles de producto en el Espacio Económico Europeo, resultado de FAQ, migas que no siguen la
      URL, tamaño mínimo del logo y cuadro de búsqueda. No se pudo abrir developers.google.com desde la
      sesión (sin acceso de red). Origen: seo-agent, 06-12-2026, datos estructurados v2.
- [ ] Revisión nativa de los prefijos de carpeta en gallego y euskera (`/gl/guias/`, `/eu/gidak/`,
      `/gl/produto/`, `/eu/produktua/`) antes de abrir cada idioma. Origen: 03-seo-strategy §7.5 v2.
- [x] ~~Si U4 = A: atributos "línea" y "competición oficial"~~: U4 no fue A. Sustituido por la tabla
      `product_models` (filtro "Modelo" no indexable y guías de modelo con consulta), 09-architecture
      v1.3. Origen: 03 U4 y segunda vuelta.
- [x] ~~Usuario: responder la pregunta T1 de URLs~~: respondida "t1 b" (06-12-2026). Aplicada en
      `supabase/migrations/20261206000500_deal_rule.sql` (vista `offer_deal_status`), con test
      `supabase/tests/04_deal_status.sql`. Mínimo 10 % y ventana de 30 días en `settings`. Origen: 03 T1.
- [x] ~~Confirmar la interpretación de T1~~: el usuario eligió el 07-12-2026 que prevalezca lo que dice
      la tienda, con filtro de seguridad (migración 000500 reescrita; test 04). Origen: 11-dev.
- [ ] dev-agent: cuando se pinten ofertas, mostrar el precio anterior siempre atribuido a la tienda
      ("Antes 60 € según Tienda X") y el % sobre ese precio (`offer_deal_status.reference_price_cents`).
      Origen: usuario, 07-12-2026.
- [ ] Textos legales: añadir "Los precios y precios anteriores los facilita cada tienda". Origen:
      usuario, 07-12-2026.
- [ ] Revisión legal: si como afiliados nos aplica la regla europea de anunciar rebajas con el precio
      más bajo de los 30 días anteriores, y qué texto acompaña al "precio anterior". Origen: 03 T1.
- [ ] dev-agent: guardar el historial de precios (`offer_price_history`) desde la primera importación,
      aunque T1 no esté respondida. Origen: 09-architecture v1.3 §6.2.
- [ ] Tener la fuente válida de "más vendidos" (orden de fuentes ya fijado en 05-qa-early, E-10 y
      QA-07) para `/mas-vendidos/` y `/guias/botas-de-futbol-mas-vendidas/`; hasta entonces no se
      publican (CLAUDE.md). Origen: 03 §3.1.1.
- [ ] ux-agent / ui-agent: encajar en la cabecera las entradas nuevas del menú "Marcas" (desplegable) y
      "Ofertas" (11 entradas en total) y el filtro "Categoría" con filtros por tipo en las secciones
      transversales. Origen: 03 §7.7 v2.1.
- [ ] seo-agent: revisar la SERP de "nike fútbol", "adidas fútbol" y "outlet fútbol" (posibles
      navegacionales) antes de redactar `/nike/`, `/adidas/` y `/ofertas/`. Origen: 03 §13.
- [ ] Revisar con el usuario el grosor de lo que no es título (antetítulo, rótulos, énfasis, precios del
      resumen): hoy todo a 600 como máximo; "600 me gusta para titulo el resto no lo se". Origen: design
      system v3.0, pregunta 1 (06-12-2026).
- [ ] Revisar con el usuario el texto de los antetítulos SEO (H1) página a página: "muchos no son
      bonitos". Origen: usuario, 06-12-2026.
- [ ] design-system-agent: llevar al 06-design-system.md la ronda del 06-12-2026 de 08-ui.md (token de
      aviso sobre negro #FF6A13, corazón con contorno negro y relleno naranja al pulsar, antetítulo 300,
      cabecera transparente en portada). Origen: 08-ui.md.
- [ ] Repasar todas las pantallas quitando textos obvios y ruido visual ("hay demasiada info"), con el
      usuario. Decidir dónde va el aviso de plazos de entrega ("¿Es para Reyes?", quitado de regalos):
      quizá en la tabla de ofertas en temporada. Origen: usuario, 06-12-2026.

- [x] (13-12-2026: hecha en el panel con datos de ejemplo, `packages/core/src/publication/amazon-disclosure.ts`; falta leer las ofertas reales al conectar Supabase) Panel, resumen diario y alertas: añadir la alerta "Hay ofertas de Amazon
      publicadas y la frase de afiliado de Amazon está desactivada" cuando haya ofertas reales de
      Amazon publicadas y `amazonAssociatesEnrolled` siga en `false` en `packages/brand/src/brand.ts`
      (misma consulta que `scripts/check-amazon-disclosure.mjs`). Mientras, avisan el registro del
      servidor de la web y la comprobación de la compilación. Origen: usuario, 12-12-2026 ("yo no me
      acordaré"), ronda 5 de 11-dev.md.
- [ ] Panel (origen de todas: 11-dev, "Panel con datos de ejemplo", 13-12-2026):
  - [x] Editor de páginas por bloques (punto 4 del encargo): hecho en la ronda 12 (lo que falta, en §22).
  - [ ] Selecciones, Palabras clave, Regalos e Importaciones: aprobados en 09b, sin programar.
  - [ ] Resto de tipos de la cola: cruces dudosos del importador, avisos de precio, ideas de regalo y
        propuestas del agente.
  - [ ] Bloqueos de edición simultánea, publicación programada y vista previa en la web.
  - [ ] Comprobaciones del registro de palabras clave (principal duplicada, slug reservado) y la
        histéresis de 30 días de indexación.
  - [ ] Correo del resumen diario por Brevo (decidido el 13-12-2026; hoy solo pantalla "Hoy").
  - [ ] Segundo factor obligatorio en el panel (usuario, 13-12-2026, opción A): correo y contraseña más código TOTP
        de una app de autenticación. Hecho en el código (ronda 8): la interfaz de acceso exige `aal2`
        (`apps/panel/src/lib/auth/supabase-auth.ts`, prueba en `supabase-auth.test.ts`). Falta:
    - [x] Lectura real de la sesión (claim `aal` con `getClaims`) y pantallas de alta del factor
          (QR, `/login/alta`) y del código tras la contraseña (`/login/codigo`): hecho en la ronda 11A
          (18-12-2026), probado con un cliente simulado. Lo que falta con la cuenta real: §21.
    - [ ] Definir y programar la recuperación si alguien pierde el dispositivo: una persona con
          Administración borra su factor (Equipo) y la persona lo vuelve a dar de alta al entrar;
          queda en el registro de cambios. Nunca códigos por correo ni desactivar el MFA a una
          persona de forma permanente. Origen: decisión del usuario, 13-12-2026.
  - [x] Conectar Supabase: `supabase-panel-source.ts` (conexión directa `CATALOG_DATABASE_URL`, solo
        servidor) y `supabase-auth.ts`; tablas `team_members`, `review_comments`, `change_log`,
        `review_queue.proposed`, `sheet_uploads`. Hecho en la ronda 11A (18-12-2026); probado contra
        Postgres en `pnpm db:check`. Queda el alta del equipo en Supabase Auth (§21).
  - [x] (13-12-2026, usuario: 1 A, 2 A y 3 A) Usuario: confirmar el límite diario (ejemplo 20), las alertas que pausan (ejemplo 10) y que
        límite y pausa solo frenan la publicación automática (preguntas 1-3 de la sección). Quedan
        20 y 10; lo aprobado por una persona no cuenta para el límite ni se frena con la pausa.
  - [x] (13-12-2026, usuario: 4 A, seguir con los componentes de la web) Usuario: ¿pantallas del panel en el boceto (design-system-agent y ui-agent) o seguir con los
        componentes de la web? (pregunta 4). El boceto no tiene pantallas del panel.
  - [ ] Unificar `DataTable` y `ExampleTag` de la web con los nuevos de @repo/ui (ver §16).
  - [ ] Móvil: el desplegable de rol de la tabla del equipo recorta el texto ("Edició").

## 16. Desarrollo: esqueleto y primeras pantallas (paso 11, docs/pipeline/11-dev.md)

- [ ] Crear el proyecto de Supabase (región UE), aplicar `supabase/migrations/` y generar
      `packages/db/src/database.types.ts` (`pnpm db:types`). Origen: paso 11, sin cuentas.
- [ ] Probar las migraciones con `supabase db reset` (Supabase CLI + Docker). En el paso 11 se
      validaron en un Postgres 16 local con `scripts/check-db.mjs` y una imitación mínima de Supabase,
      porque no había Docker. Origen: paso 11.
- [x] Programar la fuente real `supabaseCatalogSource`: hecha en la ronda 11A (18-12-2026), con la
      clave pública y RLS, probada con PostgREST en `pnpm db:check`. La etiqueta `product:{id}` sigue
      en §19 (M5). Origen: paso 11.
- [ ] Resto del esquema de 09 §6 que no entró en el paso 11: `people` ya está; faltan `preview_tokens`,
      `seo_keywords`, `page_links`, `search_synonyms`, `bestseller_rankings`, `gift_ideas`,
      `match_candidates`, equipo y revisión (`team_members`, `review_queue`, `review_comments`,
      `agent_runs`, `change_log`, `edit_locks`), `page_feedback`, `price_reports` (`outbound_clicks`
      ya está: ronda 2, 07-12-2026). Origen: paso 11 (alcance: catálogo, ofertas, precio válido y
      páginas mínimas).
- [ ] Regla de "oferta" en `offer_deal_status`: hoy ninguna oferta es "oferta" hasta responder T1.
      Origen: paso 11 (ver la pregunta T1 en §14).
- [x] ~~Confirmar con el usuario que una oferta agotada no cuenta para el "desde"~~ (confirmado, usuario 07-12-2026, A): aunque su precio sea
      reciente (decisión provisional del paso 11 en `offer_price_status.counts`). Origen: paso 11.
- [x] ~~Filtros del listado con más de 24 productos~~ (ronda 2, 07-12-2026): la página trae los 24
      primeros y, al filtrar o pedir "Ver más", el navegador los pide a `/api/listing/…` (en caché).
      Filtros de precio máximo y de talla programados con datos de ejemplo. Origen: paso 11.
- [x] ~~Comparar (botón y bandeja), Elegir talla y esqueletos de carga~~ (ronda 2, 07-12-2026).
- [ ] Piezas sin programar del boceto: "Qué más suele hacer falta", "¿Te ha ayudado?", "¿El precio no
      coincide?", galería con varias fotos. Origen: paso 11.
- [x] ~~Salida a tienda `/ir/{oferta}/` con `after()` y `outbound_clicks`~~ (ronda 2, 07-12-2026). Las
      ofertas de ejemplo siguen sin enlace (botones desactivados). Origen: paso 11.
- [x] ~~Pantalla del comparador (`/comparar/?ids=`)~~: diseñada por ui-agent (07-12-2026), pantalla 7 del
      boceto y sección "Comparador" de 08-ui.md. Origen: ronda 2, pregunta 3 de 11-dev.md.
- [x] ~~dev-agent: programar el comparador según la pantalla 7 del boceto y quitar "El comparador estará
      disponible muy pronto" de la bandeja; `scroll-padding-top` igual al alto de la fila de nombres fija.~~
      Hecho en la ronda 5 de 11-dev.md (12-12-2026). Origen: 08-ui "Comparador" (07-12-2026).
- [x] ~~Datos: marcar como comparables (`comparable = true`) los atributos de botas `audience`, `surface` y
      `closure`~~: hecho en `supabase/seed.sql` (ronda 5). Origen: 08-ui "Comparador".
- [x] ~~design-system-agent: dar de alta en 06 la tabla del comparador, el ancho de columna de 280 px y el
      icono "plus"~~: alta en 06 §7.6 (ronda 5). Origen: 08-ui "Comparador".
- [x] ~~Comparador: orden de las filas de atributos~~: el del `sort_order` del seed (usuario,
      12-12-2026, ronda 5, A). Origen: ronda 5 de 11-dev.md.
- [x] Comparador con la fuente Supabase: `getComparePage` hecho en la ronda 11A. Origen: ronda 5 de 11-dev.md.
- [x] ~~Usuario: preguntas 1 a 3 del comparador~~: respondidas (08-12-2026): 1 A, 2 A, 3 A (08-ui). Origen: ui-agent.
- [ ] Comparador sin ningún producto válido (enlace roto): sin diseñar; provisional (programado en la
      ronda 5), título "Comparar", "No hemos podido cargar la comparación." y enlace a Inicio. Diseño
      definitivo: ui-agent. Origen: 08-ui "Comparador".
- [x] ~~Paginación rastreable del listado~~ (ronda 3, 07-12-2026): `/{categoria}/pagina/{n}/` estática,
      canonical a sí misma, title " – página N", enlaces "Página 1 · Página 2", 308 de la página 1 y 404
      fuera de rango; `pagina` reservado en `reserved_slugs`. Origen: ronda 2, pregunta 1 de 11-dev.md.
- [x] ~~Paginación: con muchas páginas, el pie enlaza todas~~ (usuario, pregunta 1 de la ronda 3: B;
      programado en la ronda 4, 12-12-2026): primera, última y vecinas de la actual con "…". Origen: ronda 3.
- [x] ~~Paginación: en la página 2 y siguientes se repiten Respuesta corta, "También te puede servir",
      preguntas frecuentes y su `FAQPage`~~ (usuario, pregunta 2 de la ronda 3: A; ronda 4): solo en
      la página 1. Origen: ronda 3.
- [ ] Paginación con Supabase: `queryCatalogListing` en SQL (ya pendiente) y que `listPrebuiltCatalogPaths`
      y la revalidación (`listing`) cubran las páginas numeradas; una categoría que encoge deja sus
      páginas sobrantes en 404 (correcto) tras revalidar. Origen: ronda 3.
- [ ] Paginación: `/pagina/2/` de una categoría renombrada no sigue la redirección de su base (da 404;
      solo se busca la ruta exacta en `redirects`). Valorar aplicar la redirección de la base y conservar
      el número. Origen: ronda 3.
- [x] (Hecho en la ronda 6: `/sitemap.xml` y 3 hijos, sin páginas numeradas; cerrado por 17-qa M4.) Sitemap: dejar fuera las páginas numeradas (03 §7.2). Origen: ronda 3.
- [ ] Al abrir un idioma: añadir su segmento de paginación en `paginationSegment` (routing.ts) y en
      `reserved_slugs` (ámbito `*`). Origen: ronda 3.
- [ ] `queryCatalogListing` de la fuente de Supabase (filtros, orden y tanda en SQL, con
      `product_price_summary` y las tallas de `variants`). Origen: ronda 2.
- [ ] Tallas en la base de datos: `OfferView.sizes` y `ProductPageData.sizes` salen hoy de los datos de
      ejemplo; con Supabase, de `variants` + `offers.variant_id`. Origen: ronda 2.
- [ ] Texto de los pasos de "No sé su talla" y de la guía completa de talla de botas: los del boceto
      son de ejemplo; aprobarlos (equipo). Origen: ronda 2.
- [ ] `/ir/` con una oferta que ya no existe da un 404 sin página (cuerpo vacío). Valorar llevar a la
      ficha del producto o a una página "Esta oferta ya no está". Origen: ronda 2.
- [x] (Hecho en la ronda 7: `lib/analytics/events.ts`; cerrado por 17-qa M4.) Evento `outbound_click` a GA4 junto al registro de `/ir/` (ARCHITECTURE.md §4.6), cuando se
      programen el banner y GA4. Origen: ronda 2.
- [x] (Hecho: el rastreo de 17-qa da 122 páginas y 0 errores.) Páginas enlazadas que aún no existen (dan 404): guías, regalos, "Para ti", hubs que no son botas,
      buscar, asistente, legales, "Cómo elegimos". Origen: paso 11.
- [ ] Hub `/botas-de-futbol/`: usa la plantilla del listado (usuario, 07-12-2026, A) hasta que
      ui-agent diseñe la pantalla de hub. Origen: paso 11.
- [ ] Crear el proyecto en Vercel: comprobar que el ajuste "Node.js Version" del proyecto es 26.x (si
      dice otra, manda sobre `engines`). Origen: pregunta 1 de 11-dev.md (07-12-2026).
- [x] Banner de cookies propio y GA4 con `lib/analytics/events.ts` (el atributo `data-track-id` ya está
      en todos los elementos clicables con la forma `{zona}:{destino}`; se mantiene, usuario 07-12-2026). Origen: paso 11.
      Hecho en la ronda 7 (12-12-2026): GA4 solo tras aceptar y solo con `NEXT_PUBLIC_GA_MEASUREMENT_ID`.
- [x] Panel: acceso real con Supabase Auth (cookies sb-* httpOnly del propio dominio, sin `domain`),
      `team_members` y segundo factor TOTP obligatorio (aal2): hecho en la ronda 11A. Origen: paso 11.
- [ ] 410 de `redirects` desde un resolutor (Next no lo permite desde una página; hoy sale 404) y 301
      que sale como 308. Origen: ARCHITECTURE.md §6.1, punto 14.
- [x] (ronda 8, 13-12-2026: 308 en proxy.ts, 15-seo L3) `/es/` redirige a `/` con 307 (next-intl): valorar 308. Origen: paso 11.
- [ ] og:type "product" en las fichas: los metadatos de Next no lo admiten; hoy "website". Origen: paso 11.
- [ ] Región `fra1` de Vercel provisional hasta elegir la de Supabase. Origen: paso 11.
- [x] (Ronda 9, 14-12-2026: logos difuminados y cada foto marcada con `brandReview` en `credits.json`; la
      compilación de producción falla si falta. Ver §20.) Fotos de portada desde `apps/web/src/assets/photos`;
      revisar marcas antes de publicar. Origen: paso 11.
- [ ] JSON-LD: pasar el Rich Results Test y el Schema Markup Validator al tener vista previa. Origen:
      ARCHITECTURE.md §6.1, punto 10.
- [x] (Cerrado por 17-qa M4: la ficha tiene 200 KB desde la ronda 2; hoy 175,8.) CI: presupuesto de JS al límite en la ficha (174,2 de 175 KB tras Elegir talla, ronda 2); el
      listado tiene ahora 200 KB (usuario, 07-12-2026) y va por 178,2. Cada isla nueva debe medirse
      con `pnpm check:budgets`. Origen: paso 11 y ronda 2.
- [ ] Ronda 6 (12-12-2026), textos "Ejemplo" pendientes de aprobación humana (CLAUDE.md: textos en
      nombre de la marca): respuestas cortas, "Qué mirar" y preguntas frecuentes de todos los hubs y
      categorías nuevos; textos de las 11 guías (`/guias/…`; las secciones dicen "Texto de la guía
      aprobado por el equipo, con su fuente"); motivos de las ideas de regalo nuevas; "Cómo elegimos"
      (secciones "Precios que ya no cuentan" y "Quiénes somos", esta con la frase aprobada); textos de
      la ruleta y de los tramos del boceto 4, del asistente (boceto 5) y de las guías (boceto 6), que se
      usan tal cual. Listado completo en 11-dev.md, ronda 6. Origen: ronda 6.
- [ ] Ronda 6, aplazado (decidirlo o diseñarlo antes de publicar): (a) "Vista compartida" de regalos
      ("Te han compartido esta selección de 3 regalos"): necesita la página `/seleccion/` y su enlace;
      (b) ideas seguras de la ruleta: con datos reales, una marca del equipo en `gift_ideas` (en los de
      ejemplo, las ideas que no piden saber la talla); (c) ideas de regalo aprobadas por edad y tramo
      (en los de ejemplo, las mismas ideas repartidas; todas a 0 € salen en "Hasta 10 €"); (d) título
      de temporada de regalos (Navidad y Reyes de noviembre a enero) sin año: decidir si lleva año;
      (e) tabla de tallas de balón y de las demás guías: sin fuente aprobada (RFEF o territorial con
      fecha) se pinta solo la nota; (f) páginas de jugador (botas por jugador) sin fuente con fecha: la
      guía "Botas de jugadores" no enlaza a ninguno; (g) asistente: fotos de las opciones (hueco gris),
      ~~modal "¿Empezar de nuevo?"~~ (hecho en la ronda 7), botón "Ver precios" en
      cada fila del resultado y "Guardar las 4" (no programados), tabla "Para varios campos" del equipo
      para "Juega en varios"; (h) `sitemap-products-2.xml…` al pasar de 50 000 fichas; (i) diseño propio
      de hubs nuevos, páginas de entrada ("Para mi hijo o hija", "Para regalar", "Para mí") e índice
      `/guias/` (ahora con la plantilla del listado y piezas aprobadas). Origen: ronda 6, 11-dev.md.

- [ ] Ronda 7 (12-12-2026), de "Para PENDIENTES" de 08-ui ("Pantallas públicas restantes"), sin
      repetir lo ya apuntado:
      (a) Usuario: rellenar antes de publicar [Titular], [NIF], [Dirección], [Correo de contacto] y
      [Fecha] en `packages/brand/src/brand.ts` (`holder`, `legalUpdatedAt`). La compilación de
      producción (`VERCEL_ENV=production`) falla mientras quede alguno (`scripts/check-legal.mjs`).
      (b) Revisión legal: redactar aviso legal, privacidad y cookies (hoy "Relleno"), el texto del
      banner y del panel de cookies (hoy "Ejemplo" y "Relleno") y las duraciones de la tabla de cookies
      ([Duración]; `apps/web/src/lib/legal/cookie-list.ts`). La compilación de producción también falla
      mientras quede un "Relleno".
      (c) Equipo: lista definitiva de "búsquedas populares" y de sinónimos del buscador (hoy una lista
      de ejemplo marcada `isExample` en `packages/db/src/data/example-search-terms.json`, con los
      sinónimos de 02 F6 y las búsquedas del boceto §9).
      (d) Paso 10 (accessibility-agent [interface]): combobox del buscador con lectores de pantalla
      (VoiceOver y NVDA) y banner y panel de cookies con teclado. Sigue en §19 Accesibilidad (dispositivos).
      (e) Newsletter (08-ui 8 B): sin programar. Proveedor: Brevo (usuario, 13-12-2026; §14). Falta el texto legal
      de la casilla y la sección de la newsletter en la política de privacidad. Hasta entonces no se
      recoge ningún correo. Sin dibujar: `/newsletter/` (alta y baja) y confirmación de alta.
      (f) ~~Duración de la cookie `consent`~~: 6 meses (180 días), decidido por el usuario el 13-12-2026 (A).
      (g) "Afiliación" y "Autenticidad de camisetas": textos "Ejemplo" (aprobación humana) y noindex
      mientras lo sean (03 pide Afiliación indexable).
      (h) Buscador: sin "Filtrar" ni "Ordenar" en los resultados de `/buscar/` (boceto §9) y el campo
      de la portada en el móvil sigue siendo un formulario simple (sin sugerencias). Ronda siguiente.
      Origen: 08-ui y 11-dev.md, ronda 7.

## 17. Tests (paso 12, docs/pipeline/12-testing.md)

- [x] ~~F-04~~: arreglado (07-12-2026): `<title>` en `not-found.tsx`; quitado el `test.fail` de axe. Origen: paso 12.
- [x] ~~F-05~~: arreglado (07-12-2026): disparador `pages_no_parent_cycle` (migración 20261207000100) y test 07. Origen: paso 12.
- [x] ~~F-06~~: arreglado (usuario, 07-12-2026, pregunta 1: C): sin `availability` si la tienda no confirma existencias. Origen: paso 12.
- [x] ~~F-07~~: arreglado (usuario, 07-12-2026, pregunta 2: A): mensaje visible bajo las etiquetas de la ficha (`SaveMessage`), sin empujar el título. De paso: el corazón guardado salía negro en vez de naranja. Origen: paso 12.
- [x] (Resuelto por 13-security M-1: funciones en `private`, con prueba SQL; cerrado por 17-qa M4.) F-08: las funciones `security definer` (`price_thresholds`, `offer_previous_low`,
      `deal_min_discount_pct`, `is_visible_product`) se pueden ejecutar con la clave pública, también
      sobre ofertas de productos no publicados. Revisarlo en el paso 13 (security-agent). Origen: paso 12.
- [x] (Cubierto por 13-security B-1, `safeDecode`, y por la ronda 9: el proxy responde 404 a la
      codificación rota, con e2e.) F-09: la redirección antes del 404 busca la ruta sin decodificar y la
      página, decodificada. Origen: paso 12.
- [ ] Tests de la fuente real `supabaseCatalogSource` contra un Postgres local (lecturas, permisos con
      la clave pública, migas por la cadena de páginas padre, "desde" leído de product_price_summary)
      cuando se programe. Hoy solo se prueba que falla de forma explícita. Origen: paso 12.
- [ ] robots.txt de producción: hoy solo lo prueba Vitest (se genera al compilar con `VERCEL_ENV`).
      Comprobar el archivo real en el primer despliegue de producción. Origen: paso 12.
- [ ] Compartir con el menú del teléfono (`navigator.share`) y "Copiar enlace": sin prueba automática
      (jsdom y Chromium de escritorio no lo tienen). Probarlo a mano en un móvil. Origen: paso 12.
- [ ] Aviso de "fallo del feed": aún no está programado; añadir su test al programarlo ("talla
      agotada" ya está, con test: ronda 2, 07-12-2026). Origen: paso 12.
- [ ] Comparación visual con el boceto (capturas de referencia con Playwright): no se ha montado;
      valorar cuando el diseño deje de cambiar. Origen: paso 12.
- [ ] Umbral mínimo de cobertura en la CI: no se ha fijado (hoy 67 % de líneas en Vitest). Fijarlo
      cuando esté la fuente de Supabase. Origen: paso 12.
- [x] ~~Preguntas 3 y 4 de 12-testing.md~~: respondidas (07-12-2026): 3 A (sin aviso intermedio; sin
      cambios) y 4 B (migas completas para lectores de pantalla, aplicado). Origen: paso 12.
- [x] ~~Retomar (pausado el 08-12-2026): avisos opción C en el código y en 06; paginación con "…" y textos
      de la categoría solo en la página 1~~: hechos en la ronda 4 (12-12-2026; el boceto lo hace ui-agent).
- [x] Después de la ronda 4: ~~programar el comparador~~ (hecho en la ronda 5) y ~~el paso 13 (seguridad)~~ (hecho, ronda 8).
      Origen: usuario, 08-12-2026.
- [ ] testing: las pruebas e2e solo corren sobre la web compilada; un fallo que solo sale en `next dev`
      (p. ej. `t.raw` con mensajes precompilados, visto por el usuario el 08-12-2026 y ya arreglado) no
      se detecta. Añadir a la CI una pasada rápida en modo desarrollo por las páginas principales
      buscando errores de consola. Origen: usuario, 08-12-2026.

## 18. Revisión del usuario de la web en local (08-12-2026) — para el viernes

El usuario pidió no hacer nada de esto hasta el viernes. Sus palabras, resumidas por punto:
- [x] 1. ~~SEO: revisar la portada~~ (hecho en la ronda 5: principal "tiendas de fútbol online", 03 §14.4-14.8).
      Queda revisar con la misma regla el resto de páginas (03 §14.9 y abajo, "Del 03 §14.11"). Texto original: revisar la portada y darle una palabra clave principal propia que no sea de ninguna otra
      página ni categoría, aplicada en H1, H2, H3, alts, textos, FAQ, schema, meta title y description
      (regla ya en CLAUDE.md y seo-agent). Revisar con la misma regla el resto de páginas.
- [x] 2. (Hecho en la ronda 5: columna de subcategorías 2 A y dos columnas 3 C.) Listados (p. ej. botas): aside con subcategorías ("¿cómo vas a botas de mujer o de niño desde
      ahí si no hay navegación?"); en escritorio sobra espacio a la derecha: ¿dos columnas? (necesitan
      diseño: ui-agent). ~~Imágenes más grandes y filas más separadas; "Comparar" como icono bajo el
      corazón, siempre visible~~: hecho en la ronda 4 de 11-dev.md (12-12-2026).
- [x] (Hecho: créditos en el anexo del aviso legal desde la ronda 7.) 3. ~~Portada: buscador a la derecha.~~ (Hecho en la ronda 5, 4 A.) ~~Créditos de las fotos: ¿pueden ir en los textos legales en vez
      de sobre la foto?~~ Sí: Unsplash y Pexels no exigen atribución (solo la API de Unsplash, que no
      usamos). Usuario, 12-12-2026: opción A, anexo en los textos legales; quitado de las fotos.
      Queda: al crear las páginas legales, sección "Créditos de las fotografías" (foto, autor y web)
      generada desde apps/web/src/assets/photos/credits.json, enlazada desde el aviso legal. ~~Carruseles con pocos productos: que
      se repartan el ancho y desaparezcan flechas, barra, contador y pausa~~: hecho en la ronda 4.
- [x] ~~4. Dos secciones oscuras seguidas: sin margen blanco entre ellas.~~ Hecho en la ronda 4 (regla en
      el bloque; 06 §8.1, regla 2, y CLAUDE.md al día).
- [x] (Hecho: frases decididas y programadas, ronda 5.) 5. Pie: ~~letras "muy bastas" (revisar grosor); añadir línea de copyright provisional y enlaces
      a los textos legales~~ (hecho en la ronda 4: 300/500, "© {año} {marca}", Aviso legal, Privacidad y
      Cookies en `/aviso-legal/`, `/privacidad/` y `/cookies/`, rutas de 03, páginas aún sin hacer).
      ~~Queda: ¿son obligatorias las frases "Si compras desde nuestros enlaces, la tienda nos
      paga una pequeña comisión. A ti no te cuesta más." y "Como afiliado de Amazon, obtengo ingresos…"?~~
      Decidido (usuario, 12-12-2026; ronda 5 de 11-dev.md): (1) la frase general se queda en el pie y
      va también junto a los botones "Ver en la tienda" (tabla de ofertas de la ficha y comparador),
      porque la LSSI (art. 20) obliga a identificar las comunicaciones comerciales; (2) la de Amazon
      solo se muestra con el alta en Amazon Afiliados, con la bandera `amazonAssociatesEnrolled` de
      `packages/brand/src/brand.ts` (hoy `false`: aún no estamos dados de alta y la frase sería falsa;
      el acuerdo operativo del programa exige mostrarla desde el alta).
- [ ] Al darnos de alta en Amazon Afiliados, cambiar A LA VEZ los dos interruptores: (1)
      `amazonAssociatesEnrolled: true` en `packages/brand/src/brand.ts` y (2) el ajuste
      `amazon.associates_enrolled` de la base de datos (bloquea publicar ofertas reales de Amazon, también
      si se cambia la tienda; ronda 9, 17-qa M1). Ese día, comprobar la frase exacta con el acuerdo
      operativo vigente. Recordatorio automático: si hay ofertas reales de Amazon con la frase apagada,
      falla la compilación (`scripts/check-amazon-disclosure.mjs`). Origen: usuario, 12-12-2026; 13-security
      A-2; fundido aquí por 17-qa M4.
- [x] 6. (Hecho en la ronda 5: megamenú con foto 1 A y menú por niveles en el móvil; faltan fotos, abajo.) Cabecera: las categorías del menú (las de SEO) con megamenú: imagen de la categoría y
      subcategorías de productos ordenadas por tipos ("veo complicada la navegación tal cual está").
- [x] ~~7. Limpiar el comparador desde la bandeja (drawer inferior).~~ Ronda 4: "Quitar todos" con Deshacer.
- [x] ~~8. Botones de filtros aplicados más pequeños que los botones de Filtrar: respetar siempre la
      escala de importancia (si los de arriba son S, los de debajo XS o XXS). Regla general.~~ Ronda 4:
      chips S (32 px) bajo Filtrar/Ordenar M (40 px); regla 13 de 06 §8.1.
Origen: usuario, 08-12-2026, tras ver la web en local.
- [ ] Ronda 5 (12-12-2026), del 03 §14.11 (seo-agent; el punto 3, aplicar 14.4-14.8, ya está hecho):
      (a) revisar la SERP de "tiendas de fútbol online" y "tienda de fútbol" en Google España: si la primera
      página es solo mapa local o solo tiendas grandes, confirmar o cambiar la principal de la portada;
      (b) a los 3 meses de publicar, Search Console: de qué búsquedas vienen las impresiones de la portada;
      si predominan las locales o las de marca, replantear la principal; (c) corregir los H1 y titles de
      03 §14.9 en la sección 3 (y en el código cuando existan esas páginas), una vez validada la lista;
      (d) valorar como secundarias "tiendas/tienda de botas de futbol" para `/botas-de-futbol/`, "tienda de
      camisetas de futbol" para `/camisetas-de-futbol/` y "accesorios de futbol" para `/ropa-de-futbol/`,
      para que nunca acaben en la portada; (e) dejar una sola fila de `/botas-de-futbol/ofertas/` en la
      sección 3 de 03 (hoy en 3.1.1 y 3.2); (f) cambiar " | ALPIE" por la marca configurada en los
      ejemplos de title de 03 §3 y §7.4. Origen: 03 §14.11, 12-12-2026.
- [ ] Ronda 5, de 08-ui "Navegación y listado" (Para PENDIENTES): (a) seo-agent: confirmar las etiquetas
      cortas del menú y de la columna (p. ej. "Mujer" por "Botas de fútbol de mujer") y qué páginas de
      prioridad 2 se enlazan al lanzar (hoy solo se enlazan las P1); decidido (usuario, 12-12-2026, ronda 5,
      A): las confirma seo-agent antes del lanzamiento; hasta entonces, las cortas del boceto;
      (b) fotos de categoría (usuario, 12-12-2026, ronda 5, B: reintentar en otra sesión con acceso a
      Unsplash y Pexels): faltan **Fútbol sala, Balones, Guantes de portero, Espinilleras, Camisetas y
      Entrenador y árbitro**. Criterios: fotos de acción en el campo, sin marcas visibles, con mujeres y
      niñas siempre que se pueda, de Unsplash o Pexels con su página de origen comprobada, en WebP en
      `apps/web/src/assets/photos/` y con su línea en `credits.json` (foto, autor y web). En la ronda 5
      no se pudieron buscar (la consulta a esas webs quedó bloqueada en el entorno), así que salen con el
      hueco "Foto prevista";
      (c) boceto: llevar las variantes elegidas (1 A, 2 A, 3 C, 4 A) a las pantallas 1, 2 y 7 de
      `08-ui-pantallas.html` y quitar las descartadas de la sección 8 (ui-agent; no hecho en la ronda 5).
      El alta en 06 ya está hecha (§7.6) y el comentario antiguo del CSS del boceto ("13. Avisos… el resto
      de avisos, en negro") ya está corregido. Origen: 08-ui, 12-12-2026.
- [x] ~~Ronda 5: texto de "Cómo comparamos las tiendas de fútbol online" y `Organization.description`~~:
      el texto, aprobado tal cual (sin "Ejemplo"); la descripción, la misma frase que la del sitio web
      (usuario, 12-12-2026, ronda 5, B y B). Origen: 11-dev.md, ronda 5.
- [x] ~~Bandeja de comparar: cuánto dura~~: en el dispositivo, como "Mi lista" (usuario, 12-12-2026, B).
- [x] ~~Frase de afiliación en la ficha y el comparador: ¿también en el pie?~~ No: una vez por pantalla,
      junto a los botones de tienda (usuario, 12-12-2026, B). Origen: 11-dev.md, ronda 5.
- [ ] Ronda 5: dejar de usar o borrar la rama `wip/ronda5-comparador` del repositorio (copia de
      seguridad del trabajo a medias; ya está todo en main y el entorno no dejó borrarla). Origen: ronda 5.
- [ ] Ronda 4 (12-12-2026), aplazado: (a) ~~las páginas `/aviso-legal/`, `/privacidad/` y `/cookies/`
      que enlaza el pie dan 404 hasta que existan~~ (hechas en la ronda 7; la e2e recorre todos los enlaces);
      (b) el enlace "Aviso legal y privacidad" de la columna "Sobre nosotros" (datos de ejemplo) repite
      ahora la línea legal del pie: quitarlo o separarlo al cargar la navegación real; (c) el Chip va
      a 500 y 06 §7.2 dice 600 (se deja 500 por la escala de importancia; confirmar con
      design-system-agent); (d) "Al menos 3 filas visibles en la primera pantalla del móvil" (06,
      `FilaProducto`): con filas más altas se ven unas 2,5 en 375 × 812 (ya no se cumplía del todo
      antes); pregunta 3 de la ronda 4; (e) el aviso del listado sin filas de ejemplo con precio antiguo
      no se puede ver en el listado (los datos de ejemplo no lo traen). Origen: ronda 4 de 11-dev.md.
- [x] (Cerrado por 17-qa M4: los últimos commits de main, en verde.) (Probablemente resuelto por `9e72020`: en la ronda 4 los e2e pasan en local, también
      `header.spec.ts` en móvil; confirmar en la CI y cerrar.) CI en rojo desde el commit 05a19e4 (arreglo del carrusel): falla 1 prueba, `e2e/header.spec.ts`
      "cabecera (móvil) › Buscar abre un campo con etiqueta…": el clic en Buscar no responde en 30 s
      (también al reintentar). Averiguar si lo causa el cambio del carrusel o es inestable, y arreglarlo
      antes de nada. Origen: usuario, 08-12-2026 (captura de GitHub Actions).

## 19. Revisiones de la ronda 8 (13-12-2026): seguridad, accesibilidad, SEO y velocidad

Copiado de las secciones "Para PENDIENTES" de docs/pipeline/13-security.md, 14-accessibility-interface.md,
15-seo-audit.md y 16-wpo-audit.md (usuario, 13-12-2026: opción recomendada en todas). Lo arreglado en la
ronda 8 va marcado; el detalle, en docs/pipeline/11-dev.md, "Ronda 8: correcciones de las revisiones".

### Seguridad (13-security)
- [x] A-1 cabeceras y CSP en web y panel (CSP en modo informe, `/api/csp-report/`), con e2e.
- [ ] Pasar la CSP de modo informe a activa tras 1-2 semanas en la vista previa, revisando los avisos de
      `/api/csp-report/` (sobre todo los dominios de Google de GA4: con las señales de Google activadas,
      gtag.js pide también a `www.google.com` y `stats.g.doubleclick.net`). Origen: 13-security A-1,
      pregunta 3 A. Ronda 11B (18-12-2026): `frame-ancestors 'none'` y `upgrade-insecure-requests` ya van
      activos en su propia cabecera; recorrido de la web (GA4 simulado) y del panel con 0 avisos. Pendiente
      Usuario (18-12-2026, opción B): esperar 1-2 semanas de avisos reales en la vista previa, con GA4
      aceptado, y activarla después en web y panel.
- [ ] CSP del panel: si el panel pasa a hablar con Supabase desde el navegador (supabase-js en el cliente),
      añadir su dominio a `connect-src` antes de activarla. Origen: ronda 11B.
- [x] A-3 `buildCommand` en `apps/web/vercel.json`, `data-legal-pending=` en `check-legal.mjs` y segunda
      red en `PendingValue`; también `check-site-url.mjs` (15-seo A1).
- [x] A-2 ofertas reales de Amazon fuera de la web y bloqueadas en la base mientras no haya alta
      (`amazon.associates_enrolled`). El día del alta se cambian a la vez `amazonAssociatesEnrolled` de
      packages/brand/src/brand.ts y ese ajuste de la base.
- [x] M-1 funciones security definer en el esquema `private`, con prueba SQL.
- [x] M-2 `/ir/` con `Sec-Fetch-*` y `record_outbound_click` (sin `insert` directo, sin repetir la misma
      oferta en 10 s).
- [ ] M-2: límite de peticiones a `/ir/` en el cortafuegos de Vercel y clics únicos en los informes.
      Origen: 13-security M-2, pregunta 1 A.
- [x] M-3 permisos por columna; M-4 `matcher` del panel y `requireUser()` en cada página; B-2 RLS más
      estricta; B-4 CI con `contents: read`, `pnpm audit` y Dependabot; B-7 `noopener`; B-8 bandera de
      Amazon leída por línea.
- [x] B-1 `safeDecode` en las rutas. Queda: Next 16 responde 500 en texto plano antes de nuestro código
      a `/producto/%E0%A4%A/` (codificación rota); comprobar en Vercel si pasa lo mismo.
- [ ] B-3 dominios permitidos por tienda (`stores.allowed_hosts`) en el importador y en `/ir/`; B-5
      validar `^https?://` en las URL leídas de la base; B-6 límites de caché. Origen: 13-security.
- [ ] Fijar las acciones de GitHub por SHA (Dependabot las mantiene). Origen: 13-security B-4.
- [ ] Equipo, en el primer despliegue de producción: comando de compilación del proyecto de Vercel,
      si "Promote to Production" recompila, HSTS en las cabeceras reales y límites del cortafuegos del
      plan. Origen: 13-security.
- [ ] security-agent, cuando existan: `api/cron/*`, `api/revalidate`, `preview_tokens`, cookie de sesión
      del panel (con MFA, §15) y roles. Origen: 13-security §5.

### Accesibilidad (14-accessibility-interface)
- [x] B1-B4, A1, A2 y M1-M4 (foco no tapado por el banner ni la bandeja, migas con foco visible, sin
      "Deshacer" oculto en las filas, filas deslizables que siguen al foco, aviso legal a 320 px, ficha
      al 200 %, carrusel que solo anuncia lo que mueve la persona…) y sus e2e.
- [ ] b1 y b3: H1 propio para el resultado del asistente (con seo-agent). Origen: 14, b3.
- [ ] Equipo o QA con dispositivos: VoiceOver (iPhone y Mac, Safari) y NVDA (Windows) en el buscador,
      los drawers, el comparador y la ruleta; Safari y Firefox en general. Origen: 14.
- [ ] Auditar "Mi lista" cuando exista `/mi-lista/`. Origen: 14.

### SEO (15-seo-audit)
- [x] B1 `page_indexability` con una regla por fila de 03 §7.3 y tests SQL (11_indexability.sql).
- [x] B2 H1 con la principal (datos y 03 §3); B3 principal en H2 y preguntas como H3; A1 dirección de
      producción comprobada al compilar; A2 noindex por host; A3 regla C1 y solapamiento (core y panel);
      M1, M2, M4, M5, M7, M8, L1, L3, L5, L6.
- [ ] A1: sin `www` (usuario, 14-12-2026, A): `cortitayalpie.com`; `www.cortitayalpie.com` redirige con 308.
      Configurarlo en Vercel al comprar el dominio y comprobar canonical y sitemap con la forma sin www.
- [ ] M2: 20 titles sin dos puntos pasan de 60 caracteres con la marca (p. ej. "Regalos de fútbol para
      niños de 8, 9 y 10 años | Cortita y al pie", 65). Usuario, 14-12-2026, A: se aceptan; falta programar
      en el panel el aviso al guardar un title de más de 60 caracteres para acortarlo a mano. Origen: 15-seo M2.
- [ ] A3 con datos reales: aplicar `orderByLowestTier` y `listingsToDemote` en la fuente Supabase y en la
      comprobación del panel (hoy solo con los datos de ejemplo). Origen: 15-seo A3.
- [ ] B2/B3 en el panel: avisar si la principal no está en el H1, en un H2 o en alguna pregunta (03 §7.4).
- [ ] M3: imagen para compartir por tipo de página, con su título (hoy una sola con la marca, `og.png`);
      `Article.image` en el JSON-LD. Origen: 15-seo M3.
- [ ] M9: activar `hreflangAlternates` (lib/seo/hreflang.ts) al abrir `/ca/`. Origen: 15-seo M9.
- [ ] L2 excepción de filtros en 03 §7.2 y enlace "Ver la selección"; L3 mayúsculas que dan 404; L4
      JSON-LD (guías de balón como CollectionPage, `datePublished` en listas, `logo`/`sameAs`, `gtin13`).
- [ ] `private.mark_pages_with_items()` en el trabajo diario tras el importador (fecha de la última vez
      que una página de ofertas o un hub tuvo algo que listar). Origen: ronda 8, B1.
- [ ] seo-agent: robots.txt y acceso de los rastreadores al publicar; repetir la auditoría con datos
      reales antes de quitar el noindex de ejemplo y a los 3 meses con Search Console. Origen: 15-seo.

### Velocidad (16-wpo-audit)
- [x] A1 carrusel sin desplazarse al cargar; A2 primera pregunta del asistente en el HTML; A3 resumen de
      precios en una pasada (4.000 productos: 26,1 s → 0,33 s); A4 panel por páginas y recuentos; M2
      esqueleto de `/buscar/` con la altura de la pantalla; M4 búsqueda con marca, modelo y tipo, sin
      tildes, con índice GIN.
- [x] M1 (y 17-qa M3): 404 completa en el HTML, con estado 404 y noindex (ronda 11B, 18-12-2026, 077359d).
      Causa: en Next 16.5 cualquier `notFound()` lanzado al pintar una página vacía el HTML; las páginas
      devuelven `NotFoundResponse` y `notFoundMetadata`. Detalle en 11-dev.md, ronda 11B.
- [ ] M3 (usuario, pregunta 3 A): iconos de un solo grosor dentro de las islas y `getImageProps` en las
      fotos de servidor para recuperar ~10 KB en regalos (hoy 174,7 de 175 KB). Origen: 16-wpo M3.
- [ ] M5: etiquetas `product:{id}`, `query:{id}` y de página al conectar Supabase (hoy todo `listing`).
- [ ] B1-B9 de 16-wpo (HTML del megamenú, preload de miniaturas, imágenes de Amazon, caché de `/icon`,
      favicon y precompilación de mensajes del panel…). Origen: 16-wpo.
- [ ] Medir con datos reales: LCP de las páginas con carrusel, gtag.js e INP con GA4, TTFB en Vercel con
      Supabase, EXPLAIN de filtros EAV, presupuestos con imágenes reales y el panel con su fuente.
      Origen: 16-wpo "Para PENDIENTES".

## 20. Ronda 9 (14-12-2026): productos reales por hoja, Amazon primero y lo que se oculta sin precios

Decisiones del usuario del 14-12-2026 (respuestas a las preguntas 1 a 3 de 17-qa-final.md; detalle en
docs/pipeline/11-dev.md, "Ronda 9"):
- Productos reales antes de las redes, con foto, lo más automatizado posible (el equipo sube a diario
  una hoja); lo que no funcione al principio se oculta hasta estar conectado.
- Tienda inicial y fotos: Amazon Afiliados (opción A). Fotos solo por SiteStripe o su API, servidas desde
  Amazon. Sin precio hasta su API (10 ventas en 30 días): "Ver precio en Amazon", fuera de filtros y listas
  por precio. Cuenta provisional hasta 3 ventas en 180 días.
- Precios (opción A): sin precios válidos se oculta solo, por los datos, todo lo que depende del precio.
- Carga: hoja .xlsx o CSV y `pnpm load:products` (opción A del paso 17).
- Fotos con marcas: difuminar el logo.

Hecho en la ronda 9 (cerrados de "Para PENDIENTES" de 17-qa-final.md): M1 disparador en `stores` con
prueba SQL; M2 la compilación de producción falla con algo marcado "Ejemplo" (banner y panel de cookies
solo lo pintan sin texto aprobado) o con una foto sin revisión de marcas; A1 fotos revisadas y
difuminadas; B1 404 en el proxy para la codificación rota (también `/api/listing/`); B2 Ajustes del panel
con "Decidido el 13-12-2026"; B5 las e2e leen la marca de `packages/brand`; B6 aviso de title largo
también en fichas. B3/B4 ya están en CLAUDE.md (commit f353e98).

Abierto:
- [ ] Equipo: crear la etiqueta de afiliado de Amazon y ponerla en la variable `AMAZON_ASSOCIATE_TAG`
      del comando de carga (no es un secreto, pero no se inventa: sin ella, las filas de Amazon dan
      error). Origen: usuario, 14-12-2026.
- [x] Panel: botón "Subir hoja" que haga lo mismo que `pnpm load:products` (con la vista previa de
      `--comprobar`). Hecho en la ronda 11A (Productos → Subir hoja). Origen: usuario, 14-12-2026.
- [ ] Programar la carga diaria cuando haya base de datos (cron de Vercel o de Supabase, leyendo la
      hoja de una carpeta acordada) y avisar por correo (Brevo) de los errores por fila. Origen: usuario,
      14-12-2026.
- [x] Panel: leer la tabla `review_queue` (casos dudosos de la carga). Hecho en la ronda 11A, con
      aprobar, pedir cambios, descartar, editar y deshacer. Origen: ronda 9.
- [x] Fuente Supabase: `getPriceCoverage` y `priceOnlySlugs` (columna `pages.requires_prices`). Hecho
      en la ronda 11A. Origen: ronda 9.
- [x] Fuente Supabase: `offers.image_url` como imagen de la ficha y del listado (`unoptimized` para
      Amazon, en `ProductImage`). Hecho en la ronda 11A. Origen: ronda 9.
- [x] Foto 120: siguen visibles los galones de las mangas (diseño de una marca de ropa); foto 101:
      sigue el estampado de estrellas del balón de la Champions (sin logo ni texto). Cerrado: se quedan
      así (usuario, 14-12-2026, opción C); `decision` en credits.json (ronda 10, ddce86b).
- [ ] Alta en las redes de afiliación con `cortitayalpie.com` en producción (usuario, 14-12-2026, pregunta 4
      de 17-qa-final.md, opción A): publicar cuando estén los datos legales, los textos aprobados y la primera
      selección, y pedir el alta con esa dirección.
- [x] ¿Las filas de la hoja cuentan para el límite diario de 20 publicaciones automáticas? Cerrado: no
      cuentan (usuario, 14-12-2026, opción A); las pausas (a mano y con 10 alertas) se mantienen
      (ronda 10, dbdd10f).
- [x] Comparador sin precios: cerrado con una fila "Dónde comprarlo" con "Ver en Amazon" por producto
      (usuario, 14-12-2026, opción A; ronda 10, 4ba3fb9).
- [ ] Al abrir otro idioma, las 404 por idioma: la de la codificación rota (proxy → `/es/not-found-page/`) y
      la de las direcciones con extensión (`app/not-found.tsx`) usan el idioma por defecto; leer el prefijo
      de la URL cuando haya más de uno. Origen: §19 M1 y ronda 11B.
- [x] La pausa automática por alertas (10 abiertas) también frena la hoja: con la pausa, las fichas
      nuevas de la hoja quedan en borrador (usuario, 14-12-2026, opción A; ya era así). Origen: ronda 10.
- [ ] CLAUDE.md (Stack): añadir que la hoja de productos tampoco cuenta para el límite diario
      (usuario, 14-12-2026). Propuesto al coordinador en la ronda 10.

## 21. Ronda 11A (18-12-2026): conexión real a la base (web y panel) y "Subir hoja"

Hecho (detalle en docs/pipeline/11-dev.md, "Ronda 11A"): fuente Supabase de la web con la clave pública
(RLS), fuente del panel por conexión directa, entrada con contraseña y código TOTP (aal2), "Subir hoja"
con comprobación previa. El día de la cuenta solo faltan las variables (nombres en `apps/web/.env.example`
y `apps/panel/.env.example`).

Abierto:
- [ ] Con la cuenta real de Supabase (no se puede probar sin ella; hoy, con un cliente simulado):
      activar MFA TOTP en Supabase Auth; dar de alta al equipo en Auth y su fila en `team_members` (mismo
      id); recorrer entrada, alta del QR, código, salida y renovación de la sesión en el proxy; comprobar
      que `getClaims` verifica la firma con las claves del proyecto; límites de intentos de Auth.
      Origen: ronda 11A.
- [ ] Antes de producción, el equipo crea en la base las páginas que la web exige (si faltan, la
      compilación falla con `MissingContentError`): portada con "Cómo elegimos" y foto, índice de guías,
      asistente, "Cómo elegimos" y el menú (`navigation_items`). Origen: ronda 11A.
- [ ] Fuente de la web: hoy lee el catálogo entero en una instantánea por minuto (bien para cientos de
      productos). Con miles, pasar listados y fichas a consultas por página. Origen: ronda 11A.
- [ ] Fuente de la web: páginas de marca, ofertas, más vendidos y jugador sin publicar con la base (no
      hay contenido aprobado). Búsquedas populares: tabla `search_terms` vacía hasta que el equipo las
      elija. Origen: ronda 11A.
- [ ] Panel: historial de cambios de indexación para el resumen de "Hoy" (`indexingChanges` vacío) y
      candidatas de la publicación automática (las dará el importador de feeds). Origen: ronda 11A.
- [ ] Panel: deshacer una carga de hoja entera. Por ahora no (usuario, 18-12-2026, opción A): se corrige
      con otra hoja o en la cola; diseñarlo aparte más adelante. Origen: ronda 11A.
- [ ] Panel: la descripción de la ficha (`fields.description`) no tiene columna propia; corregirla en la
      cola no se guarda en la ficha. Decidir dónde vive (revisión de la ficha). Origen: ronda 11A.
- [ ] Tarea diaria que llame a `private.purge_sheet_uploads()` (borra las hojas subidas de más de 7 días).
      Origen: ronda 11A.
- [x] Respuestas del usuario (18-12-2026, recomendadas): suben hojas Administración y Edición; el panel
      habla con la base por la conexión directa de servidor (la de `pnpm load:products`); deshacer una carga
      entera, por ahora no. Origen: ronda 11A.

## 22. Ronda 12 (18/19-12-2026): editor de páginas por bloques

Origen de todo: ronda 12 de docs/pipeline/11-dev.md.
- [ ] Vista previa con el diseño de la web (enlace temporal con `draftMode`, ARCHITECTURE decisión 23),
      cuando la base esté conectada; hoy, vista previa en el panel. Pregunta 1 de la ronda 12: respuesta B
      (usuario, 19-12-2026).
- [ ] Bloqueos de edición simultánea (`edit_locks`, aviso "X está editando"); hoy se rechaza el guardado
      en conflicto. Pregunta 3 de la ronda 12: respuesta A, después del lanzamiento (usuario, 19-12-2026).
- [x] Frase principal repetida: se mantiene el bloqueo al publicar. Pregunta 2 de la ronda 12: respuesta A
      (usuario, 19-12-2026).
- [ ] Editar en el editor los bloques que hoy solo se conservan: fotos, tablas de guía (con fuente),
      enlaces a otras páginas, bloque destacado, ruleta, asistente; y el slug.
- [ ] "Nueva página" desde Páginas (09b FP2) y publicación programada.
- [ ] Recuentos y avisos al teclear (hoy al guardar; el editor no usa JavaScript en el navegador).
- [ ] Configurar en Vercel `REVALIDATE_SECRET` (web y panel, el mismo, 16+ caracteres) y `SITE_URL` en el
      panel; sin ellos la web enseña lo publicado al caducar su caché (una hora).
- [ ] Publicación pendiente en "Hoy" si la web no responde al aviso (09b §9.3; hoy solo se dice en pantalla).
- [ ] Varias instancias de la web: el aviso vacía la instantánea solo en la que lo recibe (las demás, en un
      minuto como mucho). Si molesta, usar una etiqueta de caché compartida para la instantánea.

## 23. Actualizaciones de Dependabot (usuario, 19-12-2026)

- [x] Tras la ronda 13, revisar las 9 PR de Dependabot (titin-c/alpie#1 a #9). Hecho el 19-12-2026: entran
      #1 a #4 (acciones de la CI), #6 y #7 (ESLint), #8 (@types/node 26) y #9 (@playwright/test 1.66). El
      "HTTP 503" de los registros no era un fallo: es el mensaje esperado de una prueba unitaria del listado
      ("si falla, aviso y Reintentar"). #9 cayó al bajar PostgREST (rama sin el reintento) y #5 por peso.
- [ ] next-intl 4.17 (Dependabot #5, cerrada sin aceptar): añade 0,5 KB gzip al JS común y la página de
      regalos (`/guias/regalos-de-futbol-ninos-11-y-12-anos/`) pasa de 174,7 a 175,3 KB, por encima del
      presupuesto de 175 KB. Aceptarla cuando se recorte el JS de regalos (o se decida subir su
      presupuesto). Dependabot volverá a proponerla con la próxima versión. Origen: revisión de Dependabot,
      19-12-2026.

## 24. Prelanzamiento y ronda 13 (19-12-2026)

Origen: docs/pipeline/18-qa-prelanzamiento.md y ronda 13 de docs/pipeline/11-dev.md.
- [ ] Orden de lanzamiento (18-qa, pregunta 1 A): publicar con guías y categorías, pedir el alta en Amazon
      Afiliados, al aprobarla encender los dos interruptores (brand.ts y Ajustes > Amazon Afiliados) y subir
      la primera hoja.
- [ ] Carga inicial en la base real con `pnpm db:seed-content` (docs/guia-carga-inicial.md) y revisión con
      el editor: todas las páginas entran como "Ejemplo" y noindex hasta que una persona las apruebe.
- [ ] Búsquedas populares del buscador: la carga inicial no las crea (las de ejemplo no son datos reales);
      que el equipo elija cuáles.
- [ ] Enlaces de los textos de ejemplo a fichas de producto y a /aviso-legal/ que la carga inicial no lleva
      (en la base aún no hay productos y los legales no son páginas de la base); revisarlos en el editor.
- [ ] Mi lista: "Ya no disponible" con alternativas (02-ux §7, E de la lista); hoy se avisa y se puede quitar.
- [ ] Mi lista con cuenta y compartible (fase 2, 02-ux §5).
- [x] H1 propio del resultado del asistente (18-qa M3): "Tus botas recomendadas" (usuario, 21-12-2026, A;
      ronda 14).
- [x] Entradas de la portada sin foto (18-qa M4): un icono Phosphor Light por acceso (usuario, 21-12-2026, B;
      ronda 14). Siguen con "Foto prevista" otros bloques (p. ej. "Por tipo de producto").
- [ ] Fotos de banco para las tres entradas de la portada, si algún día se quieren en lugar de los iconos.

## 25. Ronda 14 (21-12-2026): accesos al asistente

Origen: respuestas del usuario del 21-12-2026 (accesos al asistente, opción B) y ronda 14 de
docs/pipeline/11-dev.md.
- [ ] Aprobar o cambiar los textos "Ejemplo" del acceso al asistente: portada ("¿No sabes qué botas elegir?",
      "Responde 4 preguntas y te decimos cuáles van bien.", "Encuentra tu bota") y "Para mí" (en segunda
      persona). Al aprobarlos, `true` en apps/web/src/lib/content/approved-texts.ts (11-dev, ronda 14, P3).
- [ ] Confirmar el sitio del bloque en la portada (tras "Por tipo de producto") y del enlace del menú (grupo
      Guías de Botas) (11-dev, ronda 14, P1 y P2).
- [ ] Base real ya cargada antes de esta ronda: la carga inicial no pisa lo que existe, así que los bloques
      nuevos (`finder_cta` en portada, entradas y guía de primeras botas) y el enlace del menú se añadirían con
      el editor o a mano. Hoy la base real aún no existe.
