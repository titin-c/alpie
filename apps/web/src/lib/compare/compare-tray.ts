/** Máximo de productos en el comparador (CLAUDE.md: hasta 3 del mismo tipo). */
export const COMPARE_MAX = 3;

/** Producto elegido para comparar: el id y su tipo (solo se comparan productos del mismo tipo). */
export type ComparedItem = { id: string; typeId: string };

/**
 * Clave de la bandeja guardada en el dispositivo (localStorage, como "Mi lista": sigue ahí otro día;
 * usuario, 12-12-2026, ronda 5, pregunta 5 B). En inglés y sin la marca (ARCHITECTURE.md §3). El
 * comparador la reescribe con lo que de verdad compara (sin ids que ya no existen ni de otro tipo) y
 * "Añadir más" la recupera en el listado (08-ui, Comparador, pregunta 1 A).
 */
const STORAGE_KEY = 'compare-tray';

const CHANGE_EVENT = 'compare-tray-change';

/** Texto guardado tal cual (instantánea estable para useSyncExternalStore). */
export function readCompareTrayRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Cambios en esta pestaña (evento propio) y en otras (evento `storage`), como "Mi lista". */
export function subscribeCompareTray(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

export function readCompareTray(): ComparedItem[] {
  return parseCompareTray(readCompareTrayRaw());
}

/**
 * Bandeja leída con tolerancia: descarta lo que no tiene la forma esperada, los repetidos y los de
 * otro tipo que el primero (solo se comparan productos del mismo tipo), y se queda con 3.
 */
export function parseCompareTray(raw: string | null): ComparedItem[] {
  try {
    const parsed: unknown = JSON.parse(raw ?? '[]');
    if (!Array.isArray(parsed)) return [];
    const items = parsed.filter(
      (v): v is ComparedItem =>
        typeof v === 'object' &&
        v !== null &&
        typeof (v as ComparedItem).id === 'string' &&
        typeof (v as ComparedItem).typeId === 'string',
    );
    const typeId = items[0]?.typeId;
    return items
      .filter((v, i) => v.typeId === typeId && items.findIndex((w) => w.id === v.id) === i)
      .slice(0, COMPARE_MAX);
  } catch {
    return [];
  }
}

export function writeCompareTray(items: ComparedItem[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, COMPARE_MAX)));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch (error) {
    // Sin almacenamiento (modo privado estricto): la comparación sigue funcionando por la URL.
    console.error('No se ha podido guardar la bandeja de comparar', error);
  }
}

/** Ids de la URL del comparador (`?ids=a,b,c`): sin vacíos ni repetidos, como mucho 3. */
export function parseCompareIds(value: string | string[] | undefined): string[] {
  const raw = Array.isArray(value) ? value.join(',') : (value ?? '');
  return [...new Set(raw.split(',').map((id) => id.trim()))]
    .filter((id) => id.length > 0 && id.length <= 64)
    .slice(0, COMPARE_MAX);
}

/**
 * Lista de la que se venía (`?desde=/botas-de-futbol/ninos/`) en segmentos, solo si es una ruta
 * interna de la web (letras, cifras y guiones); si no, null y "Añadir más" va al listado del tipo.
 */
export function parseFromPath(value: string | string[] | undefined): string[] | null {
  if (typeof value !== 'string' || !/^\/(?:[a-z0-9-]+\/)*(?:[a-z0-9-]+)?$/.test(value)) return null;
  const segments = value.split('/').filter(Boolean);
  return segments.length > 0 ? segments : null;
}
