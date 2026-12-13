import { describe, expect, it } from 'vitest';
import config from '../next.config';

describe('next.config del panel', () => {
  it('X-Robots-Tag: noindex, nofollow y cabeceras de seguridad en todas las respuestas', async () => {
    const [rule] = await config.headers!();
    expect(rule!.source).toBe('/:path*');
    const keys = Object.fromEntries(rule!.headers.map((h) => [h.key, h.value]));
    expect(keys['X-Robots-Tag']).toBe('noindex, nofollow');
    expect(keys['X-Frame-Options']).toBe('DENY');
    expect(keys['X-Content-Type-Options']).toBe('nosniff');
    // Sin analítica: la CSP del panel no permite Google (13-security A-1).
    expect(keys['Content-Security-Policy-Report-Only']).not.toMatch(/google/);
  });
});
