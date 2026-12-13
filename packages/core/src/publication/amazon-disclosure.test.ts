import { describe, expect, it } from 'vitest';
import { needsAmazonDisclosureAlert } from './amazon-disclosure';

const offer = (over: Partial<Parameters<typeof needsAmazonDisclosureAlert>[0][number]> = {}) => ({
  network: 'amazon',
  productStatus: 'published' as const,
  isExample: false,
  ...over,
});

describe('needsAmazonDisclosureAlert', () => {
  it('oferta real de Amazon publicada y frase apagada: aviso', () => {
    expect(needsAmazonDisclosureAlert([offer()], false)).toBe(true);
    expect(needsAmazonDisclosureAlert([offer({ productStatus: 'basic' })], false)).toBe(true);
  });
  it('con el alta en Amazon Afiliados (frase encendida): sin aviso', () => {
    expect(needsAmazonDisclosureAlert([offer()], true)).toBe(false);
  });
  it('borradores, retiradas y otras tiendas no cuentan', () => {
    expect(
      needsAmazonDisclosureAlert(
        [
          offer({ productStatus: 'draft' }),
          offer({ productStatus: 'retired' }),
          offer({ network: 'awin' }),
        ],
        false,
      ),
    ).toBe(false);
  });
  it('las de ejemplo solo cuentan si se pide (panel con datos de ejemplo)', () => {
    expect(needsAmazonDisclosureAlert([offer({ isExample: true })], false)).toBe(false);
    expect(
      needsAmazonDisclosureAlert([offer({ isExample: true })], false, { includeExamples: true }),
    ).toBe(true);
  });
});
