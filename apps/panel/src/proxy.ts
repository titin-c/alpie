import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { exampleProfileFrom } from '@/lib/auth/example-auth';
import { getAuthMode } from '@/lib/auth/mode';
import { guardRoute } from '@/lib/auth/route-guard';
import type { AuthAssuranceLevel } from '@/lib/auth/types';

/**
 * Protección del panel (ARCHITECTURE.md §2 y §4.4). Falla cerrado: sin sesión válida, todo va a
 * /login; con solo la contraseña (aal1), al código de la app (lib/auth/route-guard.ts). Con Supabase,
 * aquí además se renueva la sesión (cookies sb-*). Las páginas vuelven a comprobar la sesión y que la
 * persona esté activa en el equipo (lib/auth/session).
 */
export async function proxy(request: NextRequest) {
  const mode = getAuthMode();
  if (mode === 'supabase') return supabaseProxy(request);
  const aal: AuthAssuranceLevel | null =
    mode === 'example' && exampleProfileFrom(request.cookies) !== null ? 'aal2' : null;
  const decision = guardRoute(request.nextUrl.pathname, aal);
  return decision === 'next' ? NextResponse.next() : redirectTo(request, decision);
}

async function supabaseProxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const client = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookieOptions: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(list) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );
  // getClaims comprueba la firma del token (y lo renueva si ha caducado).
  const { data, error } = await client.auth.getClaims();
  const claims = error ? null : data?.claims;
  const aal: AuthAssuranceLevel | null = claims?.sub
    ? claims.aal === 'aal2'
      ? 'aal2'
      : 'aal1'
    : null;
  const decision = guardRoute(request.nextUrl.pathname, aal);
  if (decision === 'next') return response;
  const redirect = redirectTo(request, decision);
  // La sesión renovada también viaja en la redirección.
  response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
  return redirect;
}

function redirectTo(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = '';
  return NextResponse.redirect(url);
}

export const config = {
  // Solo quedan fuera los archivos internos de Next, el favicon y robots.txt (13-security M-4): una
  // ruta con un punto (/productos/adidas-x-18.3, /api/export.csv) también pasa por aquí.
  matcher: ['/((?!_next/static|_next/image|favicon\\.ico$|robots\\.txt$).*)'],
};
