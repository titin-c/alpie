/**
 * Cabeceras de seguridad de la web y del panel (13-security A-1; usuario, 13-12-2026, pregunta 3 A).
 *
 * - Básicas siempre: nosniff, sin marcos (clickjacking), referer solo con el origen hacia fuera (/ir/
 *   lee la ruta de origen del Referer del mismo dominio) y permisos del navegador apagados.
 * - CSP compatible con la caché de CDN (sin nonce: Next mete scripts en línea en cada página). Primero
 *   solo informa (`Content-Security-Policy-Report-Only`) 1-2 semanas en la vista previa con GA4
 *   aceptado; después se activa poniendo `enforce: true` (PENDIENTES, paso 13).
 * - `frame-ancestors` y `upgrade-insecure-requests` (ronda 11B): el navegador los ignora en modo informe,
 *   así que van ya activos en una cabecera `Content-Security-Policy` aparte, con solo esas dos
 *   directivas. No cambian nada visible: los marcos ya los cerraba X-Frame-Options y la web solo pide
 *   recursos por https. Con `enforce: true` pasan a la política completa.
 * - Dominios de Google: los de la guía de CSP de Google para GA4 (por comprobar con la guía vigente
 *   antes de activarla; PENDIENTES). Cada dominio de imágenes de una red de afiliación o de Amazon se
 *   añade a `imageHosts` a la vez que a `images.remotePatterns` de next.config.ts.
 * - HSTS: la pone Vercel en sus dominios; se comprueba en el primer despliegue (PENDIENTES).
 */
export type SecurityHeadersOptions = {
  /** Web pública: permite GA4 (solo se carga tras aceptar la analítica). El panel no lleva analítica. */
  analytics: boolean;
  /** `next dev` necesita `eval` (React en desarrollo); en producción, nunca. */
  dev: boolean;
  /** false = solo informa (Report-Only). */
  enforce: boolean;
  /** Dominios de imágenes externas (redes de afiliación, Amazon), con `https://`. */
  imageHosts?: readonly string[];
  /** Ruta que recibe los informes de la CSP (solo la web). */
  reportUri?: string;
};

const GOOGLE_SCRIPT = ['https://*.googletagmanager.com'];
const GOOGLE_CONNECT = [
  'https://*.google-analytics.com',
  'https://*.analytics.google.com',
  'https://*.googletagmanager.com',
];
const GOOGLE_IMG = ['https://*.google-analytics.com', 'https://*.googletagmanager.com'];

export function contentSecurityPolicy({
  analytics,
  dev,
  enforce,
  imageHosts = [],
  reportUri,
}: SecurityHeadersOptions): string {
  const directives: [string, ...string[]][] = [
    ['default-src', "'self'"],
    [
      'script-src',
      "'self'",
      "'unsafe-inline'",
      ...(dev ? ["'unsafe-eval'"] : []),
      ...(analytics ? GOOGLE_SCRIPT : []),
    ],
    ['connect-src', "'self'", ...(analytics ? GOOGLE_CONNECT : [])],
    ['img-src', "'self'", 'data:', 'blob:', ...(analytics ? GOOGLE_IMG : []), ...imageHosts],
    ['style-src', "'self'", "'unsafe-inline'"],
    ['font-src', "'self'"],
    ['object-src', "'none'"],
    ['base-uri', "'self'"],
    ['form-action', "'self'"],
  ];
  // `frame-ancestors` y `upgrade-insecure-requests` no valen en modo informe (el navegador lo avisa
  // en la consola): mientras tanto van activos en su propia cabecera (`alwaysEnforced`).
  if (enforce) directives.push(...alwaysEnforced(dev));
  if (reportUri) directives.push(['report-uri', reportUri]);
  return serialize(directives);
}

/** Directivas que solo existen activas. En `next dev` (http) no se fuerza https. */
function alwaysEnforced(dev: boolean): [string, ...string[]][] {
  return [
    ['frame-ancestors', "'none'"],
    ...(dev ? [] : [['upgrade-insecure-requests'] as [string]]),
  ];
}

const serialize = (directives: [string, ...string[]][]) =>
  directives.map((d) => d.join(' ')).join('; ');

export function securityHeaders(options: SecurityHeadersOptions): { key: string; value: string }[] {
  return [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    {
      key: 'Permissions-Policy',
      value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
    },
    {
      key: options.enforce ? 'Content-Security-Policy' : 'Content-Security-Policy-Report-Only',
      value: contentSecurityPolicy(options),
    },
    // En modo informe, las dos directivas que no se pueden informar van activas aparte (ronda 11B).
    ...(options.enforce
      ? []
      : [{ key: 'Content-Security-Policy', value: serialize(alwaysEnforced(options.dev)) }]),
  ];
}
