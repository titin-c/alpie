import { describe, expect, it } from 'vitest';
import { redirectAction } from './redirect-action';

describe('redirectAction', () => {
  it('sin redirección: 404', () => {
    expect(redirectAction(null)).toEqual({ kind: 'not_found' });
  });

  it('301: permanente a la ruta nueva, por segmentos', () => {
    expect(redirectAction({ toPath: 'botas-de-futbol/ninos', statusCode: 301 })).toEqual({
      kind: 'permanent',
      path: ['botas-de-futbol', 'ninos'],
    });
  });

  it('308: también permanente (nunca una redirección temporal)', () => {
    expect(redirectAction({ toPath: 'botas-de-futbol', statusCode: 308 })).toEqual({
      kind: 'permanent',
      path: ['botas-de-futbol'],
    });
  });

  it('410: de momento, 404 (sin pieza propia para el 410)', () => {
    expect(redirectAction({ toPath: 'botas-de-futbol', statusCode: 410 })).toEqual({
      kind: 'not_found',
    });
  });
});
