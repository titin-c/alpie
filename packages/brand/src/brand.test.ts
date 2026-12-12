import { describe, expect, it } from 'vitest';
import { amazonDisclosureText, brand } from './brand';

describe('frase de Amazon (alta en Amazon Afiliados; PENDIENTES §18.5)', () => {
  it('sin alta (valor por defecto) no hay frase', () => {
    expect(brand.amazonAssociatesEnrolled).toBe(false);
    expect(amazonDisclosureText()).toBeNull();
    expect(amazonDisclosureText({ ...brand, amazonAssociatesEnrolled: false })).toBeNull();
  });

  it('con el alta, la frase configurada', () => {
    expect(amazonDisclosureText({ ...brand, amazonAssociatesEnrolled: true })).toBe(
      brand.amazonDisclosure,
    );
  });
});
