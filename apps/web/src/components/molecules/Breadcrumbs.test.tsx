import type { Crumb } from '@repo/db/catalog-types';
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithIntl } from '@/test/intl';
import { Breadcrumbs } from './Breadcrumbs';

const items: Crumb[] = [
  { label: 'Inicio', href: { kind: 'home' } },
  { label: 'Botas de fútbol', href: { kind: 'path', path: ['botas-de-futbol'] } },
  { label: 'Para niños y niñas', href: { kind: 'path', path: ['botas-de-futbol', 'ninos'] } },
];

describe('Breadcrumbs (migas)', () => {
  // Fuera de Next la barra final no se añade (trailingSlash); la URL completa se comprueba en e2e.
  const noSlash = (href: string | null) => (href === '/' ? href : href?.replace(/\/$/, ''));

  it('nav con nombre y lista ordenada de enlaces con sus URL', async () => {
    await renderWithIntl(<Breadcrumbs items={items} lastIsCurrent />);
    const nav = screen.getByRole('navigation', { name: 'Migas de pan' });
    const links = within(nav).getAllByRole('link');
    expect(within(nav).getByRole('list').tagName).toBe('OL');
    expect(links.map((l) => [l.textContent, noSlash(l.getAttribute('href'))])).toEqual([
      ['Inicio', '/'],
      ['Botas de fútbol', '/botas-de-futbol'],
      ['Para niños y niñas', '/botas-de-futbol/ninos'],
    ]);
  });

  it('listado: la última es la página actual (aria-current="page")', async () => {
    await renderWithIntl(<Breadcrumbs items={items} lastIsCurrent />);
    const current = screen.getByRole('link', { current: 'page' });
    expect(current.textContent).toBe('Para niños y niñas');
  });

  it('ficha: ninguna es la actual (la ficha no está en las migas)', async () => {
    await renderWithIntl(<Breadcrumbs items={items} lastIsCurrent={false} />);
    expect(screen.queryByRole('link', { current: 'page' })).toBeNull();
  });

  it('comparador: la página actual va como texto al final, sin enlace', async () => {
    await renderWithIntl(
      <Breadcrumbs items={items.slice(0, 2)} lastIsCurrent={false} currentLabel="Comparar" />,
    );
    const nav = screen.getByRole('navigation', { name: 'Migas de pan' });
    expect(within(nav).getAllByRole('link')).toHaveLength(2);
    const current = within(nav).getByText('Comparar');
    expect(current.getAttribute('aria-current')).toBe('page');
    expect(current.tagName).toBe('SPAN');
  });

  it('los separadores no se anuncian', async () => {
    const { container } = await renderWithIntl(<Breadcrumbs items={items} lastIsCurrent />);
    for (const span of container.querySelectorAll('li > span')) {
      expect(span.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('en móvil los niveles que no se ven siguen al alcance del lector de pantalla (sr-only, no hidden)', async () => {
    const { container } = await renderWithIntl(<Breadcrumbs items={items} lastIsCurrent />);
    const lis = [...container.querySelectorAll('li')];
    for (const li of lis) expect(li.classList.contains('hidden')).toBe(false);
    expect(lis.filter((li) => li.classList.contains('sr-only'))).toHaveLength(2);
  });
});
