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
});
