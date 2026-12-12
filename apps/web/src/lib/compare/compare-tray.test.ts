// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { parseCompareIds, parseFromPath, readCompareTray, writeCompareTray } from './compare-tray';

describe('ids del comparador', () => {
  it('quita vacíos y repetidos y se queda con 3', () => {
    expect(parseCompareIds('a, b,,a,c,d')).toEqual(['a', 'b', 'c']);
    expect(parseCompareIds(undefined)).toEqual([]);
    expect(parseCompareIds(['a', 'b'])).toEqual(['a', 'b']);
  });
});

describe('lista de la que se venía', () => {
  it('acepta rutas internas y rechaza el resto', () => {
    expect(parseFromPath('/botas-de-futbol/ninos/')).toEqual(['botas-de-futbol', 'ninos']);
    expect(parseFromPath('/botas-de-futbol/pagina/2/')).toEqual(['botas-de-futbol', 'pagina', '2']);
    expect(parseFromPath('//evil.example/')).toBeNull();
    expect(parseFromPath('https://evil.example/')).toBeNull();
    expect(parseFromPath('/')).toBeNull();
    expect(parseFromPath('/a/../b')).toBeNull();
    expect(parseFromPath(undefined)).toBeNull();
  });
});

describe('bandeja guardada en el dispositivo', () => {
  beforeEach(() => window.localStorage.clear());

  it('guarda y recupera, como mucho 3', () => {
    writeCompareTray([
      { id: 'a', typeId: 't' },
      { id: 'b', typeId: 't' },
    ]);
    expect(readCompareTray()).toEqual([
      { id: 'a', typeId: 't' },
      { id: 'b', typeId: 't' },
    ]);
  });

  it('ignora lo que no tiene la forma esperada', () => {
    window.localStorage.setItem('compare-tray', '{"x":1}');
    expect(readCompareTray()).toEqual([]);
    window.localStorage.setItem('compare-tray', '[{"id":1},{"id":"a","typeId":"t"}]');
    expect(readCompareTray()).toEqual([{ id: 'a', typeId: 't' }]);
    window.localStorage.setItem('compare-tray', 'no es json');
    expect(readCompareTray()).toEqual([]);
  });

  it('descarta repetidos y los de otro tipo que el primero', () => {
    window.localStorage.setItem(
      'compare-tray',
      JSON.stringify([
        { id: 'a', typeId: 't' },
        { id: 'x', typeId: 'otro' },
        { id: 'a', typeId: 't' },
        { id: 'b', typeId: 't' },
      ]),
    );
    expect(readCompareTray()).toEqual([
      { id: 'a', typeId: 't' },
      { id: 'b', typeId: 't' },
    ]);
  });
});
