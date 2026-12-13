import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithIntl } from '@/test/intl';
import { PriceCheck } from './PriceCheck';

// Hora del dispositivo fija: 7 dic 2026, 13:00 en Madrid.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-07T12:00:00Z'));
});
afterEach(() => {
  vi.useRealTimers();
});

describe('PriceCheck (aviso de precio)', () => {
  it('comprobado hoy: reloj con "Precio comprobado hoy a las 9:40"', async () => {
    await renderWithIntl(<PriceCheck checkedAt="2026-12-07T08:40:00Z" stale={false} />);
    expect(screen.getByRole('button', { name: 'Precio comprobado hoy a las 9:40' })).toBeTruthy();
  });

  it('más de 24 h: "puede haber cambiado" y el texto relativo visible', async () => {
    const { container } = await renderWithIntl(
      <PriceCheck checkedAt="2026-12-04T10:00:00Z" stale />,
    );
    expect(
      screen.getByRole('button', {
        name: 'Precio comprobado hace 3 días: puede haber cambiado. Confírmalo en la tienda.',
      }),
    ).toBeTruthy();
    expect(container.querySelector('time')?.textContent).toBe('hace 3 días');
    expect(container.querySelector('time')?.getAttribute('dateTime')).toBe('2026-12-04T10:00:00Z');
    // Opción C (08-12-2026): aviso corto sin fondo, en naranja oscuro.
    const alert = container.querySelector('[data-tone="short"]')!;
    expect(alert.className).toMatch(/\btext-alert-text\b/);
    expect(alert.className).not.toMatch(/\bbg-/);
  });

  it('la nota se abre con el foco y se cierra con Escape sin mover el foco', async () => {
    await renderWithIntl(<PriceCheck checkedAt="2026-12-07T08:40:00Z" stale={false} />);
    const button = screen.getByRole('button', { name: /comprobado hoy/ });
    const tooltip = screen.getByRole('tooltip', { hidden: true });
    expect(tooltip.hidden).toBe(true);
    await userEvent.tab();
    expect(document.activeElement).toBe(button);
    // Sin aria-describedby: la nota repite el nombre (14-accessibility b2).
    expect(button.hasAttribute('aria-describedby')).toBe(false);
    await userEvent.keyboard('{Escape}');
    expect(tooltip.hidden).toBe(true);
    expect(document.activeElement).toBe(button);
  });
});
