/**
 * Informes de la CSP en modo "solo informar" (13-security A-1): una línea por informe en el registro
 * del servidor (Vercel), con la directiva y el origen bloqueado, nada más (sin datos personales). Se
 * miran 1-2 semanas en la vista previa con GA4 aceptado antes de activar la CSP (PENDIENTES).
 */
const MAX_BODY = 8_192;

/** Solo el origen de una URL (sin ruta ni parámetros) o la palabra clave de la CSP ("inline", "eval"). */
function originOf(value: unknown): string {
  if (typeof value !== 'string') return '?';
  try {
    return new URL(value).origin;
  } catch {
    return value.slice(0, 40);
  }
}

export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > MAX_BODY) return new Response(null, { status: 413 });
  try {
    const body = JSON.parse(text) as { 'csp-report'?: Record<string, unknown> };
    const report = body['csp-report'];
    if (report) {
      const directive = String(
        report['effective-directive'] ?? report['violated-directive'] ?? '?',
      );
      console.warn('csp-report', directive.slice(0, 40), originOf(report['blocked-uri']));
    }
  } catch {
    // Cuerpo que no es JSON: se ignora.
  }
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}
