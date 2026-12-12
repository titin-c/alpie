import { describe, expect, it } from 'vitest';
import { getCatalogSource } from '@repo/db/catalog';
import {
  pageCount,
  pagedHref,
  pagedPath,
  pageOffset,
  pageWindow,
  parsePagedPath,
  withFirstPageContent,
} from './pagination';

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

describe('pageWindow: pie de páginas recortado (ronda 3, pregunta 1: B)', () => {
  const show = (page: number, count: number) =>
    pageWindow(page, count)
      .map((n) => (typeof n === 'number' ? String(n) : '…'))
      .join(' · ');

  it('1 y 2 páginas', () => {
    expect(show(1, 1)).toBe('1');
    expect(show(1, 2)).toBe('1 · 2');
    expect(show(2, 2)).toBe('1 · 2');
  });

  it('7 páginas: todas, sin "…", esté donde esté la actual', () => {
    for (const page of [1, 4, 7]) expect(show(page, 7)).toBe('1 · 2 · 3 · 4 · 5 · 6 · 7');
  });

  it('13 páginas: primera, última y vecinas de la actual con "…"', () => {
    expect(show(1, 13)).toBe('1 · 2 · … · 13');
    expect(show(13, 13)).toBe('1 · … · 12 · 13');
    expect(show(5, 13)).toBe('1 · … · 4 · 5 · 6 · … · 13');
    expect(show(7, 13)).toBe('1 · … · 6 · 7 · 8 · … · 13');
    expect(show(12, 13)).toBe('1 · … · 11 · 12 · 13');
  });

  it('un "…" nunca sustituye a una sola página', () => {
    expect(show(3, 13)).toBe('1 · 2 · 3 · 4 · … · 13');
    expect(show(4, 13)).toBe('1 · 2 · 3 · 4 · 5 · … · 13');
    expect(show(10, 13)).toBe('1 · … · 9 · 10 · 11 · 12 · 13');
  });

  it('8 páginas, primer caso que recorta', () => {
    expect(show(1, 8)).toBe('1 · 2 · … · 8');
    expect(show(4, 8)).toBe('1 · 2 · 3 · 4 · 5 · … · 8');
  });
});

describe('withFirstPageContent: textos de la categoría solo en la página 1 (pregunta 2: A)', () => {
  const data = {
    shortAnswer: { text: 'x', whatToLookAt: [] },
    related: [{ title: 'a' }],
    faq: [{ question: 'q', answer: 'a' }],
    h1: 'Botas',
  };
  it('página 1: sin cambios', () => {
    expect(withFirstPageContent(data, 1)).toBe(data);
  });
  it('página 2 y siguientes: sin Respuesta corta, relacionadas ni preguntas (ni su FAQPage)', () => {
    expect(withFirstPageContent(data, 2)).toEqual({
      shortAnswer: null,
      related: [],
      faq: [],
      h1: 'Botas',
    });
  });
});
