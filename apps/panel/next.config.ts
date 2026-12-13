import createNextIntlPlugin from 'next-intl/plugin';
import type { NextConfig } from 'next';
import { securityHeaders } from '@repo/core/security/headers';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Sin el botón flotante de Next en desarrollo: tapaba contenido en las capturas del panel.
  devIndicators: false,
  transpilePackages: ['@repo/brand', '@repo/core', '@repo/ui'],
  // El panel nunca se indexa (ARCHITECTURE.md §2) y lleva las cabeceras de seguridad de la web, con
  // una CSP sin Google (sin analítica; 13-security A-1), primero solo informando como la de la web.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          ...securityHeaders({
            analytics: false,
            dev: process.env.NODE_ENV === 'development',
            enforce: false,
          }),
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
