import { createPublicServerClient } from '../clients/server-public';
import { getCatalogSourceName } from './catalog-source';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Id de oferta con forma válida (uuid): lo demás ni se consulta. */
export const isOfferId = (value: string) => UUID.test(value);

/**
 * Enlace de afiliado de una oferta para /ir/{oferta}/ (ARCHITECTURE.md §4.9), por clave primaria y
 * con la clave pública: solo ofertas de productos publicados (RLS). Null si no existe, si no es un
 * enlace https o con los datos de ejemplo (sus ofertas no llevan enlace: botones desactivados).
 */
export async function getOutboundUrl(offerId: string): Promise<string | null> {
  if (!isOfferId(offerId) || getCatalogSourceName() !== 'supabase') return null;
  const client = createPublicServerClient();
  if (!client) return null;
  const { data, error } = await client
    .from('offers')
    .select('affiliate_url')
    .eq('id', offerId)
    .maybeSingle();
  if (error) throw new Error(`getOutboundUrl: ${error.message}`);
  const url = (data as { affiliate_url?: unknown } | null)?.affiliate_url;
  return typeof url === 'string' && url.startsWith('https://') ? url : null;
}

/**
 * Guarda el clic de salida (outbound_clicks: oferta, ruta de nuestra web y hora; sin datos
 * personales) con la función limitada `record_outbound_click` (13-security M-2: la clave pública ya
 * no inserta en la tabla). Se llama después de responder (after()), así que un fallo solo se registra.
 */
export async function recordOutboundClick(offerId: string, pagePath: string | null) {
  const client = createPublicServerClient();
  if (!client || getCatalogSourceName() !== 'supabase') return;
  const { error } = await client.rpc('record_outbound_click', {
    p_offer_id: offerId,
    p_page_path: pagePath,
  });
  if (error) throw new Error(`recordOutboundClick: ${error.message}`);
}
