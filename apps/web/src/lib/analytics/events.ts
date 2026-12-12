/**
 * Catálogo de eventos de GA4 (ARCHITECTURE.md §4.6): un solo sitio con sus nombres y parámetros, en
 * `snake_case` y con los nombres recomendados de GA4 cuando existen (§3). Los envía el script del
 * consentimiento (consent-script.ts) solo si el visitante aceptó la analítica y GA4 está cargado.
 * Las páginas vistas y la búsqueda interna (`?q=` de /buscar/) las mide GA4 solo (medición mejorada).
 */
export const analyticsEvents = {
  /**
   * Clic en cualquier elemento con `data-track-id` (lib/analytics/track-id.ts).
   * Parámetros: `content_type` ("link" o "button") y `content_id` (el data-track-id).
   */
  selectContent: 'select_content',
  /**
   * Clic hacia una tienda (enlaces a /ir/{oferta}/). Se cuenta también en el servidor
   * (`outbound_clicks`) aunque GA4 no esté cargado. Parámetros: `link_id` (data-track-id) y `page_path`.
   */
  outboundClick: 'outbound_click',
} as const;

/** Ruta de salida a tienda (next.config.ts): los enlaces que empiezan así son `outbound_click`. */
export const OUTBOUND_PREFIX = '/ir/';
