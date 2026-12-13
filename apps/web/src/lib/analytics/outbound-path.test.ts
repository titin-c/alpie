import { describe, expect, it } from 'vitest';
import { outboundFetchMode, sameOriginPath } from './outbound-path';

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

describe('modo de la petición a /ir/ (13-security M-2)', () => {
  const mode = (h: Record<string, string>) => outboundFetchMode(new Headers(h));
  it('una imagen o un fetch incrustados no son un clic', () => {
    expect(mode({ 'sec-fetch-dest': 'image', 'sec-fetch-mode': 'no-cors' })).toBe('embedded');
    expect(mode({ 'sec-fetch-mode': 'cors' })).toBe('embedded');
    expect(mode({ 'sec-fetch-dest': 'iframe', 'sec-fetch-mode': 'navigate' })).toBe('embedded');
  });
  it('una navegación desde otro sitio redirige sin contar', () => {
    const h = { 'sec-fetch-dest': 'document', 'sec-fetch-mode': 'navigate' };
    expect(mode({ ...h, 'sec-fetch-site': 'cross-site' })).toBe('cross-site');
    expect(mode({ ...h, 'sec-fetch-site': 'same-origin' })).toBe('click');
  });
  it('sin cabeceras (navegadores antiguos) cuenta como clic', () => {
    expect(mode({})).toBe('click');
  });
});
