/** Variables de entorno de la web (nombres en .env.example). Sin valores por defecto inventados. */
export const env = {
  /** Dirección pública de este entorno, sin barra final. */
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, ''),
  /** Solo el despliegue de producción de Vercel se indexa. */
  isProduction: process.env.VERCEL_ENV === 'production',
} as const;
