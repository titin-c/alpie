import { NextResponse, type NextRequest } from 'next/server';

/**
 * Protección del panel (ARCHITECTURE.md §2 y §5). Falla cerrado: sin sesión válida, todo va a
 * /login. La comprobación real de la sesión de Supabase (cookie sb-*) se programa cuando exista
 * el proyecto (PENDIENTES §16); mientras, no hay forma de tener sesión y nadie pasa.
 */
export function proxy(request: NextRequest) {
  const hasSession = false;
  if (!hasSession && request.nextUrl.pathname !== '/login') {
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
