import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button, buttonClassName } from './Button';

describe('Button', () => {
  it('es un <button type="button"> por defecto (no envía formularios sin querer)', () => {
    render(<Button>Filtrar</Button>);
    expect(screen.getByRole('button', { name: 'Filtrar' }).getAttribute('type')).toBe('button');
  });

  it('respeta type="submit" cuando se pide', () => {
    render(<Button type="submit">Buscar</Button>);
    expect(screen.getByRole('button', { name: 'Buscar' }).getAttribute('type')).toBe('submit');
  });

  it('responde al clic, a Intro y a Espacio', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Aplicar</Button>);
    const button = screen.getByRole('button', { name: 'Aplicar' });
    await userEvent.click(button);
    button.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('desactivado no responde', async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Aplicar
      </Button>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Aplicar' }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('el icono es decorativo: no cambia el nombre accesible', () => {
    render(<Button icon={<svg aria-hidden="true" />}>Ver más botas</Button>);
    expect(screen.getByRole('button', { name: 'Ver más botas' })).toBeTruthy();
  });

  it('pasa aria-pressed y data-track-id', () => {
    render(
      <Button aria-pressed data-track-id="zona:destino">
        Velcro
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Velcro', pressed: true });
    expect(button.getAttribute('data-track-id')).toBe('zona:destino');
  });
});

describe('buttonClassName', () => {
  it('cada variante y tamaño da clases distintas (un enlace puede parecer botón)', () => {
    const variants = new Set([
      buttonClassName({ variant: 'primary' }),
      buttonClassName({ variant: 'secondary' }),
      buttonClassName({ variant: 'secondary', filter: true }),
      buttonClassName({ size: 'md' }),
      buttonClassName({ size: 'sm' }),
      buttonClassName({ block: true }),
    ]);
    expect(variants.size).toBe(6);
  });
});
