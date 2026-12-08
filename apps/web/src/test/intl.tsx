// Utilidades de prueba: textos de la web (messages/es.json) y pintado de componentes de servidor.
import { render } from '@testing-library/react';
import { NextIntlClientProvider, createTranslator } from 'next-intl';
import { cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import messages from '../../messages/es.json';

export { messages };

/** Sustituto de next-intl/server para Vitest: mismos mensajes y el castellano como idioma. */
export function serverIntlMock() {
  return {
    // Como next-intl/server: el espacio de nombres solo o `{ locale, namespace }`.
    getTranslations: async (arg?: string | { namespace?: string }) =>
      createTranslator({
        locale: 'es',
        messages,
        namespace: (typeof arg === 'string' ? arg : arg?.namespace) as never,
      }),
    getLocale: async () => 'es',
    getMessages: async () => messages,
    setRequestLocale: () => {},
  };
}

type AnyComponent = (props: Record<string, unknown>) => unknown;

/**
 * Resuelve los componentes asíncronos (de servidor) de un árbol para poder pintarlo con Testing
 * Library, que solo sabe pintar componentes de cliente. Los síncronos se dejan como están (React
 * los pinta), pero se recorren sus hijos y sus props con elementos.
 */
export async function resolveServerTree(node: ReactNode): Promise<ReactNode> {
  if (Array.isArray(node)) return Promise.all(node.map(resolveServerTree));
  if (!isValidElement(node)) return node;
  const element = node as ReactElement<Record<string, unknown>>;
  if (typeof element.type === 'function' && element.type.constructor.name === 'AsyncFunction') {
    const rendered = await (element.type as AnyComponent)(element.props);
    return resolveServerTree(rendered as ReactNode);
  }
  const props: Record<string, unknown> = {};
  let changed = false;
  for (const [key, value] of Object.entries(element.props)) {
    if (key === 'children' || isValidElement(value) || Array.isArray(value)) {
      props[key] = await resolveServerTree(value as ReactNode);
      changed = true;
    }
  }
  return changed ? cloneElement(element, props) : element;
}

/** Pinta un árbol (de servidor o de cliente) con el proveedor de textos de la web. */
export async function renderWithIntl(ui: ReactNode) {
  const resolved = await resolveServerTree(ui);
  return render(
    <NextIntlClientProvider locale="es" messages={messages} timeZone="Europe/Madrid">
      {resolved}
    </NextIntlClientProvider>,
  );
}
