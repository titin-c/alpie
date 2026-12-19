import { describe, expect, it } from 'vitest';
import { isAuthorized, tagsOf } from './revalidate-request';

const secret = 'secreto-de-prueba-largo';

describe('api/revalidate', () => {
  it('solo con el secreto exacto; sin secreto configurado, nunca', () => {
    expect(isAuthorized(`Bearer ${secret}`, secret)).toBe(true);
    expect(isAuthorized(`Bearer ${secret}x`, secret)).toBe(false);
    expect(isAuthorized(secret, secret)).toBe(false);
    expect(isAuthorized('Bearer ', '')).toBe(false);
    expect(isAuthorized('Bearer corto', 'corto')).toBe(false);
    expect(isAuthorized(null, secret)).toBe(false);
  });
  it('solo etiquetas conocidas', () => {
    expect(tagsOf({ tags: ['listing', 'listing'] })).toEqual(['listing']);
    expect(tagsOf({ tags: ['otra'] })).toBeNull();
    expect(tagsOf({ tags: [] })).toBeNull();
    expect(tagsOf(null)).toBeNull();
  });
});
