import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithIntl } from '@/test/intl';
import { Price } from './Price';

const plain = (t: string | null | undefined) => (t ?? '').replace(/\s/g, ' ');
const checkedAt = new Date().toISOString();

describe('Price (precio en listas)', () => {
  it('"Desde" con la cifra del resumen', async () => {
    await renderWithIntl(
      <Price
        price={{ kind: 'from', fromCents: 2499, status: 'checked', checkedAt }}
        isExample={false}
      />,
    );
    expect(plain(screen.getByText(/^Desde/).textContent)).toBe('Desde 24,99 €');
  });

  it('"puede haber cambiado": lleva el aviso', async () => {
    await renderWithIntl(
      <Price
        price={{
          kind: 'from',
          fromCents: 2499,
          status: 'may_have_changed',
          checkedAt: '2026-12-01T10:00:00Z',
        }}
        isExample={false}
      />,
    );
    expect(screen.getByRole('button', { name: /puede haber cambiado/ })).toBeTruthy();
  });

  it('Amazon sin API: "Precio: consúltalo en Amazon", sin cifra', async () => {
    const { container } = await renderWithIntl(
      <Price price={{ kind: 'amazon' }} isExample={false} />,
    );
    expect(container.textContent).toBe('Precio: consúltalo en Amazon');
  });

  it('ninguna oferta que cuente: no se pinta nada', async () => {
    const { container } = await renderWithIntl(
      <Price price={{ kind: 'none' }} isExample={false} />,
    );
    expect(container.textContent).toBe('');
  });

  it('datos de ejemplo: nunca una cifra', async () => {
    await renderWithIntl(
      <Price price={{ kind: 'from', fromCents: 2499, status: 'checked', checkedAt }} isExample />,
    );
    expect(plain(screen.getByText(/^Desde/).textContent)).toBe('Desde 00,00 €');
  });
});
