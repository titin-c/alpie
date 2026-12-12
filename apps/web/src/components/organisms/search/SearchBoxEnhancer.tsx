'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useCurrentPath } from '@/hooks/use-current-path';
import { useLocationSearch } from '@/hooks/use-location-search';

export type SearchSuggestionsConfig = {
  /** URL pública de /buscar/ (acción del formulario). */
  action: string;
  /** Dirección de las sugerencias (/api/search/{idioma}/). */
  apiUrl: string;
  /** Búsquedas populares y accesos del buscador abierto (sin escribir; 02 F6 paso 1). */
  popular: string[];
  popularIsExample: boolean;
  shortcuts: { label: string; url: string }[];
  /** dropdown: lista desplegable bajo el campo (escritorio); fixed: lista fija (drawer del móvil). */
  variant: 'dropdown' | 'fixed';
};

// Las sugerencias (búsqueda al escribir, lista y teclado) se descargan al acercarse al campo, no con
// la página. Sin ellas (o si fallan) el formulario GET sigue funcionando: Intro lleva a /buscar/?q=.
// Import dinámico a mano, sin next/dynamic ni marcado: lo mínimo en el paquete común.
const loadSuggestions = () => import('./SearchSuggestions').then((m) => m.SearchSuggestions);
type Suggestions = Awaited<ReturnType<typeof loadSuggestions>>;

/**
 * Parte de cliente del Buscador (SearchBox): no pinta nada hasta cargar las sugerencias; mantiene
 * `aria-expanded`/`aria-controls` del campo y, en /buscar/, lo rellena con lo buscado.
 */
export function SearchBoxEnhancer(props: SearchSuggestionsConfig & { inputId: string }) {
  const { inputId, action, variant } = props;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [Suggestions, setSuggestions] = useState<Suggestions | null>(null);
  const path = useCurrentPath();
  const [search] = useLocationSearch();
  const listboxId = `${inputId}-listbox`;

  useEffect(() => {
    const input = document.getElementById(inputId) as HTMLInputElement | null;
    if (!input?.form) return;
    inputRef.current = input;
    const form = input.form;
    let loading = false;
    const load = () => {
      if (loading) return;
      loading = true;
      loadSuggestions().then(
        (component) => setSuggestions(() => component),
        () => {}, // Sin red: queda el formulario normal.
      );
    };
    // Pantalla completa del móvil: la lista (búsquedas populares) se ve nada más abrir.
    if (variant === 'fixed' || document.activeElement === input) load();
    form.addEventListener('pointerenter', load);
    input.addEventListener('focus', load);
    return () => {
      form.removeEventListener('pointerenter', load);
      input.removeEventListener('focus', load);
    };
  }, [inputId, variant]);

  // En /buscar/, el campo lleva lo buscado (también al cambiar de búsqueda sin recargar).
  useEffect(() => {
    const input = inputRef.current;
    if (!input || document.activeElement === input) return;
    const onResults = path.replace(/\/$/, '') === action.replace(/\/$/, '');
    if (onResults) input.value = new URLSearchParams(search).get('q') ?? '';
  }, [path, search, action]);

  const onExpandedChange = useCallback(
    (expanded: boolean) => {
      const input = inputRef.current;
      if (!input) return;
      input.setAttribute('aria-expanded', String(expanded));
      if (expanded) input.setAttribute('aria-controls', listboxId);
      else input.removeAttribute('aria-controls');
    },
    [listboxId],
  );

  if (!Suggestions) return null;
  return (
    <Suggestions
      {...props}
      inputRef={inputRef}
      listboxId={listboxId}
      onExpandedChange={onExpandedChange}
    />
  );
}
