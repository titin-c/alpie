// Ids de Mi lista, sin React: los usa también la página del servidor (/mi-lista/).

/** Máximo de productos que se leen de la lista (la dirección de /mi-lista/ los lleva todos). */
export const SAVED_MAX = 60;

/**
 * Ids de `?ids=` de /mi-lista/, limpios: sin repetir, con la forma de un id y como mucho SAVED_MAX.
 */
export function parseSavedIds(value: string | string[] | undefined): string[] {
  const raw = Array.isArray(value) ? value.join(',') : (value ?? '');
  return [...new Set(raw.split(',').map((id) => id.trim()))]
    .filter((id) => /^[A-Za-z0-9-]{1,64}$/.test(id))
    .slice(0, SAVED_MAX);
}

/** id del H1 de /mi-lista/ (lo pinta el servidor; la isla le pasa el foco). */
export const MY_LIST_TITLE_ID = 'my-list-title';
