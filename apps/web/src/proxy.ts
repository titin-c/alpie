import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from './i18n/routing';

const intl = createMiddleware(routing);

/** Parámetros de filtro y orden de los listados: noindex, follow (03 §7.2). La paginación no. */
const NOINDEX_PARAMS = [
  'publico',
  'superficie',
  'cierre',
  'precio',
  'marca',
  'talla',
  'orden',
  'modelo',
  'categoria',
];

/**
 * Idioma por URL y cabecera noindex (ARCHITECTURE.md §2 y §4.9). Nunca consulta la base de datos ni
 * lee el consentimiento: se ejecuta en cada petición, también en las que salen de la caché.
 */
export default function proxy(request: NextRequest) {
  const response = intl(request) ?? NextResponse.next();
  const isProduction = process.env.VERCEL_ENV === 'production';
  const hasFilter = NOINDEX_PARAMS.some((p) => request.nextUrl.searchParams.has(p));
  if (!isProduction || hasFilter) {
    response.headers.set('X-Robots-Tag', 'noindex, follow');
  }
  return response;
}

export const config = {
  // Todo salvo API, salida a tienda, favicon (/icon), archivos internos de Next.js y archivos con
  // extensión. Con barra o fin detrás, para no saltarse páginas que empiecen igual (p. ej. /irlanda/).
  matcher: ['/((?!api/|ir/|icon(?:/|$)|_next|_vercel|.*\\..*).*)'],
};
