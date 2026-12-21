import { describe, expect, it } from 'vitest';
import { findBlock, isBlock, parseBlocks, parseSeo } from './blocks';

describe('bloques de contenido (ronda 11A)', () => {
  it('acepta los bloques con la forma de su tipo', () => {
    expect(isBlock({ type: 'short_answer', text: 'Breve.', what_to_look_at: ['Campo'] })).toBe(
      true,
    );
    expect(isBlock({ type: 'finder_cta' })).toBe(true);
    expect(isBlock({ type: 'finder_cta', audience: 'self' })).toBe(true);
    expect(isBlock({ type: 'product_list', enabled: true })).toBe(true);
    expect(
      isBlock({ type: 'link_list', role: 'related', items: [{ page_id: 'p1', title: 'X' }] }),
    ).toBe(true);
  });
  it('rechaza tipos desconocidos y campos que faltan o no valen', () => {
    expect(isBlock({ type: 'carrusel_raro' })).toBe(false);
    expect(isBlock({ type: 'short_answer' })).toBe(false);
    expect(isBlock({ type: 'short_answer', text: '   ' })).toBe(false);
    expect(isBlock({ type: 'link_list', role: 'otro', items: [] })).toBe(false);
    expect(isBlock({ type: 'faq', items: [{ question: '¿Sí?' }] })).toBe(false);
    expect(isBlock({ type: 'finder_cta', enabled: 'no' })).toBe(false);
    expect(isBlock({ type: 'finder_cta', audience: 'nino' })).toBe(false);
    expect(isBlock(null)).toBe(false);
  });
  it('parseBlocks deja fuera los apagados y cuenta los que no valen', () => {
    const { blocks, invalid } = parseBlocks([
      { type: 'intro', text: 'Hola' },
      { type: 'intro', text: 'Apagado', enabled: false },
      { type: 'nada' },
    ]);
    expect(blocks).toEqual([{ type: 'intro', text: 'Hola' }]);
    expect(invalid).toBe(1);
    expect(parseBlocks('no es una lista')).toEqual({ blocks: [], invalid: 1 });
    expect(parseBlocks(null)).toEqual({ blocks: [], invalid: 0 });
  });
  it('parseSeo solo lee los textos conocidos y no vacíos', () => {
    expect(parseSeo({ title: ' T ', h1: '', otro: 'x', description: 3 })).toEqual({ title: 'T' });
    expect(parseSeo(null)).toEqual({});
  });
  it('findBlock busca por tipo y papel', () => {
    const blocks = parseBlocks([
      { type: 'product_list', role: 'selection', product_ids: ['a'] },
      { type: 'product_list', role: 'alternatives', product_ids: ['b'] },
    ]).blocks;
    expect(findBlock(blocks, 'product_list', 'alternatives')?.product_ids).toEqual(['b']);
    expect(findBlock(blocks, 'faq')).toBeUndefined();
  });
});
