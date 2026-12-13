import { describe, expect, it } from 'vitest';
import { safeDecode, safeDecodeAll } from './safe-decode';

describe('safeDecode (13-security B-1)', () => {
  it('decodifica lo válido y devuelve null con la codificación rota', () => {
    expect(safeDecode('ni%C3%B1os')).toBe('niños');
    expect(safeDecode('%E0%A4%A')).toBeNull();
    expect(safeDecodeAll(['botas-de-futbol', '%E0%A4%A'])).toBeNull();
    expect(safeDecodeAll(['botas-de-futbol', 'ninos'])).toEqual(['botas-de-futbol', 'ninos']);
  });
});
