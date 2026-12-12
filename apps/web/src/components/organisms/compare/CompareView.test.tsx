import { getCatalogSource } from '@repo/db/catalog';
import type { ComparePageData } from '@repo/db/catalog-types';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { readCompareTray } from '@/lib/compare/compare-tray';
import { renderWithIntl } from '@/test/intl';
import { CompareView } from './CompareView';

let data: ComparePageData;
beforeAll(async () => {
  data = (await getCatalogSource().getComparePage('es', ['example-a', 'example-b', 'example-c']))!;
});

beforeEach(() => {
  window.sessionStorage.clear();
  window.history.replaceState(null, '', '/comparar/?ids=example-a,example-b,example-c');
});

const view = (d: ComparePageData = data) =>
  renderWithIntl(
    <CompareView data={d} addMoreHref={{ kind: 'path', path: ['botas-de-futbol', 'ninos'] }} />,
  );
const status = () => screen.getAllByRole('status').find((s) => s.tagName === 'P')!;
const removeButton = (name: string) =>
  screen.getByRole('button', { name: `Quitar de la comparación: ${name}` });

describe('Comparador (08-ui, boceto 7)', () => {
  it('tabla con caption, nombres como encabezado de columna y celdas con headers', async () => {
    await view();
    const table = screen.getByRole('table', { name: 'Comparación de 3 botas' });
    const columns = within(table).getAllByRole('columnheader');
    expect(columns.map((c) => c.textContent)).toEqual(data.products.map((p) => p.product.name));
    const price = within(table).getByRole('rowheader', { name: 'Precio' });
    expect(price.getAttribute('scope')).toBe('rowgroup');
    const cells = table.querySelectorAll(`td[headers~="${price.id}"]`);
    expect(cells).toHaveLength(3);
    expect(cells[0]!.getAttribute('headers')).toContain(columns[0]!.id);
    // Atributos comparables en su sort_order y sin "Añadir más" con 3.
    expect(
      within(table)
        .getAllByRole('rowheader')
        .map((r) => r.textContent),
    ).toEqual(['Precio', 'Para quién', 'Tipo de campo', 'Cierre']);
    expect(screen.queryByRole('link', { name: /Añadir más/ })).toBeNull();
    // La frase de afiliación, una vez.
    expect(screen.getAllByText(/la tienda nos paga una pequeña comisión/)).toHaveLength(1);
  });

  it('precio: tienda, salida de ejemplo desactivada y Amazon sin cifra', async () => {
    await view();
    const toStore = screen.getAllByRole('button', { name: /^Ver en la tienda/ });
    expect(toStore[0]!.getAttribute('aria-disabled')).toBe('true');
    expect(toStore[0]!.textContent).toContain(
      'Tienda Ejemplo A, Bota multitacos de niño, modelo A',
    );
    expect(screen.getByText('Precio: consúltalo en Amazon')).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Ver en Amazon/ })).toBeTruthy();
    expect(
      screen.getAllByRole('link', { name: /^Todas las tiendas/ })[0]!.getAttribute('href'),
    ).toMatch(/\/producto\/ejemplo-bota-multitacos-nino-modelo-a\/?#offers-title$/);
  });

  it('Solo diferencias oculta las filas iguales y lo anuncia', async () => {
    await view();
    const toggle = screen.getByRole('button', { name: 'Solo diferencias' });
    await userEvent.click(toggle);
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    // "Para quién" es igual en las tres (Niño o niña).
    expect(status().textContent).toBe('Oculta 1 fila igual en todas.');
    expect(screen.queryByRole('rowheader', { name: 'Para quién' })).toBeNull();
    await userEvent.click(toggle);
    expect(status().textContent).toBe('Se ven todas las filas.');
    expect(screen.getByRole('rowheader', { name: 'Para quién' })).toBeTruthy();
  });

  it('quitar: URL, bandeja, mensaje con Deshacer y foco en la X que ocupa su sitio', async () => {
    await view();
    const [a, b, c] = data.products.map((p) => p.product);
    await userEvent.click(removeButton(a!.name));
    expect(window.location.search).toBe(`?ids=${b!.id}%2C${c!.id}`);
    expect(readCompareTray().map((p) => p.id)).toEqual([b!.id, c!.id]);
    expect(status().textContent).toBe(`Quitado de la comparación: ${a!.name}. Deshacer`);
    expect(document.activeElement).toBe(removeButton(b!.name));
    expect(screen.getByRole('link', { name: /Añadir más/ }).getAttribute('href')).toMatch(
      /^\/botas-de-futbol\/ninos\/?$/,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(document.activeElement).toBe(removeButton(a!.name));
    expect(screen.getAllByRole('columnheader')).toHaveLength(3);
  });

  it('al quedar 1: su fila, "Añade al menos otro…" y el foco en el H1', async () => {
    await view({ ...data, products: data.products.slice(0, 2) });
    const [a, b] = data.products.map((p) => p.product);
    await userEvent.click(removeButton(b!.name));
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.getByText('Añade al menos otro producto para comparar.')).toBeTruthy();
    expect(screen.getByRole('link', { name: new RegExp(a!.name) })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole('heading', { level: 1 }));
  });

  it('avisos: otro tipo con enlace a su ficha y productos que ya no existen', async () => {
    const mixed = (await getCatalogSource().getComparePage('es', [
      'example-a',
      'example-bal',
      'example-zzz',
    ]))!;
    await view(mixed);
    expect(screen.getByText(/Solo se comparan productos del mismo tipo/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Balón de entrenamiento, modelo B' })).toBeTruthy();
    expect(screen.getByText('1 producto ya no está disponible.')).toBeTruthy();
  });
});
