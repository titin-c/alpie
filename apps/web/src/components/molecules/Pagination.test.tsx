import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithIntl } from '@/test/intl';
import { Pagination } from './Pagination';

// Fuera de Next la barra final no se añade (trailingSlash); la URL completa se comprueba en e2e.
const noSlash = (href: string | null) => href?.replace(/\/$/, '');

describe('Pagination ("Página 1 · Página 2")', () => {
  it('nav "Páginas" con un enlace rastreable a cada página; la actual con aria-current', async () => {
    await renderWithIntl(
      <Pagination basePath={['botas-de-futbol']} page={2} pageCount={3} locale="es" />,
    );
    const nav = screen.getByRole('navigation', { name: 'Páginas' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((l) => [l.textContent, noSlash(l.getAttribute('href'))])).toEqual([
      ['Página 1', '/botas-de-futbol'],
      ['Página 2', '/botas-de-futbol/pagina/2'],
      ['Página 3', '/botas-de-futbol/pagina/3'],
    ]);
    expect(within(nav).getByRole('link', { current: 'page' }).textContent).toBe('Página 2');
    expect(links.map((l) => l.getAttribute('data-track-id'))).toEqual([
      'listing-pagination:botas-de-futbol',
      'listing-pagination:botas-de-futbol-pagina-2',
      'listing-pagination:botas-de-futbol-pagina-3',
    ]);
  });

  it('los puntos separadores no se anuncian', async () => {
    await renderWithIntl(
      <Pagination basePath={['botas-de-futbol', 'ninos']} page={1} pageCount={2} locale="es" />,
    );
    const nav = screen.getByRole('navigation', { name: 'Páginas' });
    expect(within(nav).getAllByRole('listitem')).toHaveLength(2);
    expect(nav.querySelector('[aria-hidden="true"]')?.textContent).toBe('·');
    expect(nav.textContent).toBe('Página 1·Página 2');
  });

  it('una sola página: no se pinta', async () => {
    const { container } = await renderWithIntl(
      <Pagination basePath={['botas-de-futbol']} page={1} pageCount={1} locale="es" />,
    );
    expect(container.innerHTML).toBe('');
  });
});

describe('Pagination con muchas páginas (ronda 3, pregunta 1: B)', () => {
  const visible = (nav: HTMLElement) =>
    [...nav.querySelectorAll('li')].map((li) =>
      li.getAttribute('aria-hidden') === 'true' ? '…' : li.querySelector('a')!.textContent,
    );

  it('13 páginas, actual en medio: "1 · … · 4 · 5 · 6 · … · 13"; los "…" no son enlaces ni se anuncian', async () => {
    await renderWithIntl(
      <Pagination basePath={['botas-de-futbol']} page={5} pageCount={13} locale="es" />,
    );
    const nav = screen.getByRole('navigation', { name: 'Páginas' });
    expect(visible(nav)).toEqual([
      'Página 1',
      '…',
      'Página 4',
      'Página 5',
      'Página 6',
      '…',
      'Página 13',
    ]);
    // Solo se anuncian los enlaces: los huecos van ocultos para el lector de pantalla.
    expect(within(nav).getAllByRole('listitem')).toHaveLength(5);
    expect(within(nav).getAllByRole('link')).toHaveLength(5);
    expect(within(nav).getByRole('link', { current: 'page' }).textContent).toBe('Página 5');
  });
});
