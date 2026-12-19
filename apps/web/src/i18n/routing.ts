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
    '/boot-finder/result': { es: '/encuentra-tu-bota/resultado' },
    '/search': { es: '/buscar' },
    '/compare': { es: '/comparar' },
    // Mi lista (ronda 13, 18-qa P3 A): lo guardado con el corazón en este dispositivo; noindex.
    '/my-list': { es: '/mi-lista' },
    // Textos legales (ronda 7; 03 §7, "Legales"): rutas propias, contenido en messages y @repo/brand.
    '/legal-notice': { es: '/aviso-legal' },
    '/privacy': { es: '/privacidad' },
    '/cookies': { es: '/cookies' },
    '/[...path]': '/[...path]',
  },
});

export type AppLocale = (typeof routing.locales)[number];

/**
 * Segmento de la paginación de los listados por idioma (`/botas-de-futbol/pagina/2/`; 03 §7.2).
 * Reservado en `reserved_slugs` (ámbito `*`): ninguna página puede usarlo como slug.
 */
export const paginationSegment: Record<AppLocale, string> = { es: 'pagina' };

/** Etiqueta de idioma completa para <html lang> y og:locale (03 §7.4). */
export const htmlLang: Record<AppLocale, string> = { es: 'es-ES' };
export const ogLocale: Record<AppLocale, string> = { es: 'es_ES' };
