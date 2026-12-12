import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { type Answers, readAnswers } from '@/lib/boot-finder/answers';

/** Respuestas del asistente en este navegador (02-ux F5: "se guardan solo en este navegador"). */
const STORAGE_KEY = 'boot-finder';
const CHANGE_EVENT = 'boot-finder-change';

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function parse(raw: string | null): Answers {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== 'object') return {};
    const record = parsed as Record<string, unknown>;
    return readAnswers((param) => {
      const value = record[param];
      return typeof value === 'string' ? value : null;
    });
  } catch {
    return {};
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

/** Guarda las respuestas (en el formato de la URL: `quien`, `campo`…); `{}` las borra. */
export function writeFinderAnswers(query: Record<string, string>) {
  try {
    if (Object.keys(query).length === 0) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(query));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch (error) {
    console.error('No se han podido guardar las respuestas en este navegador', error);
  }
}

/**
 * Respuestas guardadas, sin setState en efectos (useSyncExternalStore; en el servidor, ninguna).
 * `ready` es falso en el HTML del servidor y en la hidratación: hasta entonces no se sabe si hay
 * respuestas guardadas.
 */
export function useFinderAnswers() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => undefined);
  const answers = useMemo(() => (raw === undefined ? {} : parse(raw)), [raw]);
  const ready = raw !== undefined;
  const save = useCallback((query: Record<string, string>) => writeFinderAnswers(query), []);
  return { answers, ready, save };
}
