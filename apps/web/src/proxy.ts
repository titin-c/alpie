import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from './i18n/routing';

const intl = createMiddleware(routing);

/** ¿La petición llega por el dominio de producción (NEXT_PUBLIC_SITE_URL)? */
function isSiteHost(host: string | null): boolean {
  try {
    return host !== null && host === new URL(process.env.NEXT_PUBLIC_SITE_URL ?? '').host;
  } catch {
    return false;
  }
}

function isDecodable(path: string): boolean {
  try {
    decodeURIComponent(path);
    return true;
  } catch {
    return false;
  }
}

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
  // Codificación rota (`/producto/%E0%A4%A/`): 404 aquí; si no, Next 16.5 responde 500 en texto plano
  // antes de llegar a nuestras rutas (13-security B-1, 17-qa B1).
  if (!isDecodable(request.nextUrl.pathname)) {
    return new NextResponse('No encontrado', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }
  // La dirección de resultados solo pasa por aquí para esa comprobación.
  if (request.nextUrl.pathname.startsWith('/api/')) return NextResponse.next();
  let response = intl(request) ?? NextResponse.next();
  // /es/… y demás normalizaciones de idioma: redirección permanente (308), no temporal (15-seo L3).
  const location = response.headers.get('location');
  if (response.status === 307 && location) response = NextResponse.redirect(location, 308);
  const isProduction = process.env.VERCEL_ENV === 'production';
  const hasFilter = NOINDEX_PARAMS.some((p) => request.nextUrl.searchParams.has(p));
  // El despliegue de producción también responde en sus direcciones *.vercel.app: solo el dominio
  // de NEXT_PUBLIC_SITE_URL se indexa (15-seo A2; 03 §7.2).
  const isOtherHost =
    isProduction && !isSiteHost(request.headers.get('host') ?? request.nextUrl.host);
  if (!isProduction || hasFilter || isOtherHost) {
    response.headers.set('X-Robots-Tag', 'noindex, follow');
  }
  return response;
}

export const config = {
  // Todo salvo API, salida a tienda, favicon (/icon), archivos internos de Next.js y archivos con
  // extensión. Con barra o fin detrás, para no saltarse páginas que empiecen igual (p. ej. /irlanda/).
  // La dirección de resultados del listado entra solo para rechazar la codificación rota (17-qa B1).
  matcher: ['/((?!api/|ir/|icon(?:/|$)|_next|_vercel|.*\\..*).*)', '/api/listing/:path*'],
};
