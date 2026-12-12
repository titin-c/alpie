/**
 * Consentimiento de cookies (ARCHITECTURE.md §4.6). Se decide solo en el navegador: ningún
 * componente de servidor lee esta cookie (las páginas salen de la caché).
 */
/** Cookie propia, neutra y sin la marca (05 QA, R-MARCA). Valores: `granted` o `denied`. */
export const CONSENT_COOKIE = 'consent';
/**
 * Duración de la elección: 180 días, PROVISIONAL hasta que la revisión legal la confirme (la tabla de
 * /cookies/ muestra "[Duración]" mientras tanto; PENDIENTES §14).
 */
export const CONSENT_MAX_AGE_DAYS = 180;
/** Clase de <html> mientras no hay elección: muestra el banner desde el primer pintado. */
export const CONSENT_PENDING_CLASS = 'consent-pending';
