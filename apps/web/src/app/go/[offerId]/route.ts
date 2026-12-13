import { getOutboundUrl, recordOutboundClick } from '@repo/db/outbound';
import { after, type NextRequest } from 'next/server';
import { outboundFetchMode, sameOriginPath } from '@/lib/analytics/outbound-path';

/** Nunca en caché (ARCHITECTURE.md §4.9), nunca indexada (03 §7.8; además, Disallow en robots.txt). */
const HEADERS = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };

type Context = { params: Promise<{ offerId: string }> };

/**
 * Salida a tienda /ir/{oferta}/ (reescrita aquí en next.config.ts): busca el enlace de afiliado por
 * clave primaria y redirige al momento (302: el destino cambia con el feed); el clic se guarda en
 * outbound_clicks después de responder, con after(), para que nunca espere a la escritura.
 */
export async function GET(request: NextRequest, { params }: Context) {
  // 13-security M-2 (usuario, 13-12-2026, pregunta 1 A): lo que el navegador dice que no es una
  // navegación (una imagen o un script incrustados en otra web: "cookie stuffing") no redirige ni
  // cuenta; lo que llega desde otro sitio redirige pero no cuenta como clic nuestro.
  const fetchMode = outboundFetchMode(request.headers);
  if (fetchMode === 'embedded') return new Response(null, { status: 204, headers: HEADERS });
  const { offerId } = await params;
  let url: string | null;
  try {
    url = await getOutboundUrl(offerId);
  } catch (error) {
    console.error('ir: error al buscar la oferta', offerId, error);
    return new Response(null, { status: 503, headers: HEADERS });
  }
  if (!url) return new Response(null, { status: 404, headers: HEADERS });

  const pagePath = sameOriginPath(request.headers.get('referer'), request.nextUrl.origin);
  if (fetchMode === 'cross-site') {
    return new Response(null, { status: 302, headers: { ...HEADERS, Location: url } });
  }
  after(async () => {
    try {
      await recordOutboundClick(offerId, pagePath);
    } catch (error) {
      console.error('ir: no se ha podido guardar el clic', offerId, error);
    }
  });
  return new Response(null, { status: 302, headers: { ...HEADERS, Location: url } });
}
