// Recorrido crítico del listado (02-ux: filtrar y ordenar) sobre la isla de cliente, con los grupos
// de filtros y los productos de la página de ejemplo /botas-de-futbol/ninos/.
import { getCatalogSource } from '@repo/db/catalog';
import type { CatalogPageData, ProductSummary } from '@repo/db/catalog-types';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LISTING_PAGE_SIZE, runListingQuery } from '@repo/core/product-query/listing-query';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetListingResults } from '@/hooks/use-listing-results';
import { parseBatch, parseState } from '@/lib/listing/filter-state';
import { renderWithIntl } from '@/test/intl';
import type * as NavigationModule from '@/i18n/navigation';
import { ListingProducts } from './ListingProducts';

// "Comparar" de la bandeja navega al comparador con el enrutado de la web.
const push = vi.hoisted(() => vi.fn());
vi.mock('@/i18n/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof NavigationModule>()),
  useRouter: () => ({ push }),
}));

beforeEach(() => {
  window.localStorage.clear();
  push.mockClear();
});

let page: CatalogPageData;
beforeAll(async () => {
  page = (await getCatalogSource().getCatalogPage('es', ['botas-de-futbol', 'ninos']))!;
});

function renderListing(
  products: ProductSummary[] = page.products,
  productCount = products.length,
  groups = page.filters,
) {
  return renderWithIntl(
    <ListingProducts
      groups={groups}
      products={products}
      productCount={productCount}
      resultsUrl="/api/listing/es/botas-de-futbol/"
      noun={page.productNoun}
      isExample={false}
      shareTitle={page.h1}
      typeLabel="Botas"
    />,
  );
}

/** Nombres de las filas pintadas (sin la etiqueta "Ejemplo" de los datos de ejemplo). */
const rows = () =>
  screen
    .queryAllByRole('article', { hidden: true })
    .map((r) => r.querySelector('h3')!.textContent!.replace(/^Ejemplo/, ''));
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

describe('ListingProducts: más de 24 (resultados pedidos a la dirección de resultados)', () => {
  let hub: CatalogPageData;
  let all: ProductSummary[];
  const requests: string[] = [];
  let failNext = 0;

  beforeAll(async () => {
    const source = getCatalogSource();
    hub = (await source.getCatalogPage('es', ['botas-de-futbol']))!;
    all = (await source.queryCatalogListing('es', ['botas-de-futbol'], {
      selection: {},
      sort: 'editorial',
      offset: 0,
      limit: 1000,
    }))!.items;
  });

  beforeEach(() => {
    resetListingResults();
    requests.length = 0;
    failNext = 0;
    // La dirección de resultados, con la misma consulta que el servidor (@repo/core).
    vi.stubGlobal('fetch', async (input: string) => {
      requests.push(input);
      if (failNext > 0) {
        failNext -= 1;
        return new Response('{}', { status: 503 });
      }
      const url = new URL(input, 'http://localhost');
      const { selection, sort } = parseState(url.search, hub.filters);
      const { offset, limit } = parseBatch(url.search, LISTING_PAGE_SIZE);
      return Response.json(runListingQuery(all, hub.filters, { selection, sort, offset, limit }));
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  const renderHub = () => renderListing(hub.products, hub.productCount, hub.filters);

  it('la página trae 24; "Ver más" pide la siguiente tanda, la añade y lleva el foco a la primera nueva', async () => {
    await renderHub();
    expect(hub.products).toHaveLength(24);
    expect(rows()).toHaveLength(24);
    expect(counter()).toBe(`${all.length} botas · nuestro orden`);
    expect(requests).toEqual([]);
    await userEvent.click(screen.getByRole('button', { name: 'Ver más botas' }));
    await waitFor(() => expect(rows()).toHaveLength(all.length));
    expect(requests).toEqual(['/api/listing/es/botas-de-futbol/?desde=24&limite=24']);
    const firstNew = screen.getAllByRole('article')[24]!.querySelector('a');
    await waitFor(() => expect(document.activeElement).toBe(firstNew));
    expect(screen.queryByRole('button', { name: 'Ver más botas' })).toBeNull();
  });

  it('al filtrar pide los resultados (esqueleto mientras llegan) con los parámetros de la URL', async () => {
    await renderHub();
    const dialog = await openFilters();
    await userEvent.click(within(dialog).getByRole('checkbox', { name: /Velcro/ }));
    // Recuento del borrador pedido al servidor (solo recuentos: limite=0).
    const expected = all.filter((p) => p.filterValues.closure?.includes('velcro')).length;
    await waitFor(() =>
      expect(
        within(dialog).getByRole('button', {
          name: `Ver ${expected} ${expected === 1 ? 'bota' : 'botas'}`,
        }),
      ).toBeTruthy(),
    );
    expect(requests).toContain('/api/listing/es/botas-de-futbol/?cierre=velcro&limite=0');
    await userEvent.click(within(dialog).getByRole('button', { name: /^Ver \d+ bota/ }));
    await waitFor(() => expect(rows()).toHaveLength(expected));
    expect(requests).toContain('/api/listing/es/botas-de-futbol/?cierre=velcro&limite=24');
    expect(window.location.search).toBe('?cierre=velcro');
  });

  it('una URL con filtros pide sus resultados al llegar', async () => {
    window.history.replaceState(null, '', '/?talla=44&orden=precio-asc');
    await renderHub();
    expect(document.querySelector('[aria-busy="true"]')).not.toBeNull();
    const expected = all.filter((p) => p.filterValues.size?.includes('44')).length;
    await waitFor(() => expect(rows()).toHaveLength(expected));
    expect(requests).toEqual([
      '/api/listing/es/botas-de-futbol/?talla=44&orden=precio-asc&limite=24',
    ]);
    expect(counter()).toBe(`${expected} botas · precio de menor a mayor`);
  });

  it('si falla, aviso y "Reintentar", que vuelve a pedirlo', async () => {
    failNext = 1;
    window.history.replaceState(null, '', '/?superficie=fg');
    await renderHub();
    expect(
      await screen.findByText('No hemos podido cargar las botas. Inténtalo de nuevo.', {
        selector: 'span',
      }),
    ).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    const expected = all.filter((p) => p.filterValues.surface?.includes('fg')).length;
    await waitFor(() => expect(rows()).toHaveLength(expected));
    expect(requests).toHaveLength(2);
  });

  it('sin resultados: estado vacío con lo que quedaría quitando cada filtro', async () => {
    window.history.replaceState(null, '', '/?cierre=velcro&superficie=ic');
    await renderHub();
    expect(
      await screen.findByRole('heading', { name: 'No hay botas con estos filtros.' }),
    ).toBeTruthy();
    // Quitando "Pista o pabellón" quedan las de velcro (recuento calculado por el servidor).
    const velcro = all.filter((p) => p.filterValues.closure?.includes('velcro')).length;
    expect(
      screen.getByRole('button', { name: 'Quitar «Pista o pabellón (IC)»' }).parentElement!
        .textContent,
    ).toContain(`(${velcro} botas · nuestro orden)`);
  });
});

describe('ListingProducts: filtros de precio y talla', () => {
  it('precio máximo: "Sin límite" marcado al abrir; las de Amazon no cuentan en los tramos', async () => {
    await renderListing();
    const dialog = await openFilters();
    const group = within(dialog).getByRole('group', { name: 'Precio máximo' });
    expect(
      (within(group).getByRole('radio', { name: 'Sin límite' }) as HTMLInputElement).checked,
    ).toBe(true);
    // 5 botas de niño, una de Amazon (sin cifra): 4 en cada tramo.
    await userEvent.click(within(group).getByRole('radio', { name: /Hasta 30 €/ }));
    expect(within(dialog).getByRole('button', { name: 'Ver 4 botas' })).toBeTruthy();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Ver 4 botas' }));
    expect(window.location.search).toBe('?precio=30');
    expect(rows()).not.toContain('Bota con velcro, modelo C');
  });

  it('talla: píldoras con su número, varias a la vez', async () => {
    await renderListing();
    const dialog = await openFilters();
    const group = within(dialog).getByRole('group', { name: /Talla/ });
    await userEvent.click(within(group).getByRole('checkbox', { name: '30' }));
    await userEvent.click(within(group).getByRole('checkbox', { name: '35' }));
    await userEvent.click(within(dialog).getByRole('button', { name: /^Ver \d+ bota/ }));
    expect(window.location.search).toBe('?talla=30%2C35');
    expect(screen.getByRole('button', { name: 'Quitar filtro: 30' })).toBeTruthy();
  });
});

describe('ListingProducts: comparar', () => {
  const compareButtons = () => screen.queryAllByRole('button', { name: /^Comparar: / });
  const trayStatus = () =>
    within(screen.getByRole('region', { name: /^Comparar \(/ })).getByRole('status').textContent;

  it('"Comparar" siempre visible en cada fila (sin modo); la bandeja aparece al marcar el primero', async () => {
    await renderListing();
    // Sin botón "Comparar" en la barra (ronda 4, §18.2).
    expect(
      within(screen.getByRole('group', { name: /./ })).queryByRole('button', { name: 'Comparar' }),
    ).toBeNull();
    expect(compareButtons()).toHaveLength(5);
    expect(compareButtons()[0]!.getAttribute('aria-pressed')).toBe('false');
    expect(screen.queryByRole('region', { name: /^Comparar \(/ })).toBeNull();
    await userEvent.click(compareButtons()[0]!);
    expect(screen.getByRole('heading', { name: 'Comparar (1 de 3)' })).toBeTruthy();
    expect(trayStatus()).toBe('Elige al menos otro producto para comparar.');
    // Quitar el único: la bandeja se va.
    await userEvent.click(compareButtons()[0]!);
    expect(screen.queryByRole('region', { name: /^Comparar \(/ })).toBeNull();
  });

  it('la bandeja se guarda en el dispositivo y vuelve al volver al listado (Añadir más)', async () => {
    const first = await renderListing();
    await userEvent.click(compareButtons()[0]!);
    first.unmount();
    await renderListing();
    expect(screen.getByRole('heading', { name: 'Comparar (1 de 3)' })).toBeTruthy();
    expect(compareButtons()[0]!.getAttribute('aria-pressed')).toBe('true');
    expect(trayStatus()).toBe('Elige al menos otro producto para comparar.');
  });

  it('nombre accesible "Comparar: {producto}" y aria-pressed', async () => {
    await renderListing();
    const name = page.products[0]!.name;
    const button = screen.getByRole('button', { name: `Comparar: ${name}` });
    await userEvent.click(button);
    expect(button.getAttribute('aria-pressed')).toBe('true');
  });

  it('elegir, quitar y el botón de la bandeja desactivado con menos de 2', async () => {
    await renderListing();
    const [first, second] = compareButtons();
    await userEvent.click(first!);
    const tray = screen.getByRole('region', { name: /^Comparar \(/ });
    const go = within(tray).getByRole('button', { name: 'Comparar' });
    expect(go.getAttribute('aria-disabled')).toBe('true');
    expect(first!.getAttribute('aria-pressed')).toBe('true');
    expect(trayStatus()).toBe('Elige al menos otro producto para comparar.');
    await userEvent.click(second!);
    expect(go.getAttribute('aria-disabled')).toBeNull();
    expect(trayStatus()).toBe('Listo para comparar.');
    await userEvent.click(go);
    // Al comparador con los dos y la lista de la que se viene (08-ui, Comparador, 1 A).
    expect(push).toHaveBeenCalledWith({
      pathname: '/compare',
      query: { ids: `${page.products[0]!.id},${page.products[1]!.id}`, desde: '/' },
    });
    await userEvent.click(first!);
    expect(first!.getAttribute('aria-pressed')).toBe('false');
    expect(screen.getByRole('heading', { name: 'Comparar (1 de 3)' })).toBeTruthy();
  });

  it('"Quitar todos" vacía la bandeja con "Deshacer" (foco en Deshacer y de vuelta)', async () => {
    await renderListing();
    const [first, second] = compareButtons();
    await userEvent.click(first!);
    await userEvent.click(second!);
    const tray = () => screen.getByRole('region', { name: /^Comparar \(/ });
    await userEvent.click(within(tray()).getByRole('button', { name: 'Quitar todos' }));
    expect(screen.getByRole('heading', { name: 'Comparar (0 de 3)' })).toBeTruthy();
    expect(first!.getAttribute('aria-pressed')).toBe('false');
    expect(second!.getAttribute('aria-pressed')).toBe('false');
    expect(trayStatus()).toBe('Quitados de la comparación. Deshacer');
    expect(within(tray()).queryByRole('button', { name: 'Quitar todos' })).toBeNull();
    const undo = within(tray()).getByRole('button', { name: 'Deshacer' });
    expect(document.activeElement).toBe(undo);
    await userEvent.click(undo);
    expect(screen.getByRole('heading', { name: 'Comparar (2 de 3)' })).toBeTruthy();
    expect(first!.getAttribute('aria-pressed')).toBe('true');
    expect(trayStatus()).toBe('Listo para comparar.');
    expect(document.activeElement).toBe(
      within(tray()).getByRole('button', { name: 'Quitar todos' }),
    );
    // Tras vaciar, marcar otro quita el "Deshacer".
    await userEvent.click(within(tray()).getByRole('button', { name: 'Quitar todos' }));
    await userEvent.click(first!);
    expect(within(tray()).queryByRole('button', { name: 'Deshacer' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Comparar (1 de 3)' })).toBeTruthy();
  });

  it('hasta 3: el cuarto no entra y se dice por qué', async () => {
    await renderListing();
    const buttons = compareButtons();
    for (const b of buttons.slice(0, 4)) await userEvent.click(b);
    expect(buttons[3]!.getAttribute('aria-pressed')).toBe('false');
    expect(screen.getByRole('heading', { name: 'Comparar (3 de 3)' })).toBeTruthy();
    expect(trayStatus()).toBe('Puedes comparar hasta 3. Quita uno para añadir este.');
  });

  it('solo del mismo tipo: uno de otro tipo no entra y se dice por qué', async () => {
    const other = { ...page.products[1]!, id: 'otro', name: 'Balón', typeId: 'otro-tipo' };
    await renderListing([page.products[0]!, other]);
    const [boot, ball] = compareButtons();
    await userEvent.click(boot!);
    await userEvent.click(ball!);
    expect(ball!.getAttribute('aria-pressed')).toBe('false');
    expect(trayStatus()).toBe(
      'Solo se comparan productos del mismo tipo. Quita los que tienes para añadir este.',
    );
  });
});

describe('ListingProducts: página numerada (/pagina/2/, 03 §7.2)', () => {
  // 84 productos (3 copias del hub): la página 2 trae las filas 25 a 48.
  let hub: CatalogPageData;
  let big: ProductSummary[];
  const requests: string[] = [];

  beforeAll(async () => {
    const source = getCatalogSource();
    hub = (await source.getCatalogPage('es', ['botas-de-futbol']))!;
    const all = (await source.queryCatalogListing('es', ['botas-de-futbol'], {
      selection: {},
      sort: 'editorial',
      offset: 0,
      limit: 1000,
    }))!.items;
    big = [0, 1, 2].flatMap((copy) =>
      all.map((p) => ({ ...p, id: `${p.id}-${copy}`, name: `${p.name} (${copy})` })),
    );
  });

  beforeEach(() => {
    resetListingResults();
    requests.length = 0;
    vi.stubGlobal('fetch', async (input: string) => {
      requests.push(input);
      const url = new URL(input, 'http://localhost');
      const { selection, sort } = parseState(url.search, hub.filters);
      const { offset, limit } = parseBatch(url.search, LISTING_PAGE_SIZE);
      return Response.json(runListingQuery(big, hub.filters, { selection, sort, offset, limit }));
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  const renderPage2 = () =>
    renderWithIntl(
      <ListingProducts
        groups={hub.filters}
        products={big.slice(24, 48)}
        productCount={big.length}
        firstOffset={24}
        hasPagination
        pagination={<nav aria-label="Páginas">Página 1 · Página 2</nav>}
        resultsUrl="/api/listing/es/botas-de-futbol/"
        noun={hub.productNoun}
        isExample={false}
        shareTitle={hub.h1}
        typeLabel="Botas"
      />,
    );

  it('trae sus 24 sin pedir nada; "Ver más" sigue desde la fila 49', async () => {
    await renderPage2();
    expect(rows()).toEqual(big.slice(24, 48).map((p) => p.name));
    expect(requests).toEqual([]);
    expect(screen.getByRole('navigation', { name: 'Páginas' })).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Ver más botas' }));
    await waitFor(() => expect(rows()).toHaveLength(48));
    expect(requests).toEqual(['/api/listing/es/botas-de-futbol/?desde=48&limite=24']);
    expect(rows().slice(24)).toEqual(big.slice(48, 72).map((p) => p.name));
    expect(screen.getByText('Se muestran 72 de 84.')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Ver más botas' }));
    await waitFor(() => expect(rows()).toHaveLength(60));
    expect(screen.queryByRole('button', { name: 'Ver más botas' })).toBeNull();
    // Sin más que ver, los enlaces a las páginas se quedan.
    expect(screen.getByRole('navigation', { name: 'Páginas' })).toBeTruthy();
  });

  it('con filtros, los resultados empiezan en la fila 1 y se ocultan los enlaces a las páginas', async () => {
    window.history.replaceState(null, '', '/?cierre=velcro');
    await renderPage2();
    const expected = big.filter((p) => p.filterValues.closure?.includes('velcro'));
    await waitFor(() => expect(rows()).toEqual(expected.slice(0, 24).map((p) => p.name)));
    expect(requests).toEqual(['/api/listing/es/botas-de-futbol/?cierre=velcro&limite=24']);
    expect(screen.queryByRole('navigation', { name: 'Páginas' })).toBeNull();
  });
});
