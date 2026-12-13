import createNextIntlPlugin from 'next-intl/plugin';
import type { NextConfig } from 'next';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Sin el botón flotante de Next en desarrollo: tapaba contenido en las capturas del panel.
  devIndicators: false,
  transpilePackages: ['@repo/brand', '@repo/ui'],
  // El panel nunca se indexa (ARCHITECTURE.md §2): cabecera en todas las respuestas.
  async headers() {
    return [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }];
  },
};

export default withNextIntl(nextConfig);
