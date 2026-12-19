import { useCallback, useMemo, useSyncExternalStore } from 'react';

/** Clave del almacenamiento local de "Mi lista" (en inglés, neutra, sin la marca; ARCHITECTURE.md §3). */
const STORAGE_KEY = 'my-list';
const CHANGE_EVENT = 'my-list-change';

function readRaw(): string | null {
  // null: no hay lista (o no se puede leer el almacenamiento); nunca undefined (eso es "en el servidor").
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function parse(raw: string | null): string[] {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

/** Escribe la lista entera (Deshacer y "Quitarlos de la lista" en /mi-lista/). */
export function writeSavedList(ids: readonly string[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch (error) {
    console.error('No se ha podido guardar la lista en este dispositivo', error);
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/**
 * Toda la lista guardada, en el orden en que se guardó; null antes de leer el dispositivo (en el
 * servidor y en el primer pintado), para no confundir "aún no se sabe" con "vacía".
 */
export function useSavedList(): string[] | null {
  const raw = useSyncExternalStore(subscribe, readRaw, () => undefined);
  return useMemo(() => (raw === undefined ? null : parse(raw)), [raw]);
}

/**
 * "Mi lista" guardada en el dispositivo (fase 1). Estado compartido por todos los corazones de la
 * página a través de localStorage, sin Context: cada botón lee y escribe la misma lista.
 */
export function useSavedItem(productId: string) {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  const saved = parse(raw).includes(productId);

  const setSaved = useCallback(
    (next: boolean) => {
      const list = parse(readRaw()).filter((id) => id !== productId);
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(next ? [...list, productId] : list),
        );
        window.dispatchEvent(new Event(CHANGE_EVENT));
      } catch (error) {
        console.error('No se ha podido guardar la lista en este dispositivo', error);
      }
    },
    [productId],
  );

  return [saved, setSaved] as const;
}
