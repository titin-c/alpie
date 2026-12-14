# Cómo cargar productos con la hoja (guía para el equipo)

Decisión del usuario (14-12-2026): mientras no haya feeds de las redes de afiliación, los productos
se cargan con una hoja de cálculo (Excel o CSV) y un comando. Primera tienda: Amazon Afiliados.

## Antes de empezar (una sola vez)

1. Plantilla: `docs/plantillas/productos-plantilla.xlsx` (o `.csv`). Cópiala, no la edites.
2. Borra las dos filas de ejemplo (todas sus celdas empiezan por "EJEMPLO"; si se te olvida, el
   comando no las carga y te avisa).
3. Hace falta la dirección de la base de datos (`CATALOG_DATABASE_URL`). Te la da quien administra
   Supabase; nunca se escribe en el repositorio ni en la hoja.
4. Para Amazon: la etiqueta de afiliado (`AMAZON_ASSOCIATE_TAG`). Aún no existe: la da Amazon al darnos
   de alta. Sin ella, pega en "enlace" el enlace de SiteStripe de cada producto.

## Qué va en cada columna

| Columna | Obligatoria | Qué poner |
| --- | --- | --- |
| tienda | Sí | `Amazon`, o una tienda que ya esté dada de alta |
| asin_o_referencia | Sí | En Amazon, el ASIN (10 letras y cifras, sale en la ficha de Amazon). En otra tienda, su referencia |
| nombre | Sí | Nombre del producto tal cual, sin opiniones ("el mejor…" manda la ficha a revisión) |
| marca, modelo | No | Del fabricante. Sin dato, vacío: nunca inventarlo |
| tipo | Sí | El tipo de producto (`bota`, `botas`…). La lista sale con `--tipos` |
| categorias | No | Direcciones de las categorías separadas por `;`; la primera es la principal (`botas-de-futbol/ninos; botas-de-futbol`) |
| colecciones | No | Selecciones hechas a mano, separadas por `;` |
| imagen_url | No | En Amazon, la dirección de la imagen de SiteStripe. Nunca descargar ni subir fotos |
| enlace | Fuera de Amazon | Enlace de afiliado `https://…`. En Amazon, vacío si está configurada la etiqueta |
| ean | No | Código de barras, si se sabe |
| disponibilidad | No | `en stock`, `agotado` o vacío (no se sabe) |
| precio | No | Solo otras tiendas, cuando nos acepten en sus redes: euros (`24,99`). En Amazon, siempre vacío |
| precio_comprobado | Si hay precio | Fecha y hora en que se miró, hora de Madrid (`14/12/2026 10:30`) |
| fuente_datos | Si hay atributos | Dirección de donde salen los datos técnicos (sin ella, no se guardan) |
| atr_… | No | Un atributo por columna (`atr_surface`: `Césped artificial (AG)` o `ag`). La lista sale con `--tipos` |

## Cada día

Desde la carpeta del proyecto (`cd ~/alpie`), con las dos variables puestas:

1. Comprobar sin guardar nada: `pnpm load:products productos.xlsx --comprobar`
2. Corregir las filas que digan "NO CARGADA" (cada error dice la columna y qué falta).
3. Cargar: `pnpm load:products productos.xlsx`

Qué hace el comando:

- Crea las fichas nuevas y actualiza las que ya cargó esta hoja. Subir la misma hoja dos veces no
  duplica nada.
- La hoja de una tienda es su lista completa: lo que deja de estar en la hoja se marca "no disponible"
  (si es más de la mitad de golpe, no lo hace y pide repetir con `--marcar-desaparecidas`).
- Ficha completa (EAN, marca, modelo, foto y precio con fecha) → publicada; si falta algo → ficha
  básica; con opiniones, datos que no cuadran o un precio que cambia más de la mitad → a la cola de
  revisión del panel. Todas sin indexar en Google hasta aprobar su texto propio.
- La hoja **no cuenta** para el límite diario de 20 publicaciones automáticas: la prepara una persona
  del equipo, y lo que aprueba una persona no cuenta (usuario, 14-12-2026). Todas sus fichas se
  publican en la misma carga, sin tope.
- Las pausas sí valen para la hoja: si la publicación está en pausa (puesta a mano en el panel, o
  automática con 10 alertas abiertas; Ajustes del panel), las fichas nuevas se quedan en borrador y
  salen en la siguiente carga cuando se quite la pausa. Los casos dudosos siguen yendo a la cola de
  revisión.
- Amazon: hasta el alta en Amazon Afiliados, sus fichas quedan en borrador (no se ven en la web).

## Ver qué tipos, atributos y categorías hay

`pnpm load:products --tipos`

## Si cambian las columnas (solo desarrollo)

`pnpm load:products --plantilla docs/plantillas` regenera la plantilla.
