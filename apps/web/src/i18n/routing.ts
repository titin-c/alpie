import { defineRouting } from 'next-intl/routing';

/**
 * Idiomas y rutas públicas (ARCHITECTURE.md §5.3). Carpetas en inglés, URL en castellano.
 * Castellano en la raíz sin prefijo; /ca/, /gl/, /eu/ se añaden aquí al abrir cada idioma
 * (prefijos de contenido: guias · guies · guias · gidak; fichas: producto · producte · produto ·
 * produktua). El idioma sale solo de la URL (sin Accept-Language ni cookie; §6.13).
 */
export const routing = defineRouting({
  locales: ['es'],
  defaultLocale: 'es',
  localePrefix: 'as-needed',
  localeDetection: false,
  localeCookie: false,
  alternateLinks: false,
  pathnames: {
    '/': '/',
    '/guides': { es: '/guias' },
    '/guides/[slug]': { es: '/guias/[slug]' },
    '/product/[slug]': { es: '/producto/[slug]' },
    '/boot-finder': { es: '/encuentra-tu-bota' },
    '/search': { es: '/buscar' },
    '/[...path]': '/[...path]',
  },
});

export type AppLocale = (typeof routing.locales)[number];

/** Etiqueta de idioma completa para <html lang> y og:locale (03 §7.4). */
export const htmlLang: Record<AppLocale, string> = { es: 'es-ES' };
export const ogLocale: Record<AppLocale, string> = { es: 'es_ES' };
