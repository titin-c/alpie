import { describe, expect, it } from 'vitest';
import { containsKeyword, normalizeKeyword } from './keyword';

describe('frase principal (una URL = una palabra clave)', () => {
  it('se compara sin mayúsculas, tildes ni espacios de más', () => {
    expect(normalizeKeyword('  Botas de  Fútbol para NIÑOS ')).toBe('botas de futbol para ninos');
    expect(normalizeKeyword(undefined)).toBe('');
  });
  it('la principal está en el H1 aunque cambien tildes o mayúsculas', () => {
    expect(
      containsKeyword('Qué talla de balón de fútbol necesitas', 'talla de balon de futbol'),
    ).toBe(true);
    expect(containsKeyword('Guantes de portero', 'guantes de portero niño')).toBe(false);
    expect(containsKeyword('Algo', '')).toBe(false);
  });
});
