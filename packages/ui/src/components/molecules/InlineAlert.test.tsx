import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InlineAlert } from './InlineAlert';

const first = (ui: React.ReactElement) => render(ui).container.firstElementChild as HTMLElement;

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

  it('aviso largo (opción C): sin fondo, línea naranja de 3 px, 12 px de aire y texto negro', () => {
    const el = first(<InlineAlert icon={<svg />}>La talla 33 no aparece disponible.</InlineAlert>);
    expect(el.className).not.toMatch(/\bbg-/);
    expect(el.className).toMatch(/\bborder-l-3\b/);
    expect(el.className).toMatch(/\bborder-alert-icon\b/);
    expect(el.className).toMatch(/\bpl-3\b/);
    expect(el.className).toMatch(/\btext-text\b/);
    expect(el.firstElementChild!.className).toMatch(/\btext-alert-icon\b/);
  });

  it('aviso corto (opción C): sin fondo ni línea, texto #A63A00 e icono #C84A00, 13 px 500', () => {
    const el = first(
      <InlineAlert tone="short" as="span" icon={<svg />}>
        Agotado
      </InlineAlert>,
    );
    expect(el.tagName).toBe('SPAN');
    expect(el.className).not.toMatch(/\bbg-|\bborder-/);
    expect(el.className).toMatch(/\btext-alert-text\b/);
    expect(el.className).toMatch(/\btext-xs\b/);
    expect(el.className).toMatch(/\bfont-medium\b/);
    expect(el.firstElementChild!.className).toMatch(/\btext-alert-icon\b/);
  });

  it('nota: negro, sin naranja', () => {
    const el = first(
      <InlineAlert tone="note" icon={<svg />}>
        a
      </InlineAlert>,
    );
    expect(el.className).not.toMatch(/alert/);
    expect(el.firstElementChild!.className).not.toMatch(/alert/);
  });
});
