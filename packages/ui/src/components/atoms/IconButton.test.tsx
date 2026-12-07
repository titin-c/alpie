import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { IconButton } from './IconButton';

describe('IconButton', () => {
  it('tiene nombre accesible y title aunque solo lleve icono', () => {
    render(
      <IconButton label="Compartir">
        <svg aria-hidden="true" />
      </IconButton>,
    );
    const button = screen.getByRole('button', { name: 'Compartir' });
    expect(button.getAttribute('title')).toBe('Compartir');
    expect(button.getAttribute('type')).toBe('button');
  });

  it('responde al teclado', async () => {
    const onClick = vi.fn();
    render(
      <IconButton label="Cerrar" onClick={onClick}>
        <svg aria-hidden="true" />
      </IconButton>,
    );
    screen.getByRole('button', { name: 'Cerrar' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledOnce();
  });
});
