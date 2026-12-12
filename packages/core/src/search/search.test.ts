import { describe, expect, it } from 'vitest';
import {
  applySynonyms,
  buildIndex,
  editDistance,
  normalize,
  related,
  search,
  stem,
  tokenize,
} from './search';

const synonyms = [
  { canonical: 'zapatillas de fútbol sala', variants: ['bambas', 'futsal', 'bambas de fútbol'] },
  { canonical: 'balón', variants: ['pelota'] },
];
const index = buildIndex([
  { id: 'r', title: 'Regalos de fútbol para niños de 11 y 12 años', data: 'regalos-12' },
  { id: 'z', title: 'Zapatillas de fútbol sala', data: 'sala' },
  { id: 'e', title: 'Espinilleras de fútbol', data: 'espinilleras' },
  { id: 'b', title: 'Balón de fútbol talla 4', keywords: 'balones', data: 'balon-4' },
  { id: 'm', title: 'Bota multitacos niño', keywords: 'botas césped artificial', data: 'bota' },
]);

describe('normalización', () => {
  it('sin tildes, minúsculas y singular', () => {
    expect(normalize('Balón TALLA 4')).toBe('balon talla 4');
    expect(stem('balones')).toBe('balon');
    expect(stem('botas')).toBe('bota');
    expect(tokenize('Regalos para 12 años')).toEqual(['regalo', '12', 'ano']);
  });
  it('distancia de edición con tope', () => {
    expect(editDistance('espinilera', 'espinillera')).toBe(1);
    expect(editDistance('abc', 'xyzxyz', 2)).toBe(3);
  });
});

describe('search', () => {
  it('encuentra con palabras en otro orden, sin tildes y en plural', () => {
    expect(search(index, 'regalo 12 anos', synonyms).matches).toEqual(['regalos-12']);
    expect(search(index, 'balones', synonyms).matches).toEqual(['balon-4']);
  });
  it('sinónimos: busca la forma principal y lo dice', () => {
    const r = search(index, 'bambas', synonyms);
    expect(r.synonym).toBe('zapatillas de fútbol sala');
    expect(r.matches).toEqual(['sala']);
    expect(applySynonyms('pelota talla 4', synonyms).text).toBe('balon talla 4');
  });
  it('corrige faltas y enseña la palabra con tildes', () => {
    const r = search(index, 'espinileras', synonyms);
    expect(r.correction).toBe('espinilleras');
    expect(r.matches).toEqual(['espinilleras']);
  });
  it('"Buscar solo": sin corrección', () => {
    const r = search(index, 'espinileras', synonyms, { exact: true });
    expect(r.correction).toBeNull();
    expect(r.matches).toEqual([]);
  });
  it('principio de palabra mientras se escribe', () => {
    expect(search(index, 'multit', synonyms).matches).toEqual(['bota']);
  });
  it('sin resultados: relacionados por alguna palabra', () => {
    expect(search(index, 'camiseta retro', synonyms).matches).toEqual([]);
    expect(related(index, 'regalo camiseta', 3)).toEqual(['regalos-12']);
  });
});
