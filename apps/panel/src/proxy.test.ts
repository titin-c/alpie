import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { config, proxy } from './proxy';

const run = (path: string) => proxy(new NextRequest(new URL(path, 'https://panel.example')));

describe('proxy del panel (falla cerrado mientras no hay acceso real)', () => {
  it.each(['/', '/paginas', '/api/cron/publish-scheduled'])('%s → /login', (path) => {
    const response = run(path);
    expect(response.status).toBe(307);
    expect(new URL(response.headers.get('location')!).pathname).toBe('/login');
  });

  it('no arrastra la consulta original a /login', () => {
    const location = new URL(run('/paginas?id=1&token=x').headers.get('location')!);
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
    expect(matcher.test('/paginas')).toBe(true);
  });
});
