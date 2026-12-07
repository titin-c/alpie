import { describe, expect, it } from 'vitest';
import { hrefTrackKey, slugifyTarget, trackId } from './track-id';

describe('trackId', () => {
  it('zona sola o zona:destino', () => {
    expect(trackId('skip-to-content')).toBe('skip-to-content');
    expect(trackId('product-row', 'product-ejemplo-bota')).toBe('product-row:product-ejemplo-bota');
  });

  it('el destino se normaliza (sin tildes, mayúsculas ni símbolos)', () => {
    expect(trackId('menu', '/Guías/Talla de Botas/')).toBe('menu:guias-talla-de-botas');
  });
});

describe('slugifyTarget', () => {
  it('la raíz o un destino vacío es "home"', () => {
    expect(slugifyTarget('/')).toBe('home');
    expect(slugifyTarget('')).toBe('home');
  });

  it('quita ñ y diacríticos sin perder la letra', () => {
    expect(slugifyTarget('Niños y niñas')).toBe('ninos-y-ninas');
  });
});

describe('hrefTrackKey', () => {
  it('una clave estable por tipo de destino', () => {
    expect(hrefTrackKey({ kind: 'home' })).toBe('home');
    expect(hrefTrackKey({ kind: 'contentIndex' })).toBe('guides');
    expect(hrefTrackKey({ kind: 'content', slug: 'talla-de-balon' })).toBe('guide-talla-de-balon');
    expect(hrefTrackKey({ kind: 'product', slug: 'bota-a' })).toBe('product-bota-a');
    expect(hrefTrackKey({ kind: 'bootFinder' })).toBe('boot-finder');
    expect(hrefTrackKey({ kind: 'path', path: ['botas-de-futbol', 'ninos'] })).toBe(
      'botas-de-futbol-ninos',
    );
  });

  it('si cambia el destino, cambia la clave', () => {
    expect(hrefTrackKey({ kind: 'path', path: ['botas-de-futbol'] })).not.toBe(
      hrefTrackKey({ kind: 'path', path: ['botas-de-futbol', 'ninos'] }),
    );
  });
});
