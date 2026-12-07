import { Heart } from '@phosphor-icons/react/dist/ssr/Heart';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Icon } from './Icon';

describe('Icon', () => {
  it('sin label es decorativo: oculto a lectores de pantalla y sin foco', () => {
    const { container } = render(<Icon icon={Heart} />);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('role')).toBeNull();
    expect(svg.getAttribute('focusable')).toBe('false');
  });

  it('con label es una imagen con nombre', () => {
    const { getByRole } = render(<Icon icon={Heart} label="Guardado" />);
    expect(getByRole('img', { name: 'Guardado' })).toBeTruthy();
  });

  it('relleno solo cuando se pide (corazón pulsado)', () => {
    const light = render(<Icon icon={Heart} />).container.innerHTML;
    const filled = render(<Icon icon={Heart} filled />).container.innerHTML;
    expect(filled).not.toBe(light);
  });
});
