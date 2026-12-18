import { NextResponse, type NextRequest } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { can } from '@/lib/auth/permissions';
import { getPanelSourceName } from '@/lib/data/panel-source';
import { checkAndStoreSheet } from '@/lib/sheet/sheet-uploads';
import { SHEET_MAX_BYTES, cleanFileName, validateUpload } from '@/lib/sheet/validate-upload';

/**
 * Recibe la hoja de "Subir hoja" (formulario multipart; funciona sin JavaScript). Es una ruta y no una
 * acción de servidor porque estas aceptan como mucho 1 MB y la hoja puede llegar a 4 MB. Por eso
 * comprueba aquí lo que la acción haría sola: mismo origen (CSRF), sesión con el segundo factor (aal2,
 * en getCurrentUser) y permiso; además, tamaño antes de leer el cuerpo y tipo por el contenido.
 */
export async function POST(request: NextRequest) {
  const back = (error: string) =>
    NextResponse.redirect(new URL(`/products/upload?error=${error}`, request.nextUrl.origin), 303);

  const origin = request.headers.get('origin');
  const site = request.headers.get('sec-fetch-site');
  if (origin !== request.nextUrl.origin || (site && site !== 'same-origin')) {
    return new NextResponse(null, { status: 403 });
  }
  const user = await getCurrentUser();
  if (!user) return NextResponse.redirect(new URL('/login', request.nextUrl.origin), 303);
  if (!can(user.role, 'load_sheet')) return new NextResponse(null, { status: 403 });
  if (getPanelSourceName() !== 'supabase') return back('no_database');

  // Margen para las cabeceras del formulario multipart; sin longitud declarada, no se lee.
  const length = Number(request.headers.get('content-length') ?? NaN);
  if (!Number.isFinite(length)) return back('missing');
  if (length > SHEET_MAX_BYTES + 64 * 1024) return back('too_large');

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get('sheet');
  } catch {
    return back('missing');
  }
  if (!file || typeof file === 'string') return back('missing');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const error = validateUpload(file, bytes);
  if (error) return back(error);

  const id = await checkAndStoreSheet(user.id, cleanFileName(file.name), bytes);
  return NextResponse.redirect(new URL(`/products/upload/${id}`, request.nextUrl.origin), 303);
}
