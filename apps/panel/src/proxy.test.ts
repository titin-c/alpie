import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { config, proxy } from './proxy';

const run = (path: string, profile?: string) => {
  const request = new NextRequest(new URL(path, 'https://panel.example'));
  if (profile) request.cookies.set('panel-example-profile', profile);
  return proxy(request);
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('proxy del panel (falla cerrado)', () => {
  it.each(['/', '/review', '/api/cron/publish-scheduled'])('%s sin sesión → /login', (path) => {
    const response = run(path);
    expect(response.status).toBe(307);
    expect(new URL(response.headers.get('location')!).pathname).toBe('/login');
  });

  it('no arrastra la consulta original a /login', () => {
    const location = new URL(run('/review?id=1&token=x').headers.get('location')!);
    expect(location.search).toBe('');
  });

  it('/login se sirve (sin bucle de redirecciones)', () => {
    const response = run('/login');
    expect(response.headers.get('location')).toBeNull();
    expect(response.status).toBe(200);
  });

  it('robots.txt y los archivos internos no pasan por el proxy', () => {
    const matcher = new RegExp(`^${config.matcher[0]}$`);
    expect(matcher.test('/robots.txt')).toBe(false);
    expect(matcher.test('/_next/static/a.js')).toBe(false);
    expect(matcher.test('/review')).toBe(true);
  });

  it.each(['/productos/adidas-x-18.3', '/api/export.csv', '/review/a.b'])(
    'una ruta con punto (%s) también pasa por el proxy y sin sesión va a /login',
    (path) => {
      const matcher = new RegExp(`^${config.matcher[0]}$`);
      expect(matcher.test(path)).toBe(true);
      expect(run(path).status).toBe(307);
    },
  );

  it('en desarrollo sin Supabase, un perfil de ejemplo entra', () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    expect(run('/', 'ejemplo-admin').headers.get('location')).toBeNull();
  });

  it('en desarrollo, un perfil que no existe no entra', () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    expect(run('/', 'cualquiera').status).toBe(307);
  });

  it('en producción, el perfil de ejemplo NUNCA entra', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    const response = run('/', 'ejemplo-admin');
    expect(response.status).toBe(307);
    expect(new URL(response.headers.get('location')!).pathname).toBe('/login');
  });

  it('con Supabase configurado (aún sin programar), nadie entra, ni con perfil de ejemplo', () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://proyecto.example');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'clave-publica-de-prueba');
    expect(run('/', 'ejemplo-admin').status).toBe(307);
  });
});
