# Carga inicial del contenido en la base nueva (guía para el equipo)

Decisión del usuario (19-12-2026, 18-qa pregunta 2, opción A): una base de Supabase recién creada está
vacía, y sin contenido ni la web compila ni la hoja de productos carga nada ("tipo no existe"). Un comando
lleva a la base, de una vez, lo que hoy se ve en la web en local con los datos de ejemplo; después todo se
retoca con el editor del panel.

## Qué carga y qué no

Carga:
- Los tipos de producto (botas, zapatillas de fútbol sala, balones, guantes, espinilleras, camisetas,
  pizarras, porterías, conos, juegos, silbatos, bufandas, bolsas, calendarios) y los filtros de las
  botas (tipo de campo, cierre, para quién).
- Las categorías (botas, botas de niño, de mujer, por campo…, balones por talla, etc.).
- Las páginas: portada (con "Cómo elegimos"), índice de guías, asistente "Encuentra tu bota", las guías,
  los hubs y sus subcategorías, las tres entradas de la portada, las listas ("por menos de 30 €"…) y las
  páginas de regalos, y "Cómo elegimos", "Afiliación" y "Autenticidad de camisetas".
- El menú, el pie, el acceso "Regalos de fútbol" del buscador y los sinónimos del buscador.

No carga:
- Productos, tiendas ni precios: los de ejemplo son inventados. Llegan con la hoja de productos.
- Las búsquedas populares (las de ejemplo no están aprobadas): las elige el equipo.
- Los enlaces a páginas que no están en la base (fichas de ejemplo, aviso legal): el comando los lista.

Todas las páginas llegan con la marca **"Ejemplo"**. La web de producción no se publica mientras quede
alguna (la compilación lo comprueba): cada página la revisa y la publica una persona en el editor.
Las listas y regalos no salen en la web hasta tener 3 productos (regla de siempre); el menú los enseña
solo entonces.

## Pasos (una sola vez)

1. Supabase: con la base creada y las migraciones aplicadas (`supabase db push`, nunca `seed.sql`).
2. La dirección de la base (`CATALOG_DATABASE_URL`) la da quien administra Supabase (Ajustes del
   proyecto → Base de datos → cadena de conexión). Nunca se escribe en el repositorio ni se pega en un
   chat.
3. En Terminal, desde la carpeta del proyecto:

   ```
   cd ~/alpie
   ```

   ```
   git pull
   ```

   ```
   pnpm install
   ```

4. Poner la dirección solo para esta ventana de Terminal (se borra al cerrarla):

   ```
   read -s CATALOG_DATABASE_URL && export CATALOG_DATABASE_URL
   ```

   Pegar la dirección y pulsar Intro (no se ve al pegarla, a propósito).

5. Comprobar sin escribir nada:

   ```
   pnpm db:seed-content --comprobar
   ```

   Dice cuántas cosas crearía y lo que no se lleva.

6. Cargar:

   ```
   pnpm db:seed-content
   ```

7. Ver el resultado en la vista previa de la web (o en local con las variables de Supabase) y, en el
   panel, Páginas: deben salir todas, con la etiqueta "Ejemplo".

## Si se lanza dos veces

No pasa nada: lo que ya existe (misma dirección de página, misma clave de tipo, mismo menú) no se toca, así
que tampoco se pierde nada de lo editado en el panel. La segunda vez dice "0 creados".

## Después

1. Editor del panel (Páginas → la página): revisar o reescribir los textos y **Publicar**. Al publicar,
   la página deja de ser "Ejemplo". Hasta los textos que ya aprobó el usuario (la portada, "Cómo
   comparamos…", sus preguntas) necesitan ese paso: es el registro de que una persona los aprobó.
2. Primera hoja de productos (Productos → Subir hoja): los tipos y categorías válidos salen en esa misma
   pantalla.

## Si algo falla

- "Falta la variable CATALOG_DATABASE_URL": repetir el paso 4.
- "La base no tiene las tablas": faltan las migraciones (paso 1).
- Cualquier otro error: no se ha escrito nada (todo va en una sola operación). Copiar el mensaje y
  pasárselo a quien lleva el código.
