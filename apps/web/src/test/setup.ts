// Preparación de las pruebas de la web (Vitest + jsdom). Se ejecuta antes de cada archivo.
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { serverIntlMock } from './intl';

// Componentes de servidor (getTranslations, getLocale): mismos textos que la web, de messages/es.json.
vi.mock('next-intl/server', () => serverIntlMock());

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
});

// jsdom no trae matchMedia (lo usa Compartir para decidir si abre el menú del teléfono).
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

// jsdom no trae ResizeObserver (lo usa la bandeja de comparar para reservar su alto abajo).
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
