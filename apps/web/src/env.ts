/** Variables de entorno de la web (nombres en .env.example). Sin valores por defecto inventados. */
export const env = {
  /** Dirección pública de este entorno, sin barra final. */
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, ''),
  /** Solo el despliegue de producción de Vercel se indexa. */
  isProduction: process.env.VERCEL_ENV === 'production',
  /**
   * ID de medición de GA4 (`G-…`). Sin él no se carga nada de Google (nunca en el repositorio; ronda 7:
   * GA4 solo tras aceptar la analítica en el banner de cookies).
   */
  gaMeasurementId: /^G-[A-Z0-9]+$/.test(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? '')
    ? process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID!
    : null,
} as const;
