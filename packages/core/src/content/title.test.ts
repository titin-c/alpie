import { describe, expect, it } from 'vitest';
import { fullTitle, longTitleLength, productTitle } from './title';

const brand = 'Marca de prueba';

describe('fullTitle', () => {
  it('añade la marca al final', () => {
    expect(fullTitle('Botas de fútbol', brand)).toBe('Botas de fútbol | Marca de prueba');
  });
  it('si no cabe, quita el complemento tras los dos puntos y conserva la paginación', () => {
    const t = 'Botas de fútbol para niños: cómo elegirlas bien en cada campo – página 2';
    expect(fullTitle(t, brand)).toBe('Botas de fútbol para niños – página 2 | Marca de prueba');
  });
});

describe('longTitleLength (aviso del panel, también para fichas)', () => {
  it('null si el title completo cabe en 60', () => {
    expect(longTitleLength(productTitle('Bota modelo A'), brand)).toBeNull();
  });
  it('largo del title completo de una ficha con nombre largo', () => {
    const name = 'Calendario de adviento de fútbol con balón, modelo AA';
    expect(longTitleLength(productTitle(name), brand)).toBe(`${name} | ${brand}`.length);
  });
});
