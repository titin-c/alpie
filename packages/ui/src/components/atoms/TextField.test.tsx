import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SelectField, TextArea, TextField } from './TextField';

describe('TextField', () => {
  it('etiqueta visible unida al campo y ayuda en aria-describedby', () => {
    render(<TextField id="limite" label="Límite diario" hint="Fichas al día" />);
    const input = screen.getByLabelText('Límite diario');
    expect(input.getAttribute('aria-describedby')).toBe('limite-hint');
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  it('con error: aria-invalid y el mensaje unido al campo', () => {
    render(<TextArea id="c" label="Comentario" error="Escribe qué hay que cambiar" />);
    const field = screen.getByLabelText('Comentario');
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(field.getAttribute('aria-describedby')).toBe('c-error');
    expect(document.getElementById('c-error')?.textContent).toBe('Escribe qué hay que cambiar');
  });

  it('desplegable con sus opciones', () => {
    render(
      <SelectField id="rol" label="Rol" defaultValue="editor">
        <option value="admin">Administración</option>
        <option value="editor">Edición</option>
      </SelectField>,
    );
    expect((screen.getByLabelText('Rol') as HTMLSelectElement).value).toBe('editor');
  });
});
