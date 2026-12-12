import { screen, within } from '@testing-library/react';
import { brand } from '@repo/brand/brand';
import { describe, expect, it } from 'vitest';
import { renderWithIntl } from '@/test/intl';
import { SiteFooter } from './SiteFooter';

const noSlash = (href: string | null) => href?.replace(/\/$/, '');

describe('SiteFooter (pie; PENDIENTES §18.5)', () => {
  const columns = [
    {
      title: 'Guías',
      links: [{ label: 'Talla de balón', href: { kind: 'path', path: ['talla-de-balon'] } }],
    },
  ] as Parameters<typeof SiteFooter>[0]['columns'];

  it('copyright con el año del sistema y el nombre de la marca configurada', async () => {
    await renderWithIntl(<SiteFooter columns={columns} />);
    expect(screen.getByText(`© ${new Date().getFullYear()} ${brand.name}`)).toBeTruthy();
  });

  it('enlaces a los textos legales con su data-track-id', async () => {
    await renderWithIntl(<SiteFooter columns={columns} />);
    const nav = screen.getByRole('navigation', { name: 'Textos legales' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((l) => [l.textContent, noSlash(l.getAttribute('href'))])).toEqual([
      ['Aviso legal', '/aviso-legal'],
      ['Privacidad', '/privacidad'],
      ['Cookies', '/cookies'],
    ]);
    expect(links.map((l) => l.getAttribute('data-track-id'))).toEqual([
      'footer-legal:aviso-legal',
      'footer-legal:privacidad',
      'footer-legal:cookies',
    ]);
  });

  it('grosores: texto y enlaces a 300, rótulos a 500 (nunca más de 600 salvo el logo)', async () => {
    const { container } = await renderWithIntl(<SiteFooter columns={columns} />);
    const footer = container.querySelector('footer')!;
    expect(footer.className).toMatch(/\bfont-light\b/);
    expect(screen.getByRole('heading', { name: 'Guías' }).className).toMatch(/\bfont-medium\b/);
    expect(screen.getByRole('link', { name: 'Talla de balón' }).className).toMatch(
      /\bfont-light\b/,
    );
  });

  it('frase general de afiliación siempre; la de Amazon, no sin el alta en el programa', async () => {
    await renderWithIntl(<SiteFooter columns={columns} />);
    const affiliate = screen.getByText(/la tienda nos paga una pequeña comisión/);
    // Variante del pie: base.css la oculta si la página pinta la suya junto a los botones (6 B).
    expect(affiliate.getAttribute('data-affiliate')).toBe('footer');
    expect(screen.queryByText(brand.amazonDisclosure)).toBeNull();
  });

  it('marca de bloque oscuro: se pega al bloque oscuro anterior (§18.4)', async () => {
    const { container } = await renderWithIntl(<SiteFooter columns={columns} />);
    const footer = container.querySelector('footer')!;
    expect(footer.hasAttribute('data-dark-section')).toBe(true);
    expect(footer.className).toMatch(/\bafter-dark:mt-0\b/);
  });
});
