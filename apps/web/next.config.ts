import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import { AMAZON_IMAGE_HOSTS } from '@repo/core/security/amazon';
import { securityHeaders } from '@repo/core/security/headers';

const withNextIntl = createNextIntlPlugin({
  requestConfig: './src/i18n/request.ts',
  experimental: {
    // Mensajes ICU precompilados al compilar: el navegador no descarga el intérprete de ICU
    // (~12 KB gzip), necesario para caber en el presupuesto de JS (10-wpo §3).
    messages: { format: 'json', path: './messages', locales: 'infer', precompile: true },
  },
});

const config: NextConfig = {
  // Barra final siempre (03 §7.1): la versión sin barra redirige a la canónica.
  trailingSlash: true,
  // Paquetes internos sin paso de compilación (ARCHITECTURE.md §5.1).
  transpilePackages: ['@repo/brand', '@repo/core', '@repo/db', '@repo/ui'],
  poweredByHeader: false,
  images: {
    // Solo WebP (usuario, paso 10; ARCHITECTURE.md §4.9).
    formats: ['image/webp'],
    minimumCacheTTL: 2_678_400, // 31 días
    // Anchos que usa el diseño: héroe y bloques a sangre (375-1280 px y pantallas de 2×) y miniaturas.
    deviceSizes: [640, 750, 828, 1080, 1280, 1920, 2560],
    imageSizes: [56, 72, 96, 112, 128, 140, 192, 256, 280, 384],
    qualities: [60, 75],
    // Un dominio por red de afiliación, uno a uno, cuando se den de alta (ARCHITECTURE.md §4.9).
    // Amazon NO va aquí a propósito (usuario, 14-12-2026): el optimizador descargaría y guardaría una
    // copia de sus fotos, y su acuerdo exige servirlas desde Amazon. ProductImage las pinta sin
    // optimizador (unoptimized), directas desde sus dominios (AMAZON_IMAGE_HOSTS), que sí van en la CSP.
    remotePatterns: [],
  },
  // Cabeceras de seguridad (13-security A-1; usuario, 13-12-2026, pregunta 3 A): CSP primero solo
  // informando; se activa con `enforce: true` tras 1-2 semanas en la vista previa (PENDIENTES).
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders({
          analytics: true,
          dev: process.env.NODE_ENV === 'development',
          enforce: false,
          // Fotos servidas por Amazon (SiteStripe o su API) y, cuando se den de alta, los mismos
          // dominios que images.remotePatterns.
          imageHosts: AMAZON_IMAGE_HOSTS.map((host) => `https://${host}`),
          reportUri: '/api/csp-report/',
        }),
      },
    ];
  },
  // Salida a tienda (ARCHITECTURE.md §4.9): la URL pública es /ir/{oferta}/; la ruta vive en app/go/.
  async rewrites() {
    return [{ source: '/ir/:offerId/', destination: '/go/:offerId/' }];
  },
  experimental: {
    // Mantiene en el navegador solo el JS de cada página (sin precarga de iconos sin usar).
    optimizePackageImports: ['@phosphor-icons/react'],
  },
};

export default withNextIntl(config);
