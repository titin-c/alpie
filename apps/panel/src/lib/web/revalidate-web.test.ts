import { describe, expect, it, vi } from 'vitest';
import { revalidateWeb } from './revalidate-web';

describe('regenerar la web al publicar', () => {
  it('sin dirección o secreto no llama', async () => {
    const f = vi.fn();
    expect(await revalidateWeb({}, f)).toBe('not_configured');
    expect(f).not.toHaveBeenCalled();
  });
  it('llama una vez con el secreto y la etiqueta listing', async () => {
    const f = vi.fn(async () => new Response('{}', { status: 200 }));
    const env = { SITE_URL: 'https://web.example/', REVALIDATE_SECRET: 'x'.repeat(20) };
    expect(await revalidateWeb(env, f as unknown as typeof fetch)).toBe('done');
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://web.example/api/revalidate');
    expect((init.headers as Record<string, string>).authorization).toBe(`Bearer ${'x'.repeat(20)}`);
    expect(init.body).toBe('{"tags":["listing"]}');
  });
  it('un fallo de la web se dice, no se lanza', async () => {
    const env = { SITE_URL: 'https://web.example', REVALIDATE_SECRET: 'x'.repeat(20) };
    expect(
      await revalidateWeb(env, (async () => new Response('', { status: 401 })) as typeof fetch),
    ).toBe('failed');
    expect(
      await revalidateWeb(env, (async () => {
        throw new Error('red');
      }) as typeof fetch),
    ).toBe('failed');
  });
});
