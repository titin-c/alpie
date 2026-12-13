import { describe, expect, it } from 'vitest';
import { contentSecurityPolicy, securityHeaders } from './headers';

const base = { analytics: true, dev: false, enforce: false };
const header = (key: string, opts = base) =>
  securityHeaders(opts).find((h) => h.key === key)?.value;

describe('cabeceras de seguridad (13-security A-1)', () => {
  it('básicas: nosniff, sin marcos, referer de origen y permisos apagados', () => {
    expect(header('X-Content-Type-Options')).toBe('nosniff');
    expect(header('X-Frame-Options')).toBe('DENY');
    // No `no-referrer`: /ir/ necesita la ruta de origen del mismo dominio.
    expect(header('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(header('Permissions-Policy')).toMatch(/camera=\(\).*geolocation=\(\)/);
  });

  it('CSP primero solo informa; activada, cierra marcos y fuerza https', () => {
    expect(header('Content-Security-Policy')).toBeUndefined();
    const reportOnly = header('Content-Security-Policy-Report-Only')!;
    expect(reportOnly).not.toMatch(/frame-ancestors|upgrade-insecure-requests/);
    const enforced = header('Content-Security-Policy', { ...base, enforce: true })!;
    expect(enforced).toMatch(/frame-ancestors 'none'/);
    expect(enforced).toMatch(/upgrade-insecure-requests/);
  });

  it('GA4 solo en la web; eval solo en desarrollo; nunca objetos', () => {
    expect(contentSecurityPolicy(base)).toMatch(/script-src [^;]*googletagmanager/);
    const panel = contentSecurityPolicy({ ...base, analytics: false });
    expect(panel).not.toMatch(/google/);
    expect(panel).not.toMatch(/unsafe-eval/);
    expect(contentSecurityPolicy({ ...base, dev: true })).toMatch(/unsafe-eval/);
    expect(panel).toMatch(/object-src 'none'/);
  });

  it('dominios de imágenes de tiendas y ruta de informes', () => {
    const csp = contentSecurityPolicy({
      ...base,
      imageHosts: ['https://m.media-amazon.com'],
      reportUri: '/api/csp-report/',
    });
    expect(csp).toMatch(/img-src [^;]*https:\/\/m\.media-amazon\.com/);
    expect(csp).toMatch(/report-uri \/api\/csp-report\//);
  });
});
