import { describe, expect, it } from 'vitest';
import { formatPriceCents } from './price';

// Intl separa la cifra y el símbolo con un espacio duro; se normaliza para leer mejor la prueba.
const plain = (text: string) => text.replace(/\s/g, ' ');

describe('formatPriceCents', () => {
  it('pasa de céntimos a euros con coma decimal y el símbolo detrás', () => {
    expect(plain(formatPriceCents(1299, 'es'))).toBe('12,99 €');
  });

  it('siempre con dos decimales', () => {
    expect(plain(formatPriceCents(3000, 'es'))).toBe('30,00 €');
    expect(plain(formatPriceCents(5, 'es'))).toBe('0,05 €');
    expect(plain(formatPriceCents(0, 'es'))).toBe('0,00 €');
  });

  it('separa los miles como en España (desde 5 cifras)', () => {
    expect(plain(formatPriceCents(1234567, 'es'))).toBe('12.345,67 €');
  });

  it('otro idioma usa sus propias cifras (preparado para ca, gl y eu)', () => {
    expect(plain(formatPriceCents(1299, 'ca'))).toBe('12,99 €');
  });
});
