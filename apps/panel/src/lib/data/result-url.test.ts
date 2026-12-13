import { describe, expect, it } from 'vitest';
import { withResult } from './result-url';

describe('withResult', () => {
  it('añade el resultado y conserva los filtros', () => {
    expect(withResult('/review?motivo=out_of_scope', { hecho: 'approve', cambio: 'c1' })).toBe(
      '/review?motivo=out_of_scope&hecho=approve&cambio=c1',
    );
  });
  it('quita el resultado anterior y los valores vacíos', () => {
    expect(
      withResult('/changes?hecho=undo&error=x', { error: 'undo_conflict', detalle: undefined }),
    ).toBe('/changes?error=undo_conflict');
  });
});
