import { describe, expect, it } from 'vitest';
import config from '../next.config';

describe('next.config del panel', () => {
  it('X-Robots-Tag: noindex, nofollow en todas las respuestas', async () => {
    const headers = await config.headers!();
    expect(headers).toContainEqual({
      source: '/:path*',
      headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
    });
  });
});
