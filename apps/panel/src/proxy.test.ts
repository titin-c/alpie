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
  it.each(['/', '/review', '/api/cron/publish-scheduled'])(
    '%s sin sesión → /login',
    async (path) => {
      const response = await run(path);
      expect(response.status).toBe(307);
      expect(new URL(response.headers.get('location')!).pathname).toBe('/login');
    },
  );

  it('no arrastra la consulta original a /login', async () => {
    const location = new URL((await run('/review?id=1&token=x')).headers.get('location')!);
    expect(location.search).toBe('');
  });

  it('/login se sirve (sin bucle de redirecciones)', async () => {
    const response = await run('/login');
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
    async (path) => {
      const matcher = new RegExp(`^${config.matcher[0]}$`);
      expect(matcher.test(path)).toBe(true);
      expect((await run(path)).status).toBe(307);
    },
  );

  it('en desarrollo sin Supabase, un perfil de ejemplo entra', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    expect((await run('/', 'ejemplo-admin')).headers.get('location')).toBeNull();
  });

  it('en desarrollo, una cookie con forma rara no entra (que la persona exista lo miran las páginas)', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    expect((await run('/', '<cualquiera>')).status).toBe(307);
  });

  it('en producción, el perfil de ejemplo NUNCA entra', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    const response = await run('/', 'ejemplo-admin');
    expect(response.status).toBe(307);
    expect(new URL(response.headers.get('location')!).pathname).toBe('/login');
  });

  it('con Supabase configurado y sin su sesión, nadie entra, ni con perfil de ejemplo', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://proyecto.example');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'clave-publica-de-prueba');
    const response = await run('/', 'ejemplo-admin');
    expect(response.status).toBe(307);
    expect(new URL(response.headers.get('location')!).pathname).toBe('/login');
    expect((await run('/login/codigo')).status).toBe(307);
    expect((await run('/login')).status).toBe(200);
  });
});
