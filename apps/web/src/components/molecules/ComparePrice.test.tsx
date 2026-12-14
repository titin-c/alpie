import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithIntl } from '@/test/intl';
import { ComparePrice } from './ComparePrice';

const product = { name: 'Bota X', slug: 'bota-x', isExample: false };

describe('ComparePrice (celda de precio del comparador)', () => {
  it('desde: tienda, salida real a /ir/ y "Todas las tiendas"', async () => {
    await renderWithIntl(
      <ComparePrice
        product={product}
        exampleNoteId="n"
        price={{
          kind: 'from',
          fromCents: 1999,
          status: 'checked',
          checkedAt: new Date().toISOString(),
          offerId: 'o1',
          storeName: 'Tienda A',
        }}
      />,
    );
    expect(screen.getByText('Desde 19,99 €')).toBeTruthy();
    const exit = screen.getByRole('link', { name: /^Ver en la tienda: Tienda A, Bota X/ });
    expect(exit.getAttribute('href')).toBe('/ir/o1/');
    expect(exit.getAttribute('rel')).toBe('sponsored nofollow noopener');
    expect(screen.getByRole('link', { name: 'Todas las tiendas: Bota X' })).toBeTruthy();
  });

  it('agotado: aviso corto y "Ver alternativas", sin botón de tienda', async () => {
    await renderWithIntl(
      <ComparePrice product={product} exampleNoteId="n" price={{ kind: 'soldOut' }} />,
    );
    expect(screen.getByText('Agotado')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Ver alternativas: Bota X' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: /Ver en la tienda/ })).toBeNull();
  });

  it('más de 7 días: "Sin precio comprobado" y "Todas las tiendas" (3 A)', async () => {
    await renderWithIntl(
      <ComparePrice product={product} exampleNoteId="n" price={{ kind: 'unchecked' }} />,
    );
    expect(screen.getByText('Sin precio comprobado')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Todas las tiendas: Bota X' })).toBeTruthy();
  });

  it('Amazon: sin cifra y "Ver en Amazon"', async () => {
    await renderWithIntl(
      <ComparePrice
        product={product}
        exampleNoteId="n"
        price={{ kind: 'amazon', offerId: 'o2' }}
      />,
    );
    expect(screen.getByText('Precio: consúltalo en Amazon')).toBeTruthy();
    expect(screen.getByRole('link', { name: /^Ver en Amazon: Bota X/ })).toBeTruthy();
  });

  describe('modo "Dónde comprarlo" (sin precios válidos en la web; usuario, 14-12-2026, opción A)', () => {
    it('Amazon: solo "Ver en Amazon", salida real a /ir/ con rel de afiliado, sin línea de precio', async () => {
      await renderWithIntl(
        <ComparePrice
          product={product}
          exampleNoteId="n"
          mode="buy"
          price={{ kind: 'amazon', offerId: 'o2' }}
        />,
      );
      expect(screen.queryByText('Precio: consúltalo en Amazon')).toBeNull();
      const exit = screen.getByRole('link', { name: /^Ver en Amazon: Bota X/ });
      expect(exit.getAttribute('href')).toBe('/ir/o2/');
      expect(exit.getAttribute('rel')).toBe('sponsored nofollow noopener');
      expect(exit.getAttribute('data-track-id')).toBeTruthy();
    });

    it('más de 7 días: "Todas las tiendas", sin "Sin precio comprobado"', async () => {
      await renderWithIntl(
        <ComparePrice
          product={product}
          exampleNoteId="n"
          mode="buy"
          price={{ kind: 'unchecked' }}
        />,
      );
      expect(screen.queryByText('Sin precio comprobado')).toBeNull();
      expect(screen.getByRole('link', { name: 'Todas las tiendas: Bota X' })).toBeTruthy();
    });

    it('datos de ejemplo: botón desactivado con el mismo nombre accesible', async () => {
      await renderWithIntl(
        <ComparePrice
          product={{ ...product, isExample: true }}
          exampleNoteId="n"
          mode="buy"
          price={{ kind: 'amazon', offerId: 'o2' }}
        />,
      );
      const button = screen.getByRole('button', { name: 'Ver en Amazon: Bota X' });
      expect(button.getAttribute('aria-disabled')).toBe('true');
    });
  });
});
