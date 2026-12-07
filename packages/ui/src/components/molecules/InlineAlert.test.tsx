import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InlineAlert } from './InlineAlert';

describe('InlineAlert', () => {
  it('con live se anuncia como región de estado', () => {
    render(<InlineAlert live>Agotado en esta talla</InlineAlert>);
    expect(screen.getByRole('status').textContent).toBe('Agotado en esta talla');
  });

  it('sin live no interrumpe al lector de pantalla', () => {
    render(<InlineAlert>Sin precio en nuestra web</InlineAlert>);
    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.getByText('Sin precio en nuestra web')).toBeTruthy();
  });

  it('aviso (alerta) y nota se distinguen', () => {
    const alert = render(<InlineAlert tone="alert">a</InlineAlert>).container.firstElementChild!;
    const note = render(<InlineAlert tone="note">a</InlineAlert>).container.firstElementChild!;
    expect(alert.className).not.toBe(note.className);
  });
});
