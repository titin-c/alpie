import { describe, expect, it } from 'vitest';
import { sameOriginPath } from './outbound-path';

describe('sameOriginPath (ruta de origen del clic a tienda)', () => {
  it('del mismo origen: solo la ruta, sin parámetros ni fragmento', () => {
    expect(
      sameOriginPath('http://localhost:3000/botas-de-futbol/?q=nombre#x', 'http://localhost:3000'),
    ).toBe('/botas-de-futbol/');
  });
  it('de otro sitio, mal formada o ausente: null', () => {
    expect(sameOriginPath('https://otro.example/a/', 'http://localhost:3000')).toBeNull();
    expect(sameOriginPath('no es una url', 'http://localhost:3000')).toBeNull();
    expect(sameOriginPath(null, 'http://localhost:3000')).toBeNull();
  });
  it('demasiado larga: null', () => {
    expect(
      sameOriginPath(`http://localhost:3000/${'a'.repeat(3000)}`, 'http://localhost:3000'),
    ).toBeNull();
  });
});
