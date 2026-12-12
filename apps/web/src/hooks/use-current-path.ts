'use client';

import { usePathname } from 'next/navigation';
import { routing } from '@/i18n/routing';

/**
 * Ruta pública actual con barra final, comparable con los enlaces del menú ("/botas-de-futbol/ninos/").
 * usePathname da la ruta interna tras la reescritura de next-intl ("/es/botas-de-futbol/ninos"): se
 * quita el idioma por defecto y se añade la barra final.
 */
export function useCurrentPath(): string {
  const raw = usePathname();
  return `${raw.replace(new RegExp(`^/${routing.defaultLocale}(?=/|$)`), '') || '/'}/`.replace(
    /\/+$/,
    '/',
  );
}

/** "page" si el enlace es la página actual; "true" si es una sección que la contiene. */
export function currentState(pathname: string, href: string): 'page' | 'true' | undefined {
  if (pathname === href) return 'page';
  if (href !== '/' && pathname.startsWith(href)) return 'true';
  return undefined;
}
