import { useCallback, useSyncExternalStore } from 'react';

// Query string de la URL sin useSearchParams: así la página sigue siendo estática (con
// useSearchParams, Next pintaría esta parte solo en el navegador). En el servidor vale ''.
const EVENT = 'location-search-change';

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

export function useLocationSearch() {
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => '',
  );
  /** Cambia la query sin recargar ni añadir entrada al historial (Next integra replaceState). */
  const replaceSearch = useCallback((next: string) => {
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${next}${window.location.hash}`,
    );
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return [search, replaceSearch] as const;
}
