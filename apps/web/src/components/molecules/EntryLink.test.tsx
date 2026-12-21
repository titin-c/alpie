import type { CollectionLinkData } from '@repo/db/catalog-types';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithIntl } from '@/test/intl';
import { EntryLink } from './EntryLink';

const entry = (path: string, title: string): CollectionLinkData => ({
  title,
  description: 'Descripción',
  href: { kind: 'path', path: [path] },
  photoDescription: null,
});

describe('EntryLink (accesos de la portada; ronda 14, 18-qa M4 B)', () => {
  it('cada acceso lleva su icono, decorativo, y el enlace se llama como su título', async () => {
    for (const [path, title] of [
      ['para-ninos-y-ninas', 'Para mi hijo o hija'],
      ['para-regalar', 'Para regalar'],
      ['para-mi', 'Para mí'],
    ] as const) {
      const { unmount } = await renderWithIntl(<EntryLink item={entry(path, title)} />);
      const link = screen.getByRole('link');
      // Icono del acceso + flecha, los dos ocultos al lector de pantalla.
      const icons = link.querySelectorAll('svg');
      expect(icons).toHaveLength(2);
      icons.forEach((svg) => expect(svg.getAttribute('aria-hidden')).toBe('true'));
      expect(link.textContent).toContain(title);
      expect(link.getAttribute('data-track-id')).toBe(`entry-link:${path}`);
      unmount();
    }
  });

  it('otra página: sin icono (solo la flecha)', async () => {
    await renderWithIntl(<EntryLink item={entry('botas-de-futbol', 'Botas')} />);
    expect(screen.getByRole('link').querySelectorAll('svg')).toHaveLength(1);
  });
});
