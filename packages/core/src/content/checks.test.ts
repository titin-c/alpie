import { describe, expect, it } from 'vitest';
import { checkTexts, hasBlockingCheck } from './checks';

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
