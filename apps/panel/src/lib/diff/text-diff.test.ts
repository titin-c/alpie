import { describe, expect, it } from 'vitest';
import { diffWords } from './text-diff';

describe('diffWords', () => {
  it('textos iguales: una sola parte sin cambios', () => {
    expect(diffWords('Guantes de portero', 'Guantes de portero')).toEqual([
      { kind: 'same', text: 'Guantes de portero' },
    ]);
  });
  it('marca lo añadido y lo quitado por palabras', () => {
    const parts = diffWords('Guantes de portero baratos', 'Guantes de portero para niños');
    expect(parts.filter((p) => p.kind === 'removed').map((p) => p.text.trim())).toEqual([
      'baratos',
    ]);
    expect(
      parts
        .filter((p) => p.kind === 'added')
        .map((p) => p.text)
        .join(''),
    ).toContain('para niños');
  });
  it('desde vacío (primera revisión): todo añadido', () => {
    expect(diffWords('', 'Texto nuevo')).toEqual([{ kind: 'added', text: 'Texto nuevo' }]);
  });
});
