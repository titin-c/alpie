import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AMAZON_DISCLOSURE_ERROR,
  needsAmazonDisclosure,
  reportAmazonDisclosure,
} from './amazon-disclosure-guard';

const real = { isAmazon: true, isExample: false };
const example = { isAmazon: true, isExample: true };
const otherStore = { isAmazon: false, isExample: false };

describe('aviso de la frase de Amazon (PENDIENTES §18.5)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('oferta real de Amazon sin el alta: hace falta la frase', () => {
    expect(needsAmazonDisclosure([otherStore, real], false)).toBe(true);
  });

  it('con el alta, o solo con datos de ejemplo u otras tiendas, no avisa', () => {
    expect(needsAmazonDisclosure([real], true)).toBe(false);
    expect(needsAmazonDisclosure([example, otherStore], false)).toBe(false);
  });

  it('la bandera por defecto es la de @repo/brand (apagada): los datos de ejemplo no avisan', () => {
    expect(needsAmazonDisclosure([example])).toBe(false);
    expect(needsAmazonDisclosure([real])).toBe(true);
  });

  it('deja un error en el registro del servidor que nombra el ajuste y su archivo', () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const data = { offers: [real] };
    expect(reportAmazonDisclosure(data, (d) => d.offers)).toBe(data);
    expect(log).toHaveBeenCalledWith(AMAZON_DISCLOSURE_ERROR);
    expect(AMAZON_DISCLOSURE_ERROR).toMatch(/amazonAssociatesEnrolled: true/);
    expect(AMAZON_DISCLOSURE_ERROR).toMatch(/packages\/brand\/src\/brand\.ts/);
    log.mockClear();
    reportAmazonDisclosure({ offers: [example] }, (d) => d.offers);
    expect(log).not.toHaveBeenCalled();
  });
});
