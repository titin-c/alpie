import type { OfferView } from '@repo/db/catalog-types';
import { act, fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithIntl } from '@/test/intl';
import { OfferTable } from './OfferTable';

const NOW = new Date().toISOString();
function offer(partial: Partial<OfferView> & { id: string }): OfferView {
  return {
    storeName: `Tienda ${partial.id}`,
    isAmazon: false,
    priceCents: 2999,
    status: 'checked',
    availability: 'in_stock',
    checkedAt: NOW,
    isExample: false,
    sizes: null,
    ...partial,
  };
}
const plain = (t: string | null | undefined) => (t ?? '').replace(/\s/g, ' ');

const offers: OfferView[] = [
  offer({ id: 'a', priceCents: 2999 }),
  offer({ id: 'b', priceCents: 3199, status: 'may_have_changed' }),
  offer({ id: 'c', priceCents: 1999, status: 'not_counted', availability: 'unknown' }),
  offer({
    id: 'amz',
    storeName: 'Amazon',
    isAmazon: true,
    priceCents: null,
    status: 'no_price',
    checkedAt: null,
  }),
  offer({ id: 'd', priceCents: 1500, availability: 'out_of_stock' }),
];

async function renderTable(props: Partial<Parameters<typeof OfferTable>[0]> = {}) {
  return renderWithIntl(
    <OfferTable offers={offers} fromCents={2999} countedStores={2} isExample={false} {...props} />,
  );
}

describe('OfferTable (tabla de ofertas de la ficha)', () => {
  it('"Desde" con el precio y el número de tiendas que cuentan', async () => {
    await renderTable();
    expect(plain(screen.getByText(/^Desde/).textContent)).toBe('Desde 29,99 € en 2 tiendas');
  });

  it('arriba, solo los precios que cuentan; el primero con el botón principal', async () => {
    await renderTable();
    const checked = screen.getByRole('region', { name: 'Precios comprobados' });
    const stores = within(checked).getAllByRole('link');
    expect(stores.map((l) => l.textContent)).toEqual([
      expect.stringContaining('Tienda a'),
      expect.stringContaining('Tienda b'),
    ]);
    expect(stores[0]!.className).not.toBe(stores[1]!.className);
  });

  it('el resto, plegado tras "Ver 3 tiendas más": caducadas, Amazon sin cifra y agotadas', async () => {
    const { container } = await renderTable();
    const details = container.querySelector('details')!;
    expect(details.open).toBe(false);
    expect(within(details).getByText('Ver 3 tiendas más')).toBeTruthy();
    for (const name of [
      'Precios sin comprobar recientemente',
      'Sin precio en nuestra web',
      'Agotado',
    ]) {
      expect(within(details).getByRole('region', { name })).toBeTruthy();
    }
    expect(
      within(details).getByText('No cuentan para el "desde" ni para las listas por precio.'),
    ).toBeTruthy();
  });

  it('Amazon: "Precio: consúltalo en Amazon" y "Ver en Amazon", sin cifra', async () => {
    await renderTable();
    const group = screen.getByRole('region', { name: 'Sin precio en nuestra web' });
    expect(within(group).getByText('Precio: consúltalo en Amazon')).toBeTruthy();
    expect(
      within(group).getByRole('link', {
        name: 'Ver en Amazon: Amazon (se abre en otra pestaña)',
      }),
    ).toBeTruthy();
    expect(group.textContent).not.toMatch(/€/);
  });

  it('agotada: se dice "Agotado" en la fila', async () => {
    await renderTable();
    const group = screen.getByRole('region', { name: 'Agotado' });
    expect(within(group).getAllByText('Agotado').length).toBeGreaterThan(1);
    // Aviso corto (opción C): triángulo y texto en naranja, sin fondo.
    expect(group.querySelector('[data-tone="short"]')?.textContent).toBe('Agotado');
  });

  it('caducada: aviso "puede haber cambiado" en su fila', async () => {
    await renderTable();
    const group = screen.getByRole('region', { name: 'Precios sin comprobar recientemente' });
    expect(within(group).getByRole('button', { name: /puede haber cambiado/ })).toBeTruthy();
  });

  it('salida a tienda por /ir/{oferta}/: pestaña nueva avisada, rel="sponsored nofollow" y la tienda en el nombre', async () => {
    await renderTable();
    const link = screen.getByRole('link', {
      name: 'Ver en la tienda: Tienda a (se abre en otra pestaña)',
    });
    expect(link.getAttribute('href')).toBe('/ir/a/');
    expect(link.getAttribute('rel')).toBe('sponsored nofollow noopener');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('data-track-id')).toBe('offer-outbound:a');
  });

  it('al pulsar: 2 s "Abriendo la tienda…", desactivado y anunciado; después vuelve', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await renderTable();
    const link = screen.getByRole('link', { name: /Tienda a \(se abre/ });
    link.addEventListener('click', (e) => e.preventDefault()); // jsdom no abre pestañas
    fireEvent.click(link);
    expect(link.getAttribute('aria-disabled')).toBe('true');
    expect(link.textContent).toContain('Abriendo la tienda…');
    expect(screen.getAllByRole('status').some((s) => s.textContent === 'Abriendo la tienda…')).toBe(
      true,
    );
    await act(() => vi.advanceTimersByTimeAsync(2000));
    expect(link.getAttribute('aria-disabled')).toBeNull();
    expect(link.textContent).toContain('Ver en la tienda');
    vi.useRealTimers();
  });

  it('sin ofertas que cuenten: "Ahora no está disponible" y nada de "Desde"', async () => {
    await renderTable({
      offers: [offer({ id: 'd', availability: 'out_of_stock' })],
      fromCents: null,
      countedStores: 0,
    });
    expect(screen.getByText('Ahora no está disponible')).toBeTruthy();
    expect(screen.queryByText(/^Desde/)).toBeNull();
    expect(screen.queryByRole('region', { name: 'Precios comprobados' })).toBeNull();
  });

  it('datos de ejemplo: sin cifras ("00,00 €"), etiqueta "Ejemplo" y botones desactivados', async () => {
    const example = offers.map((o) => ({ ...o, isExample: true }));
    const { container } = await renderTable({ offers: example, isExample: true });
    expect(container.textContent).not.toMatch(/29,99|31,99|19,99|15,00/);
    expect(container.textContent).toContain('00,00\u00a0€');
    expect(screen.getByText('Enlace de ejemplo: todavía no hay tiendas de verdad.')).toBeTruthy();
    expect(screen.queryAllByRole('link', { name: /Ver en/ })).toHaveLength(0);
    const button = screen.getByRole('button', { name: 'Ver en la tienda: Tienda a' });
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.getAttribute('aria-describedby')).toBe('offers-example-note');
  });

  it('frase de afiliación visible', async () => {
    await renderTable();
    expect(
      screen.getByText(/la tienda nos paga una pequeña comisión/).getAttribute('data-affiliate'),
    ).toBe('offers');
  });
});

describe('OfferTable solo con Amazon sin cifra (usuario, 14-12-2026)', () => {
  it('dice "consúltalo en Amazon" y su botón va arriba, no "Ahora no está disponible"', async () => {
    const amazon = offers.filter((o) => o.isAmazon);
    await renderTable({ offers: amazon, fromCents: null, countedStores: 0 });
    expect(screen.queryByText('Ahora no está disponible')).toBeNull();
    expect(screen.getAllByText(/consúltalo en Amazon/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/tiendas? más/)).toBeNull();
  });
});
