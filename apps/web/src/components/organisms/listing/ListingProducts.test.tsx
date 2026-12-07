// Recorrido crítico del listado (02-ux: filtrar y ordenar) sobre la isla de cliente, con los grupos
// de filtros y los productos de la página de ejemplo /botas-de-futbol/ninos/.
import { getCatalogSource } from '@repo/db/catalog';
import type { CatalogPageData, ProductSummary } from '@repo/db/catalog-types';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it } from 'vitest';
import { renderWithIntl } from '@/test/intl';
import { ListingProducts } from './ListingProducts';

let page: CatalogPageData;
beforeAll(async () => {
  page = (await getCatalogSource().getCatalogPage('es', ['botas-de-futbol', 'ninos']))!;
});

function renderListing(products: ProductSummary[] = page.products) {
  return renderWithIntl(
    <ListingProducts
      groups={page.filters}
      products={products}
      rows={products.map((p) => (
        <p key={p.id} data-testid="row">
          {p.name}
        </p>
      ))}
      noun={page.productNoun}
      isExample={false}
      exampleTag={null}
      shareTitle={page.h1}
      typeLabel="Botas"
    />,
  );
}

const rows = () => screen.queryAllByTestId('row').map((r) => r.textContent);
const counter = () => screen.getAllByRole('status')[0]!.textContent;

async function openFilters() {
  await userEvent.click(screen.getByRole('button', { name: /^Filtrar/ }));
  return screen.findByRole('dialog', { name: 'Filtrar' });
}

describe('ListingProducts: filtrar', () => {
  it('sin filtros: todas las filas y el contador en nuestro orden', async () => {
    await renderListing();
    expect(rows()).toHaveLength(5);
    expect(counter()).toBe('5 botas · nuestro orden');
  });

  it('Filtrar → Velcro → "Ver 1 bota": URL, contador, chip y foco de vuelta en "Filtrar (1)"', async () => {
    await renderListing();
    const dialog = await openFilters();
    await userEvent.click(within(dialog).getByRole('checkbox', { name: /Velcro/ }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Ver 1 bota' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(window.location.search).toBe('?cierre=velcro');
    expect(rows()).toEqual(['Bota con velcro, modelo C']);
    expect(counter()).toBe('1 bota · nuestro orden');
    const filterButton = screen.getByRole('button', { name: 'Filtrar (1)' });
    await waitFor(() => expect(document.activeElement).toBe(filterButton));
    expect(screen.getByRole('button', { name: 'Quitar filtro: Velcro' })).toBeTruthy();
  });

  it('el recuento del botón cambia al marcar, antes de aplicar; las opciones sin resultados se desactivan', async () => {
    await renderListing();
    const dialog = await openFilters();
    await userEvent.click(within(dialog).getByRole('checkbox', { name: /Césped artificial/ }));
    expect(within(dialog).getByRole('button', { name: 'Ver 3 botas' })).toBeTruthy();
    // Ninguna bota de ejemplo es de pista: se desactiva.
    expect(
      (within(dialog).getByRole('checkbox', { name: /Pista o pabellón/ }) as HTMLInputElement)
        .disabled,
    ).toBe(true);
    expect(rows()).toHaveLength(5); // aún no aplicado
  });

  it('cerrar sin aplicar no cambia nada', async () => {
    await renderListing();
    const dialog = await openFilters();
    await userEvent.click(within(dialog).getByRole('checkbox', { name: /Velcro/ }));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(rows()).toHaveLength(5);
    expect(window.location.search).toBe('');
  });

  it('el chip quita el filtro y "Quitar todos" los quita todos', async () => {
    window.history.replaceState(null, '', '/?cierre=velcro,laces&superficie=ag');
    await renderListing();
    expect(rows()).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: 'Quitar filtro: Velcro' }));
    expect(window.location.search).toBe('?cierre=laces&superficie=ag');
    expect(rows()).toEqual(['Bota ligera de niña y niño, modelo E']);
    await userEvent.click(screen.getByRole('button', { name: 'Quitar todos' }));
    expect(window.location.search).toBe('');
    expect(rows()).toHaveLength(5);
  });

  it('abrir la URL con filtros pinta ya filtrado (enlace compartido o vuelta atrás)', async () => {
    window.history.replaceState(null, '', '/?superficie=tf');
    await renderListing();
    expect(rows()).toEqual(['Bota multitacos, modelo D']);
    expect(screen.getByRole('button', { name: 'Filtrar (1)' })).toBeTruthy();
  });

  it('estado vacío: título enfocable, cómo quitar cada filtro con su recuento y "Quitar filtros"', async () => {
    window.history.replaceState(null, '', '/?cierre=velcro&superficie=fg');
    await renderListing();
    expect(rows()).toHaveLength(0);
    expect(screen.getByRole('heading', { name: 'No hay botas con estos filtros.' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Quitar «Velcro»' })).toBeTruthy();
    // Quitando cualquiera de los dos queda 1 bota (B o C).
    expect(screen.getAllByText('(1 bota · nuestro orden)')).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: 'Quitar filtros' }));
    expect(rows()).toHaveLength(5);
  });
});

describe('ListingProducts: ordenar', () => {
  const priced = (name: string, cents: number | null): ProductSummary => ({
    ...page.products[0]!,
    id: name,
    name,
    price:
      cents === null
        ? { kind: 'amazon' }
        : { kind: 'from', fromCents: cents, status: 'checked', checkedAt: '2026-12-07T08:00:00Z' },
  });
  const products = () => [
    priced('Media', 3000),
    priced('Amazon', null),
    priced('Barata', 1000),
    priced('Cara', 5000),
  ];

  it('Ordenar → "Precio: de menor a mayor" → Aplicar: orden, URL y contador; Amazon al final', async () => {
    await renderListing(products());
    await userEvent.click(screen.getByRole('button', { name: 'Ordenar' }));
    const dialog = await screen.findByRole('dialog', { name: 'Ordenar' });
    await userEvent.click(within(dialog).getByRole('radio', { name: 'Precio: de menor a mayor' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Aplicar' }));
    expect(rows()).toEqual(['Barata', 'Media', 'Cara', 'Amazon']);
    expect(window.location.search).toBe('?orden=precio-asc');
    expect(counter()).toBe('4 botas · precio de menor a mayor');
  });

  it('de mayor a menor, desde la URL', async () => {
    window.history.replaceState(null, '', '/?orden=precio-desc');
    await renderListing(products());
    expect(rows()).toEqual(['Cara', 'Media', 'Barata', 'Amazon']);
  });

  it('al abrir Ordenar, el foco va a la opción elegida', async () => {
    await renderListing(products());
    await userEvent.click(screen.getByRole('button', { name: 'Ordenar' }));
    const dialog = await screen.findByRole('dialog', { name: 'Ordenar' });
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(dialog).getByRole('radio', { name: /Nuestro orden/ }),
      ),
    );
  });
});

describe('ListingProducts: "Ver más"', () => {
  it('de 24 en 24, anunciando cuántas se muestran', async () => {
    const many = Array.from({ length: 30 }, (_, i) => ({
      ...page.products[0]!,
      id: `p${i}`,
      name: `Bota ${i}`,
    }));
    await renderListing(many);
    expect(rows()).toHaveLength(24);
    await userEvent.click(screen.getByRole('button', { name: 'Ver más botas' }));
    expect(rows()).toHaveLength(30);
    expect(screen.queryByRole('button', { name: 'Ver más botas' })).toBeNull();
    expect(screen.getByText('Se muestran 30 de 30.')).toBeTruthy();
  });
});

describe('ListingProducts: compartir', () => {
  it('el botón se llama solo "Compartir"', async () => {
    await renderListing();
    expect(screen.getByRole('button', { name: 'Compartir' })).toBeTruthy();
  });

  it('sin menú del teléfono abre el drawer con la URL sin filtros', async () => {
    window.history.replaceState(null, '', '/botas-de-futbol/ninos/?cierre=velcro');
    await renderListing();
    await userEvent.click(screen.getByRole('button', { name: 'Compartir' }));
    const dialog = await screen.findByRole('dialog', { name: 'Compartir' });
    expect((within(dialog).getByLabelText('Enlace de esta página') as HTMLInputElement).value).toBe(
      'http://localhost:3000/botas-de-futbol/ninos/',
    );
  });
});
