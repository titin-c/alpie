import { describe, expect, it } from 'vitest';
import { hreflangAlternates } from './hreflang';

const es = { locale: 'es', url: 'https://web.example/botas-de-futbol/', published: true };
const ca = { locale: 'ca', url: 'https://web.example/ca/botes-de-futbol/', published: true };

describe('hreflangAlternates (15-seo M9)', () => {
  it('con un solo idioma no emite nada', () => {
    expect(hreflangAlternates([es])).toBeUndefined();
  });
  it('solo idiomas publicados', () => {
    expect(hreflangAlternates([es, { ...ca, published: false }])).toBeUndefined();
  });
  it('con dos idiomas: cada uno y x-default al castellano', () => {
    expect(hreflangAlternates([es, ca])).toEqual({
      'es-ES': es.url,
      'ca-ES': ca.url,
      'x-default': es.url,
    });
  });
});
