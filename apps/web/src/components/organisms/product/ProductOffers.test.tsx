// "Elegir talla" de la ficha (boceto: estados normal, talla, E5 y sin talla) con los datos de la
// ficha de ejemplo A (tallas 30-35; la 33 solo en una tienda agotada).
import { getCatalogSource } from '@repo/db/catalog';
import type { ProductPageData } from '@repo/db/catalog-types';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it } from 'vitest';
import { renderWithIntl } from '@/test/intl';
import { ProductOffers } from './ProductOffers';

let data: ProductPageData;
beforeAll(async () => {
  data = (await getCatalogSource().getProductPage('es', 'ejemplo-bota-multitacos-nino-modelo-a'))!;
});

function renderOffers(partial: Partial<ProductPageData> = {}) {
  const d = { ...data, ...partial };
  return renderWithIntl(
    <ProductOffers
      offers={d.offers}
      fromCents={d.fromCents}
      countedStores={d.countedStores}
      isExample={d.isExample}
      sizeKind={d.sizeKind}
      sizes={d.sizes}
      sizeGuide={d.sizeGuide}
    />,
  );
}

const sizeStatus = () => screen.getAllByRole('status')[0]!.textContent;
async function openPicker() {
  await userEvent.click(screen.getByRole('button', { name: 'Elegir talla' }));
  return screen.findByRole('dialog', { name: 'Elegir talla' });
}

describe('ProductOffers: Elegir talla', () => {
  it('al llegar: "Todas las tallas" y el botón "Elegir talla"', async () => {
    await renderOffers();
    expect(sizeStatus()).toBe('Todas las tallas');
    expect(screen.getByRole('button', { name: 'Elegir talla' }).getAttribute('aria-haspopup')).toBe(
      'dialog',
    );
  });

  it('el drawer: tallas de las tiendas, la agotada se dice, "No sé su talla" a la vista', async () => {
    await renderOffers();
    const dialog = await openPicker();
    const radios = within(dialog).getAllByRole('radio');
    expect(radios.map((r) => (r as HTMLInputElement).value)).toEqual([
      '30',
      '31',
      '32',
      '33',
      '34',
      '35',
    ]);
    expect(within(dialog).getByRole('radio', { name: '33 agotada' })).toBeTruthy();
    expect(within(dialog).getByRole('button', { name: 'No sé su talla' })).toBeTruthy();
  });

  it('"Ver esta talla" sin elegir: lo dice y no cierra', async () => {
    await renderOffers();
    const dialog = await openPicker();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Ver esta talla' }));
    expect(within(dialog).getByText('Elige una talla o pulsa «Todas las tallas».')).toBeTruthy();
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('elegir 32: "Ofertas en talla 32", solo las tiendas que la tienen (y las que no lo dicen)', async () => {
    await renderOffers();
    const dialog = await openPicker();
    await userEvent.click(within(dialog).getByRole('radio', { name: '32' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Ver esta talla' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(sizeStatus()).toBe('Ofertas en talla 32');
    // A tiene 30-35 y B una de cada dos (30, 32, 35): las dos cuentan; C (30, 31) no la tiene.
    expect(screen.getByText(/en 2 tiendas/)).toBeTruthy();
    expect(screen.queryByText('Tienda Ejemplo C')).toBeNull();
    expect(screen.getAllByText('Amazon').length).toBeGreaterThan(0);
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Elegir talla' })),
    );
  });

  it('talla agotada (E5): aviso, tallas cercanas y "Ver todas las tallas" vuelve a todas', async () => {
    await renderOffers();
    const dialog = await openPicker();
    await userEvent.click(within(dialog).getByRole('radio', { name: '33 agotada' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Ver esta talla' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(sizeStatus()).toBe('Talla 33: sin ofertas');
    expect(
      screen.getByText('La talla 33 no aparece disponible en las tiendas que seguimos.'),
    ).toBeTruthy();
    expect(
      screen.getByText('Tallas cercanas: 32 y 34 (no son equivalentes: compruébalo antes).'),
    ).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Precios comprobados' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Ver todas las tallas' }));
    expect(sizeStatus()).toBe('Todas las tallas');
    expect(screen.getByRole('region', { name: 'Precios comprobados' })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Elegir talla' }));
  });

  it('"Todas las tallas" en el pie quita la talla y cierra', async () => {
    await renderOffers();
    let dialog = await openPicker();
    await userEvent.click(within(dialog).getByRole('radio', { name: '31' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Ver esta talla' }));
    await waitFor(() => expect(sizeStatus()).toBe('Ofertas en talla 31'));
    dialog = await openPicker();
    expect((within(dialog).getByRole('radio', { name: '31' }) as HTMLInputElement).checked).toBe(
      true,
    );
    await userEvent.click(within(dialog).getByRole('button', { name: 'Todas las tallas' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(sizeStatus()).toBe('Todas las tallas');
  });

  it('"No sé su talla": pasos, guía completa y "Tallas" para volver, moviendo el foco', async () => {
    await renderOffers();
    const dialog = await openPicker();
    await userEvent.click(within(dialog).getByRole('button', { name: 'No sé su talla' }));
    const title = within(dialog).getByRole('heading', { name: 'Cómo acertar con la talla' });
    await waitFor(() => expect(document.activeElement).toBe(title));
    expect(within(dialog).getAllByRole('listitem')).toHaveLength(3);
    expect(
      within(dialog)
        .getByRole('link', { name: 'Guía completa: talla de botas de fútbol' })
        .getAttribute('href'),
    ).toMatch(/talla-de-botas-de-futbol/);
    await userEvent.click(within(dialog).getByRole('button', { name: 'Tallas' }));
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(dialog).getByRole('button', { name: 'No sé su talla' }),
      ),
    );
  });

  it('sin tallas de las tiendas: "Comprueba la talla en la tienda" y sin botón', async () => {
    await renderOffers({ sizes: [] });
    expect(
      screen.getByText('Comprueba la talla en la tienda: no nos dicen qué tallas quedan.'),
    ).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Elegir talla' })).toBeNull();
  });

  it('producto sin talla: solo la tabla, sin "Elegir talla"', async () => {
    await renderOffers({ sizeKind: 'not_needed' });
    expect(screen.queryByRole('button', { name: 'Elegir talla' })).toBeNull();
    expect(screen.getByText('Todas las tallas')).toBeTruthy();
  });
});
