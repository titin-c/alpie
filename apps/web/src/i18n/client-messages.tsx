import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import type { ReactNode } from 'react';

/**
 * Textos que necesitan los componentes de cliente en todas las páginas (el resto se queda en el
 * servidor y no viaja en el HTML).
 */
export const CLIENT_NAMESPACES = [
  'Common',
  'Price',
  'SizeKind',
  'SaveButton',
  'Error',
  'Listing',
  'Compare',
  'SharePanel',
  // Sugerencias del buscador de la cabecera (todas las páginas; ronda 7).
  'SearchBox',
] as const;

type ClientMessagesProps = {
  /** Espacios de nombres que añade esta parte de la página (p. ej. la tabla de ofertas de la ficha). */
  extra?: readonly string[];
  children: ReactNode;
};

/**
 * Proveedor de textos para las islas de cliente. En el layout, con los comunes; dentro de una página,
 * con `extra` para que solo esa página envíe sus textos (un proveedor anidado no se suma al de
 * fuera: lleva también los comunes).
 */
export async function ClientMessages({ extra = [], children }: ClientMessagesProps) {
  const [locale, messages] = await Promise.all([getLocale(), getMessages()]);
  const picked = Object.fromEntries(
    [...CLIENT_NAMESPACES, ...extra].map((ns) => [ns, (messages as Record<string, unknown>)[ns]]),
  );
  return (
    <NextIntlClientProvider locale={locale} messages={picked}>
      {children}
    </NextIntlClientProvider>
  );
}
