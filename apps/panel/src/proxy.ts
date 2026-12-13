import { NextResponse, type NextRequest } from 'next/server';
import { exampleProfileFrom } from '@/lib/auth/example-auth';
import { getAuthMode } from '@/lib/auth/mode';

/**
 * Protección del panel (ARCHITECTURE.md §2 y §4.4). Falla cerrado: sin sesión válida, todo va a
 * /login. Sesión válida hoy solo puede haberla en `next dev` sin Supabase (perfil de ejemplo); con
 * Supabase configurado, la comprobación de su sesión está sin programar (PENDIENTES §16) y nadie pasa;
 * en un despliegue sin Supabase, tampoco. Las páginas vuelven a comprobar la sesión (lib/auth/session).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === '/login') return NextResponse.next();
  const hasSession = getAuthMode() === 'example' && exampleProfileFrom(request.cookies) !== null;
  if (!hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.search = '';
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next|favicon.ico|robots.txt|.*\\..*).*)'],
};
