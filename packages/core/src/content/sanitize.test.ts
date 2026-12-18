import { describe, expect, it } from 'vitest';
import { hasHtml, sanitizeLines, sanitizeParagraphs, sanitizeText } from './sanitize';

describe('sanitizeText (nada de HTML libre)', () => {
  it('quita etiquetas, comentarios y controles; deja el texto', () => {
    expect(sanitizeText('<b>Botas</b> <script>alert(1)</script>de niño<!-- x -->', 'text')).toBe(
      'Botas alert(1)de niño',
    );
    expect(sanitizeText('Hola\u0000\u200B mundo', 'text')).toBe('Hola mundo');
  });
  it('lo que parece el principio de una etiqueta se neutraliza; "<30" no se toca', () => {
    expect(sanitizeText('a<b', 'text')).toBe('a‹b');
    expect(sanitizeText('menos de <30 €', 'text')).toBe('menos de <30 €');
  });
  it('una línea junta los espacios; varias líneas conservan una línea en blanco como mucho', () => {
    expect(sanitizeText('  dos   espacios \n y salto ', 'title')).toBe('dos espacios y salto');
    expect(sanitizeText('uno\n\n\n\ndos', 'text', { multiline: true })).toBe('uno\n\ndos');
  });
  it('corta al largo máximo de su tipo', () => {
    expect(sanitizeText('x'.repeat(500), 'keyword')).toHaveLength(120);
    expect(sanitizeText(42, 'text')).toBe('');
  });
});

describe('listas y párrafos', () => {
  it('una línea por elemento, sin vacías', () => {
    expect(sanitizeLines('Agarre\n\n  Cierre \n<i>Talla</i>', 'label')).toEqual([
      'Agarre',
      'Cierre',
      'Talla',
    ]);
  });
  it('párrafos separados por una línea en blanco', () => {
    expect(sanitizeParagraphs('Uno\nsigue\n\nDos\n\n\n')).toEqual(['Uno sigue', 'Dos']);
  });
  it('hasHtml detecta etiquetas también dentro de JSON', () => {
    expect(hasHtml(JSON.stringify({ text: '<img src=x>' }))).toBe(true);
    expect(hasHtml(JSON.stringify({ text: 'menos de <30 €' }))).toBe(false);
  });
});
