import { describe, expect, it } from 'vitest';
import { isAnomalousPrice, publicationCase, type PublicationInput } from './rules';

const full: PublicationInput = {
  hasEan: true,
  hasBrand: true,
  hasModel: true,
  hasImage: true,
  hasValidPrice: true,
  evaluativeText: false,
  conflictingData: false,
  anomalousPrice: false,
};

describe('publicationCase (CLAUDE.md, reglas de publicación)', () => {
  it('todo completo: se publica sola', () => {
    expect(publicationCase(full)).toBe('publish');
  });
  it('falta un dato no crítico (p. ej. el precio de Amazon sin API): ficha básica', () => {
    expect(publicationCase({ ...full, hasValidPrice: false })).toBe('basic');
    expect(publicationCase({ ...full, hasEan: false })).toBe('basic');
  });
  it('texto valorativo, datos contradictorios o precio anómalo: revisión', () => {
    expect(publicationCase({ ...full, evaluativeText: true })).toBe('review');
    expect(publicationCase({ ...full, conflictingData: true })).toBe('review');
    expect(publicationCase({ ...full, anomalousPrice: true })).toBe('review');
  });
});

describe('isAnomalousPrice', () => {
  it('más del doble o menos de la mitad', () => {
    expect(isAnomalousPrice(2000, 4100)).toBe(true);
    expect(isAnomalousPrice(2000, 900)).toBe(true);
    expect(isAnomalousPrice(2000, 2500)).toBe(false);
    expect(isAnomalousPrice(null, 2500)).toBe(false);
  });
});
