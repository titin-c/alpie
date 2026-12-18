import { describe, expect, it } from 'vitest';
import { checkRevision, checkTexts, hasBlockingCheck } from './checks';

const ok = {
  title: 'Botas de fútbol para niños: cómo acertar',
  description: 'x'.repeat(130),
  body: 'Texto propio.',
};

describe('checkTexts (09b §8.2)', () => {
  it('textos correctos: sin avisos', () => {
    expect(checkTexts(ok)).toEqual([]);
  });
  it('precio en title o description bloquea', () => {
    const r = checkTexts({ ...ok, title: 'Botas por menos de 30 €' });
    expect(r).toContainEqual({ code: 'price_in_meta', level: 'block' });
    expect(hasBlockingCheck(r)).toBe(true);
    expect(
      checkTexts({ ...ok, description: `${'x'.repeat(120)} desde 25 euros` }).map((c) => c.code),
    ).toContain('price_in_meta');
  });
  it('"más vendidos" sin fuente bloquea; con fuente, no', () => {
    const body = 'Las botas más vendidas del año.';
    expect(checkTexts({ ...ok, body }).map((c) => c.code)).toContain('bestsellers_without_source');
    expect(checkTexts({ ...ok, body, hasBestsellerSource: true })).toEqual([]);
  });
  it('title largo y description fuera de 120-155 solo avisan', () => {
    const r = checkTexts({ ...ok, title: 'x'.repeat(61), description: 'corta' });
    expect(r).toEqual([
      { code: 'title_too_long', level: 'warn', value: 61 },
      { code: 'description_length', level: 'warn', value: 5 },
    ]);
    expect(hasBlockingCheck(r)).toBe(false);
  });
  it('con la marca, mide el title completo que pinta la web (17-qa B6)', () => {
    const title = 'Regalos de fútbol para niños de 12 años';
    const brandName = 'Marca de prueba larga';
    expect(checkTexts({ ...ok, title }).some((c) => c.code === 'title_too_long')).toBe(false);
    expect(checkTexts({ ...ok, title, brandName })).toContainEqual({
      code: 'title_too_long',
      level: 'warn',
      value: `${title} | ${brandName}`.length,
    });
  });
});

describe('checkRevision (editor por bloques)', () => {
  const seo = {
    keyword: 'talla de balón de fútbol',
    h1: 'Qué talla de balón de fútbol necesitas',
    title: 'Talla de balón de fútbol: guía por edades',
    description: 'x'.repeat(130),
  };
  const blocks = [{ type: 'short_answer', text: 'Respuesta.' }];
  it('revisión correcta: sin avisos', () => {
    expect(checkRevision({ seo, blocks, brandName: 'Marca' })).toEqual([]);
  });
  it('principal de otra página bloquea y dice cuál', () => {
    const r = checkRevision({
      seo,
      blocks,
      brandName: 'Marca',
      keywordOwners: [{ pageId: 'p', title: 'Otra guía', path: '/guias/otra/' }],
    });
    expect(r[0]).toEqual({
      code: 'keyword_taken',
      level: 'block',
      detail: 'Otra guía (/guias/otra/)',
    });
  });
  it('sin H1, bloque a medias o HTML bloquean; title largo y principal fuera del H1 avisan', () => {
    const r = checkRevision({
      seo: { ...seo, h1: '', title: 'x'.repeat(70) },
      blocks: [
        { type: 'faq', items: [{ question: '', answer: '' }] },
        { type: 'intro', text: '<b>x</b>' },
      ],
      brandName: 'Marca',
    });
    expect(r.filter((c) => c.level === 'block').map((c) => c.code)).toEqual([
      'missing_h1',
      'incomplete_block',
      'html_in_text',
    ]);
    expect(r.find((c) => c.code === 'incomplete_block')?.detail).toBe('1');
    expect(r.map((c) => c.code)).toContain('title_too_long');
    const notInH1 = checkRevision({ seo: { ...seo, h1: 'Otra cosa' }, blocks, brandName: 'M' });
    expect(notInH1.map((c) => c.code)).toEqual(['keyword_not_in_h1']);
    expect(
      checkRevision({ seo: { ...seo, keyword: '' }, blocks, brandName: 'M' }).map((c) => c.code),
    ).toEqual(['keyword_missing']);
  });
  it('"más vendidos" en un bloque cuenta; un bloque apagado no', () => {
    const text = [{ type: 'intro', text: 'Las botas más vendidas.' }];
    expect(checkRevision({ seo, blocks: text, brandName: 'M' }).map((c) => c.code)).toContain(
      'bestsellers_without_source',
    );
    expect(
      checkRevision({ seo, blocks: [{ ...text[0], enabled: false }], brandName: 'M' }),
    ).toEqual([]);
  });
});
