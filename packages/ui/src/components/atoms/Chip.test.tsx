import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Chip } from './Chip';

describe('Chip (filtro activo)', () => {
  it('el nombre lo pone quien lo usa; la X no se anuncia', () => {
    render(<Chip aria-label="Quitar filtro: Velcro">Velcro</Chip>);
    const chip = screen.getByRole('button', { name: 'Quitar filtro: Velcro' });
    expect(chip.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('sin X cuando no se puede quitar ("Quitar todos")', () => {
    render(
      <Chip variant="secondary" removable={false}>
        Quitar todos
      </Chip>,
    );
    expect(screen.getByRole('button', { name: 'Quitar todos' }).querySelector('svg')).toBeNull();
  });

  it('pulsarlo dispara la acción', async () => {
    const onClick = vi.fn();
    render(<Chip onClick={onClick}>Velcro</Chip>);
    await userEvent.click(screen.getByRole('button', { name: 'Velcro' }));
    expect(onClick).toHaveBeenCalledOnce();
  });
});
