import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox } from './Checkbox';

describe('Checkbox (filtro)', () => {
  it('la etiqueta está asociada a la casilla e incluye el recuento', () => {
    render(<Checkbox label="Velcro" count={3} />);
    const box = screen.getByRole('checkbox', { name: /Velcro/ });
    expect(box.closest('label')?.textContent).toBe('Velcro(3)');
  });

  it('pulsar la etiqueta marca la casilla', async () => {
    const onChange = vi.fn();
    render(<Checkbox label="Velcro" count={3} onChange={onChange} />);
    await userEvent.click(screen.getByText('Velcro'));
    expect(onChange).toHaveBeenCalledOnce();
    expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(true);
  });

  it('con recuento 0 queda desactivada', () => {
    render(<Checkbox label="Pista o pabellón (IC)" count={0} />);
    expect((screen.getByRole('checkbox') as HTMLInputElement).disabled).toBe(true);
  });

  it('puede ser de opción única (radio) con nombre de grupo', () => {
    render(
      <>
        <Checkbox type="radio" name="sort" label="Nuestro orden" />
        <Checkbox type="radio" name="sort" label="Precio: de menor a mayor" />
      </>,
    );
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(2);
    expect(radios.every((r) => r.getAttribute('name') === 'sort')).toBe(true);
  });
});
