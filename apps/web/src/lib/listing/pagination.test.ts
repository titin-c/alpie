import { describe, expect, it } from 'vitest';
import { getCatalogSource } from '@repo/db/catalog';
import { pageCount, pagedHref, pagedPath, pageOffset, parsePagedPath } from './pagination';

describe('paginación rastreable: /{categoria}/pagina/{n}/ (03 §7.2)', () => {
  it('reconoce la página numerada en hubs, subcategorías y secciones', () => {
    expect(parsePagedPath(['botas-de-futbol', 'pagina', '2'], 'es')).toEqual({
      kind: 'page',
      basePath: ['botas-de-futbol'],
      page: 2,
    });
    expect(parsePagedPath(['botas-de-futbol', 'ninos', 'pagina', '12'], 'es')).toEqual({
      kind: 'page',
      basePath: ['botas-de-futbol', 'ninos'],
      page: 12,
    });
    expect(parsePagedPath(['nike', 'pagina', '1'], 'es')).toEqual({
      kind: 'page',
      basePath: ['nike'],
      page: 1,
    });
  });

  it('rutas normales: sin paginación (la portada no se pagina: /pagina/2/ es una ruta más)', () => {
    expect(parsePagedPath(['botas-de-futbol'], 'es')).toEqual({ kind: 'plain' });
    expect(parsePagedPath(['botas-de-futbol', 'ninos'], 'es')).toEqual({ kind: 'plain' });
    expect(parsePagedPath(['pagina', '2'], 'es')).toEqual({ kind: 'plain' });
    expect(parsePagedPath(['botas-de-futbol', 'paginas', '2'], 'es')).toEqual({ kind: 'plain' });
  });

  it('número mal escrito: inválido (404), nunca otra página', () => {
    for (const n of ['0', '02', '-1', '2a', '1.5', '', '9999999']) {
      expect(parsePagedPath(['botas-de-futbol', 'pagina', n], 'es'), n).toEqual({
        kind: 'invalid',
      });
    }
  });

  it('24 productos por página', () => {
    expect(pageCount(0)).toBe(1);
    expect(pageCount(24)).toBe(1);
    expect(pageCount(25)).toBe(2);
    expect(pageCount(48)).toBe(2);
    expect(pageCount(49)).toBe(3);
    expect(pageOffset(1)).toBe(0);
    expect(pageOffset(3)).toBe(48);
  });

  it('la página 1 es la URL sin número', () => {
    expect(pagedPath(['botas-de-futbol'], 1, 'es')).toEqual(['botas-de-futbol']);
    expect(pagedPath(['botas-de-futbol', 'ninos'], 2, 'es')).toEqual([
      'botas-de-futbol',
      'ninos',
      'pagina',
      '2',
    ]);
    expect(pagedHref(['nike'], 3, 'es')).toEqual({ kind: 'path', path: ['nike', 'pagina', '3'] });
  });

  it('ninguna página de catálogo usa el segmento reservado "pagina"', async () => {
    const paths = await getCatalogSource().listPrebuiltCatalogPaths('es');
    expect(paths.length).toBeGreaterThan(0);
    for (const path of paths) expect(path).not.toContain('pagina');
  });
});
