import { useSyncExternalStore } from 'react';

// Hora del dispositivo, fijada una vez por carga de página. En el servidor (y en la hidratación)
// vale null, para que el HTML de la caché no dependa de la hora en que se generó.
let clientNow: number | null = null;
const subscribe = () => () => {};
const getSnapshot = () => (clientNow ??= Date.now());
const getServerSnapshot = () => null;

export function useClientNow(): number | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
