import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithIntl } from '@/test/intl';
import { SaveButton } from './SaveButton';
import { SaveMessage } from './SaveMessage';

const saved = () => JSON.parse(window.localStorage.getItem('my-list') ?? '[]') as string[];

describe('SaveButton (corazón de Guardar)', () => {
  it('sin guardar: aria-pressed="false" y nombre con el producto', async () => {
    await renderWithIntl(<SaveButton productId="p1" productName="Bota A" />);
    const button = screen.getByRole('button', { name: 'Guardar en mi lista: Bota A' });
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });

  it('al pulsarlo: aria-pressed="true", se guarda en el dispositivo y se anuncia', async () => {
    await renderWithIntl(<SaveButton productId="p1" productName="Bota A" />);
    await userEvent.click(screen.getByRole('button', { name: 'Guardar en mi lista: Bota A' }));
    expect(screen.getByRole('button', { name: /Bota A/, pressed: true })).toBeTruthy();
    expect(saved()).toEqual(['p1']);
    expect(screen.getByRole('status').textContent).toContain('Guardado en tu lista.');
  });

  it('volver a pulsar lo quita y lo anuncia', async () => {
    await renderWithIntl(<SaveButton productId="p1" productName="Bota A" />);
    const button = screen.getByRole('button', { name: /Bota A/ });
    await userEvent.click(button);
    await userEvent.click(button);
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(saved()).toEqual([]);
    expect(screen.getByRole('status').textContent?.trim()).toBe('Quitado de tu lista.');
  });

  it('en filas, sin "Deshacer" oculto: se deshace pulsando otra vez el corazón (14-a11y B3)', async () => {
    await renderWithIntl(<SaveButton productId="p1" productName="Bota A" />);
    await userEvent.click(screen.getByRole('button', { name: /Bota A/ }));
    expect(screen.queryByRole('button', { name: 'Deshacer' })).toBeNull();
    expect(screen.getByRole('status').textContent?.trim()).toMatch(/Guardado/);
  });

  it('"Deshacer" visible (ficha) quita lo recién guardado', async () => {
    await renderWithIntl(
      <>
        <SaveButton productId="p1" productName="Bota A" messageSource="ficha" />
        <SaveMessage productId="p1" source="ficha" visible />
      </>,
    );
    await userEvent.click(screen.getByRole('button', { name: /Guardar/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(saved()).toEqual([]);
  });

  it('se puede usar con el teclado (Espacio)', async () => {
    await renderWithIntl(<SaveButton productId="p1" productName="Bota A" />);
    screen.getByRole('button', { name: /Bota A/ }).focus();
    await userEvent.keyboard(' ');
    expect(saved()).toEqual(['p1']);
  });

  it('dos corazones del mismo producto en la página van a la vez', async () => {
    await renderWithIntl(
      <>
        <SaveButton productId="p1" productName="Bota A" />
        <SaveButton productId="p1" productName="Bota A" />
      </>,
    );
    const [first, second] = screen.getAllByRole('button', { name: /Guardar en mi lista: Bota A/ });
    await userEvent.click(first!);
    expect(second!.getAttribute('aria-pressed')).toBe('true');
  });

  it('respeta lo ya guardado y no toca otros productos', async () => {
    window.localStorage.setItem('my-list', JSON.stringify(['p2']));
    await renderWithIntl(<SaveButton productId="p1" productName="Bota A" />);
    await userEvent.click(screen.getByRole('button', { name: /Bota A/ }));
    expect(saved()).toEqual(['p2', 'p1']);
  });

  it('lista estropeada en el dispositivo: no rompe, empieza de cero', async () => {
    window.localStorage.setItem('my-list', '{no es json');
    await renderWithIntl(<SaveButton productId="p1" productName="Bota A" />);
    const button = screen.getByRole('button', { name: /Bota A/ });
    expect(button.getAttribute('aria-pressed')).toBe('false');
    await userEvent.click(button);
    expect(saved()).toEqual(['p1']);
  });

  it('se entera de cambios hechos en otra pestaña', async () => {
    await renderWithIntl(<SaveButton productId="p1" productName="Bota A" />);
    window.localStorage.setItem('my-list', JSON.stringify(['p1']));
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'my-list' }));
    });
    expect(screen.getByRole('button', { name: /Bota A/ }).getAttribute('aria-pressed')).toBe(
      'true',
    );
  });

  it('si el dispositivo no deja guardar, avisa en consola y no rompe la página', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    await renderWithIntl(<SaveButton productId="p1" productName="Bota A" />);
    await userEvent.click(screen.getByRole('button', { name: /Bota A/ }));
    expect(error).toHaveBeenCalled();
    setItem.mockRestore();
    error.mockRestore();
  });

  it('ficha: nombre corto y mensaje aparte, visible, solo para su corazón', async () => {
    await renderWithIntl(
      <>
        <SaveButton productId="p1" productName="Bota A" messageSource="ficha" />
        <SaveMessage productId="p1" source="ficha" visible />
        <SaveButton productId="p1" productName="Bota A" />
      </>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Guardar en mi lista' }));
    const statuses = screen.getAllByRole('status');
    const visible = statuses.find((s) => !s.classList.contains('sr-only'))!;
    expect(visible.textContent).toMatch(/Guardado en tu lista/);
    // El otro corazón del mismo producto no repite el anuncio.
    expect(statuses.filter((s) => /Guardado/.test(s.textContent ?? ''))).toHaveLength(1);
  });

  it('el corazón guardado lleva el color de guardado en el propio icono', async () => {
    await renderWithIntl(<SaveButton productId="p1" productName="Bota A" />);
    await userEvent.click(screen.getByRole('button', { name: /Bota A/ }));
    expect(
      screen
        .getByRole('button', { name: /Bota A/ })
        .querySelector('svg')
        ?.getAttribute('class'),
    ).toMatch(/text-saved/);
  });
});
