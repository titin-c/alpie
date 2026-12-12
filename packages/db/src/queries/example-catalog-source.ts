// DATOS DE EJEMPLO (paso 11). Copian el boceto aprobado (docs/pipeline/08-ui-pantallas.html):
// productos y tiendas inventados con nombres genéricos ("modelo A", "Tienda Ejemplo A"), todos con
// isExample = true, que la web marca con la etiqueta "Ejemplo" y sin cifras (00,00 €). Ningún
// precio ni dato técnico real. El estado de cada precio viene ya dado (como lo daría la vista
// `offer_price_status`): aquí no se calcula la regla de precio válido.
import type { CatalogSource } from './catalog-source';
import type {
  CatalogPageData,
  CollectionLinkData,
  ComparePageData,
  ComparePrice,
  CompareProduct,
  FilterGroup,
  Href,
  NavGroup,
  NavLink,
  NavMenuItem,
  OfferView,
  ProductPageData,
  RedirectResult,
  ProductSummary,
  SubcategoryNav,
  SummaryPrice,
} from './catalog-types';
import { LISTING_PAGE_SIZE, runListingQuery } from '@repo/core/product-query/listing-query';
import type { SizeKind } from '@repo/core/types/product';

const HOUR = 3_600_000;
const ago = (hours: number) => new Date(Date.now() - hours * HOUR).toISOString();

const catalog = (...path: string[]): Href => ({ kind: 'path', path });
const content = (slug: string): Href => ({ kind: 'content', slug });

// --- Productos -------------------------------------------------------------------------------

type ExampleProduct = {
  slug: string;
  name: string;
  reason: string;
  typeLabel: string;
  sizeKind: SizeKind;
  tags: string[];
  price: 'checked' | 'may_have_changed' | 'amazon';
  filterValues?: Record<string, string[]>;
  /** Tallas que tienen las tiendas (de ejemplo, como el boceto: 30-35). Sin ellas: "la tienda no nos la da". */
  sizes?: string[];
  /** Tallas que solo tiene una tienda sin existencias (ficha: "agotada", boceto E5). */
  soldOutSizes?: string[];
};

const products: Record<string, ExampleProduct> = {
  a: {
    slug: 'ejemplo-bota-multitacos-nino-modelo-a',
    name: 'Bota multitacos de niño, modelo A',
    reason: 'Para césped artificial y sin cordones: se pone sola.',
    typeLabel: 'Botas',
    sizeKind: 'must_know',
    tags: ['Césped artificial (AG)'],
    sizes: ['30', '31', '32', '34', '35'],
    soldOutSizes: ['33'],
    price: 'checked',
    filterValues: { surface: ['ag'], closure: ['laceless'], audience: ['girl', 'boy'] },
  },
  b: {
    slug: 'ejemplo-bota-tacos-nina-nino-modelo-b',
    name: 'Bota de tacos de niña y niño, modelo B',
    reason: 'Suela para hierba natural, con cordones.',
    typeLabel: 'Botas',
    sizeKind: 'must_know',
    tags: ['Hierba natural (FG)'],
    sizes: ['31', '32', '33', '34', '35'],
    price: 'may_have_changed',
    filterValues: { surface: ['fg'], closure: ['laces'], audience: ['girl', 'boy'] },
  },
  c: {
    slug: 'ejemplo-bota-velcro-modelo-c',
    name: 'Bota con velcro, modelo C',
    reason: 'Velcro: no hace falta atar cordones.',
    typeLabel: 'Botas',
    sizeKind: 'must_know',
    tags: ['Césped artificial (AG)'],
    sizes: ['30', '31', '32', '33'],
    price: 'amazon',
    filterValues: { surface: ['ag'], closure: ['velcro'], audience: ['girl', 'boy'] },
  },
  d: {
    slug: 'ejemplo-bota-multitacos-modelo-d',
    name: 'Bota multitacos, modelo D',
    reason: 'Multitacos para tierra y moqueta.',
    typeLabel: 'Botas',
    sizeKind: 'must_know',
    tags: ['Tierra (TF)'],
    sizes: ['32', '33', '34', '35'],
    price: 'checked',
    filterValues: { surface: ['tf'], closure: ['laces'], audience: ['girl', 'boy'] },
  },
  e: {
    slug: 'ejemplo-bota-ligera-nina-nino-modelo-e',
    name: 'Bota ligera de niña y niño, modelo E',
    reason: 'Ligera para quien empieza.',
    typeLabel: 'Botas',
    sizeKind: 'must_know',
    tags: ['Césped artificial (AG)'],
    sizes: ['30', '31', '32', '33', '34', '35'],
    price: 'checked',
    filterValues: { surface: ['ag'], closure: ['laces'], audience: ['girl', 'boy'] },
  },
  va: {
    slug: 'ejemplo-bota-multitacos-adulto-modelo-a',
    name: 'Bota multitacos de adulto, modelo A',
    reason: 'La misma bota en tallas de adulto.',
    typeLabel: 'Botas',
    sizeKind: 'must_know',
    tags: ['Césped artificial (AG)'],
    sizes: ['38', '39', '40', '41', '42'],
    price: 'checked',
    filterValues: { surface: ['ag'], closure: ['laceless'], audience: ['adult'] },
  },
  vb: {
    slug: 'ejemplo-bota-tacos-modelo-a-fg',
    name: 'Bota de tacos, modelo A (FG)',
    reason: 'Versión para hierba natural.',
    typeLabel: 'Botas',
    sizeKind: 'must_know',
    tags: ['Hierba natural (FG)'],
    sizes: ['39', '40', '41', '42', '43'],
    price: 'checked',
    filterValues: { surface: ['fg'], closure: ['laces'], audience: ['adult'] },
  },
  vc: {
    slug: 'ejemplo-zapatilla-futbol-sala-modelo-a',
    name: 'Zapatilla de fútbol sala, modelo A',
    reason: 'Versión para pista o pabellón.',
    typeLabel: 'Fútbol sala',
    sizeKind: 'must_know',
    tags: ['Pista o pabellón (IC)'],
    price: 'amazon',
  },
  bal: {
    slug: 'ejemplo-balon-entrenamiento-modelo-b',
    name: 'Balón de entrenamiento, modelo B',
    reason: 'Aguanta campos duros.',
    typeLabel: 'Balón',
    sizeKind: 'by_age',
    tags: [],
    price: 'amazon',
  },
  cono: {
    slug: 'ejemplo-juego-conos-entrenamiento-modelo-c',
    name: 'Juego de conos de entrenamiento, modelo C',
    reason: 'Para entrenar en casa o en el parque.',
    typeLabel: 'Conos',
    sizeKind: 'not_needed',
    tags: [],
    price: 'may_have_changed',
  },
  gu: {
    slug: 'ejemplo-guantes-portero-nino-modelo-g',
    name: 'Guantes de portero de niño, modelo G',
    reason: 'Agarre para entrenar.',
    typeLabel: 'Guantes',
    sizeKind: 'must_know',
    tags: [],
    price: 'checked',
  },
  esp: {
    slug: 'ejemplo-espinilleras-pequenas-modelo-h',
    name: 'Espinilleras pequeñas, modelo H',
    reason: 'Caben bajo la media.',
    typeLabel: 'Espinilleras',
    sizeKind: 'must_know',
    tags: [],
    price: 'checked',
  },
};

// Más botas de ejemplo para el hub /botas-de-futbol/: pasa de 24 y así se prueba la dirección de
// resultados ("Ver más" y filtros pedidos al servidor). Mismos textos genéricos que las de arriba.
const extraBootLetters = 'FGHIJKLMNOPQRSTUVWXYZ'.split('');
const extraSurfaces = [
  ['ag', 'Césped artificial (AG)'],
  ['fg', 'Hierba natural (FG)'],
  ['tf', 'Tierra (TF)'],
] as const;
const extraClosures = ['laces', 'laceless', 'laces', 'velcro'] as const;
const extraReasons = [
  'Suela para hierba natural, con cordones.',
  'Multitacos para tierra y moqueta.',
  'Ligera para quien empieza.',
];
const extraPrices = ['checked', 'checked', 'may_have_changed', 'amazon'] as const;
const adultSizes = ['38', '39', '40', '41', '42', '43', '44'];
extraBootLetters.forEach((letter, i) => {
  const [surface, surfaceLabel] = extraSurfaces[i % extraSurfaces.length]!;
  products[`boot-${letter.toLowerCase()}`] = {
    slug: `ejemplo-bota-futbol-adulto-modelo-${letter.toLowerCase()}`,
    name: `Bota de fútbol de adulto, modelo ${letter}`,
    reason: extraReasons[i % extraReasons.length]!,
    typeLabel: 'Botas',
    sizeKind: 'must_know',
    tags: [surfaceLabel],
    sizes: adultSizes.filter((_, s) => (s + i) % 3 !== 0),
    price: extraPrices[i % extraPrices.length]!,
    filterValues: {
      surface: [surface],
      closure: [extraClosures[i % extraClosures.length]!],
      audience: ['adult'],
    },
  };
});

/** Tramos del filtro "Precio máximo" (en euros). */
const PRICE_TIERS = ['30', '50', '100'];

function summaryPrice(kind: ExampleProduct['price']): SummaryPrice {
  if (kind === 'amazon') return { kind: 'amazon' };
  return {
    kind: 'from',
    fromCents: 0,
    status: kind,
    checkedAt: kind === 'checked' ? ago(2) : ago(72),
  };
}

/** Tipo de producto de ejemplo (en la base de datos, `product_types.id`). */
const typeIdOf = (typeLabel: string) =>
  `example-type-${typeLabel
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')}`;

function summary(key: string): ProductSummary {
  const p = products[key];
  if (!p) throw new Error(`Producto de ejemplo desconocido: ${key}`);
  const price = summaryPrice(p.price);
  return {
    id: `example-${key}`,
    slug: p.slug,
    name: p.name,
    reason: p.reason,
    typeLabel: p.typeLabel,
    typeId: typeIdOf(p.typeLabel),
    sizeKind: p.sizeKind,
    tags: p.tags,
    image: null,
    price,
    filterValues: {
      ...p.filterValues,
      ...(p.sizes ? { size: p.sizes } : {}),
      // Como lo calcularía la fuente real: tramos que cumple el "desde" válido (Amazon sin cifra, ninguno).
      ...(price.kind === 'from'
        ? { maxPrice: PRICE_TIERS.filter((tier) => price.fromCents <= Number(tier) * 100) }
        : {}),
    },
    isExample: true,
  };
}

// --- Navegación (en la base de datos: navigation_items) ------------------------------------

const link = (label: string, href: Href): NavLink => ({ label, href });

// Megamenú (08-ui 1 A, boceto §8 MEGA). Solo páginas de prioridad 1 de 03 §3.2-3.10: las de
// prioridad 2 (Hombre, marcas, ofertas, "baratos" que no son botas, conos, petos, ropa…) entran
// cuando se publiquen (docs/PENDIENTES.md §13). Etiquetas cortas del boceto, pendientes de seo-agent.
const bootGroups: NavGroup[] = [
  {
    label: 'Para quién',
    links: [
      link('Niños y niñas', catalog('botas-de-futbol', 'ninos')),
      link('Mujer', catalog('botas-de-futbol', 'mujer')),
    ],
  },
  {
    label: 'Por campo',
    links: [
      link('Césped natural (FG)', catalog('botas-de-futbol', 'cesped-natural')),
      link('Césped artificial', catalog('botas-de-futbol', 'cesped-artificial')),
      link('Multitacos', catalog('botas-de-futbol', 'multitacos')),
    ],
  },
  {
    label: 'Por cierre',
    links: [link('Sin cordones', catalog('botas-de-futbol', 'sin-cordones'))],
  },
  {
    label: 'Por precio',
    links: [
      link('Botas baratas', content('botas-de-futbol-baratas')),
      link('Por menos de 30 €', content('botas-de-futbol-por-menos-de-30-euros')),
      link('Por menos de 50 €', content('botas-de-futbol-por-menos-de-50-euros')),
      link('Por menos de 100 €', content('botas-de-futbol-por-menos-de-100-euros')),
    ],
  },
  {
    label: 'Guías',
    links: [
      link('Las mejores botas', content('mejores-botas-de-futbol')),
      link('Botas de jugadores', content('botas-de-jugadores')),
      link('Tipos de tacos', content('tacos-fg-ag-mg-tf')),
      link('Talla de botas', content('talla-de-botas-de-futbol')),
    ],
  },
];

const menu: NavMenuItem[] = [
  {
    label: 'Regalos',
    href: content('regalos-de-futbol'),
    panel: {
      title: 'Regalos de fútbol',
      all: link('Ver todos los regalos', content('regalos-de-futbol')),
      photo: 'unsplash-120',
      photoDescription: 'niñas y niños jugando un partido',
      groups: [
        {
          label: 'Por edad',
          links: [
            link('De 5 a 7 años', content('regalos-de-futbol-ninos-5-a-7-anos')),
            link('De 8 a 10 años', content('regalos-de-futbol-ninos-8-a-10-anos')),
            link('De 11 y 12 años', content('regalos-de-futbol-ninos-11-y-12-anos')),
            link('Adolescentes', content('regalos-para-adolescentes-futboleros')),
          ],
        },
        {
          label: 'Para quién',
          links: [
            link('Niñas futboleras', content('regalos-para-ninas-futboleras')),
            link('Entrenadores', content('regalos-para-entrenadores-de-futbol')),
            link('Árbitros', content('regalos-para-arbitros-de-futbol')),
          ],
        },
        {
          label: 'Por precio',
          links: [link('Regalos baratos', content('regalos-de-futbol-baratos'))],
        },
        {
          label: 'De temporada',
          links: [link('Calendarios de adviento', content('calendarios-de-adviento-de-futbol'))],
        },
      ],
    },
  },
  {
    label: 'Botas',
    href: catalog('botas-de-futbol'),
    panel: {
      title: 'Botas de fútbol',
      all: link('Ver todas las botas', catalog('botas-de-futbol')),
      photo: 'unsplash-103',
      photoDescription: 'botas golpeando el balón en césped, plano bajo',
      groups: bootGroups,
    },
  },
  {
    label: 'Fútbol sala',
    href: catalog('zapatillas-futbol-sala'),
    panel: {
      title: 'Zapatillas de fútbol sala',
      all: link('Ver todas las zapatillas', catalog('zapatillas-futbol-sala')),
      photo: null,
      photoDescription: 'partido de fútbol sala en un pabellón',
      groups: [
        {
          label: 'Para quién',
          links: [
            link('Niños y niñas', catalog('zapatillas-futbol-sala', 'ninos')),
            link('Mujer', catalog('zapatillas-futbol-sala', 'mujer')),
          ],
        },
      ],
    },
  },
  {
    label: 'Balones',
    href: catalog('balones-de-futbol'),
    panel: {
      title: 'Balones de fútbol',
      all: link('Ver todos los balones', catalog('balones-de-futbol')),
      photo: null,
      photoDescription: 'balón en movimiento sobre césped',
      groups: [
        {
          label: 'Por talla',
          links: [
            link('Talla 3', catalog('balones-de-futbol', 'talla-3')),
            link('Talla 4', catalog('balones-de-futbol', 'talla-4')),
            link('Talla 5', catalog('balones-de-futbol', 'talla-5')),
          ],
        },
        {
          label: 'Por uso',
          links: [link('Fútbol sala', catalog('balones-de-futbol', 'futbol-sala'))],
        },
        {
          label: 'Balones oficiales',
          links: [
            link('Balón del Mundial 2026', content('balon-del-mundial')),
            link('Balón de la Champions', content('balon-de-la-champions')),
            link('Balón de LaLiga', content('balon-de-la-liga')),
          ],
        },
        { label: 'Guías', links: [link('Talla de balón', content('tallas-de-balon-de-futbol'))] },
      ],
    },
  },
  {
    label: 'Guantes de portero',
    href: catalog('guantes-de-portero'),
    panel: {
      title: 'Guantes de portero',
      all: link('Ver todos los guantes', catalog('guantes-de-portero')),
      photo: null,
      photoDescription: 'portera atrapando el balón',
      groups: [
        {
          label: 'Para quién',
          links: [link('Niños y niñas', catalog('guantes-de-portero', 'ninos'))],
        },
      ],
    },
  },
  {
    label: 'Espinilleras',
    href: catalog('espinilleras'),
    panel: {
      title: 'Espinilleras',
      all: link('Ver todas las espinilleras', catalog('espinilleras')),
      photo: null,
      photoDescription: 'espinilleras y medias en plena jugada, plano bajo',
      groups: [
        {
          label: 'Por tipo',
          links: [
            link('Pequeñas', catalog('espinilleras', 'pequenas')),
            link('Personalizadas', catalog('espinilleras', 'personalizadas')),
          ],
        },
        { label: 'Para quién', links: [link('Niños y niñas', catalog('espinilleras', 'ninos'))] },
      ],
    },
  },
  {
    label: 'Camisetas',
    href: catalog('camisetas-de-futbol'),
    panel: {
      title: 'Camisetas de fútbol',
      all: link('Ver todas las camisetas', catalog('camisetas-de-futbol')),
      photo: null,
      photoDescription: 'jugadoras con la camiseta de su equipo en un partido',
      groups: [
        { label: 'Para quién', links: [link('Mujer', catalog('camisetas-de-futbol', 'mujer'))] },
        {
          label: 'Selecciones',
          links: [link('Selección española', catalog('camisetas-de-futbol', 'seleccion-espanola'))],
        },
      ],
    },
  },
  {
    label: 'Entrenador y árbitro',
    // Dos hubs (entrenamiento y árbitro): el botón no lleva a una sola página (docs/PENDIENTES.md §16).
    href: catalog('material-de-entrenamiento'),
    panel: {
      title: 'Entrenador y árbitro',
      all: null,
      photo: null,
      photoDescription: 'entrenamiento con conos en el campo',
      groups: [
        {
          label: 'Entrenamiento',
          links: [
            link('Material de entrenamiento', catalog('material-de-entrenamiento')),
            link('Pizarras tácticas', catalog('material-de-entrenamiento', 'pizarras-tacticas')),
          ],
        },
        { label: 'Porterías', links: [link('Mini porterías', catalog('porterias-de-futbol'))] },
        { label: 'Árbitro', links: [link('Material de árbitro', catalog('material-de-arbitro'))] },
      ],
    },
  },
  { label: 'Guías', href: { kind: 'contentIndex' }, panel: null },
];

/** Subcategorías de los listados de botas (08-ui 2 A): las mismas del megamenú. */
const bootSubcategories: SubcategoryNav = {
  title: 'Botas de fútbol',
  rowLabel: 'Más botas de fútbol',
  all: {
    ...link('Todas las botas de fútbol', catalog('botas-de-futbol')),
    shortLabel: 'Todas las botas',
  },
  groups: bootGroups,
  rowGroupCount: 3,
};

const footerColumns = [
  {
    title: 'Regalos',
    links: [
      {
        label: 'Para niños de 11 y 12 años',
        href: content('regalos-de-futbol-ninos-11-y-12-anos'),
      },
      { label: 'Regalos de fútbol baratos', href: content('regalos-de-futbol-baratos') },
      { label: 'Para su entrenador', href: content('regalos-para-entrenadores-de-futbol') },
    ],
  },
  {
    title: 'Productos',
    links: [
      { label: 'Botas para niños y niñas', href: catalog('botas-de-futbol', 'ninos') },
      { label: 'Balones de fútbol', href: catalog('balones-de-futbol') },
      { label: 'Guantes de portero', href: catalog('guantes-de-portero') },
    ],
  },
  {
    title: 'Guías',
    links: [
      { label: 'Talla de balón', href: content('talla-de-balon') },
      { label: 'Tipos de tacos', href: content('tacos-fg-ag-mg-tf') },
      { label: 'Talla de botas', href: content('talla-de-botas-de-futbol') },
    ],
  },
  {
    title: 'Sobre nosotros',
    links: [
      { label: 'Cómo elegimos', href: catalog('como-elegimos') },
      { label: 'Afiliación', href: catalog('afiliacion') },
      { label: 'Autenticidad de camisetas', href: catalog('autenticidad-camisetas') },
      { label: 'Aviso legal y privacidad', href: catalog('aviso-legal') },
    ],
  },
];

// --- Colecciones y accesos -----------------------------------------------------------------

const col = (
  title: string,
  description: string,
  href: Href,
  photoDescription: string | null,
): CollectionLinkData => ({
  title,
  description,
  href,
  photoDescription,
});

const productTypes: CollectionLinkData[] = [
  col(
    'Botas de fútbol',
    'Por campo, edad y presupuesto',
    catalog('botas-de-futbol'),
    'botas golpeando el balón en césped, plano bajo',
  ),
  col(
    'Fútbol sala',
    'Zapatillas para pista',
    catalog('zapatillas-futbol-sala'),
    'partido de fútbol sala en un pabellón',
  ),
  col(
    'Balones',
    'Por talla y uso',
    catalog('balones-de-futbol'),
    'balón en movimiento sobre césped',
  ),
  col(
    'Guantes de portero',
    'Por talla de mano',
    catalog('guantes-de-portero'),
    'portera atrapando el balón',
  ),
  col(
    'Espinilleras',
    'Pequeñas y personalizadas',
    catalog('espinilleras'),
    'espinilleras y medias en plena jugada, plano bajo',
  ),
  col(
    'Camisetas',
    'De club y de selección',
    catalog('camisetas-de-futbol'),
    'jugadoras con la camiseta de su equipo en un partido',
  ),
  col(
    'Para entrenadores',
    'Material de entrenamiento',
    catalog('material-de-entrenamiento'),
    'entrenamiento con conos en el campo',
  ),
  col(
    'Para árbitros',
    'Silbatos y tarjetas',
    catalog('material-de-arbitro'),
    'árbitra pitando durante un partido',
  ),
];

const ideas: CollectionLinkData[] = [
  col('Para 5 a 7 años', 'Ideas por edad', content('regalos-de-futbol-ninos-5-a-7-anos'), null),
  col('Para 8 a 10 años', 'Ideas por edad', content('regalos-de-futbol-ninos-8-a-10-anos'), null),
  col('Para 11 y 12 años', 'Ideas por edad', content('regalos-de-futbol-ninos-11-y-12-anos'), null),
  col('Para adolescentes', 'Ideas por edad', content('regalos-para-adolescentes-futboleros'), null),
  col('Para niñas futboleras', 'Ideas para ella', content('regalos-para-ninas-futboleras'), null),
  col(
    'Para su entrenador',
    'Ideas por precio',
    content('regalos-para-entrenadores-de-futbol'),
    null,
  ),
  col('Para un árbitro', 'Ideas por precio', content('regalos-para-arbitros-de-futbol'), null),
  col(
    'Regalos de fútbol baratos',
    'Hasta 10, entre 10 y 20 y entre 20 y 40 €',
    content('regalos-de-futbol-baratos'),
    null,
  ),
];

const budget: CollectionLinkData[] = [
  col(
    'Botas por menos de 30 €',
    'Selección con precio comprobado',
    content('botas-de-futbol-por-menos-de-30-euros'),
    'botas golpeando el balón en césped, plano bajo',
  ),
  col(
    'Botas por menos de 50 €',
    'Selección con precio comprobado',
    content('botas-de-futbol-por-menos-de-50-euros'),
    'botas golpeando el balón en césped, plano bajo',
  ),
  col(
    'Botas por menos de 100 €',
    'Selección con precio comprobado',
    content('botas-de-futbol-por-menos-de-100-euros'),
    'botas golpeando el balón en césped, plano bajo',
  ),
  col(
    'Regalos de fútbol baratos',
    'Por tramos de precio',
    content('regalos-de-futbol-baratos'),
    'niñas y niños jugando un partido',
  ),
];

const exampleRedirects: Record<string, RedirectResult> = {
  'botas-de-futbol/nino': { toPath: 'botas-de-futbol/ninos', statusCode: 301 },
};

// --- Páginas de catálogo -------------------------------------------------------------------

function countOptions(
  keys: string[],
  filterKey: string,
  options: { value: string; label: string }[],
) {
  const items = keys.map(summary);
  return options.map((o) => ({
    ...o,
    count: items.filter((p) => p.filterValues[filterKey]?.includes(o.value)).length,
  }));
}

/** Opciones de talla: las que tiene alguna bota de la página, en orden numérico. */
function sizeOptions(keys: string[]) {
  const sizes = [...new Set(keys.flatMap((k) => products[k]?.sizes ?? []))].sort(
    (a, b) => Number(a) - Number(b),
  );
  return sizes.map((size) => ({ value: size, label: size }));
}

const kidsBoots = ['a', 'b', 'c', 'd', 'e'];
const allBoots = [
  ...kidsBoots,
  'va',
  'vb',
  ...extraBootLetters.map((l) => `boot-${l.toLowerCase()}`),
];

const bootFilters = (keys: string[]): FilterGroup[] => [
  {
    key: 'surface',
    param: 'superficie',
    label: 'Tipo de campo',
    control: 'checkbox',
    options: countOptions(keys, 'surface', [
      { value: 'ag', label: 'Césped artificial (AG)' },
      { value: 'fg', label: 'Hierba natural (FG)' },
      { value: 'tf', label: 'Tierra (TF)' },
      { value: 'ic', label: 'Pista o pabellón (IC)' },
    ]),
    note: '¿No sabes qué campo es?',
    noteLink: { label: 'Guía de tipos de tacos', href: content('tacos-fg-ag-mg-tf') },
  },
  {
    key: 'closure',
    param: 'cierre',
    label: 'Cierre',
    control: 'checkbox',
    options: countOptions(keys, 'closure', [
      { value: 'laces', label: 'Con cordones' },
      { value: 'velcro', label: 'Velcro' },
      { value: 'laceless', label: 'Sin cordones' },
    ]),
  },
  // Orden del boceto: campo, cierre, precio máximo, para quién y talla.
  {
    key: 'maxPrice',
    param: 'precio',
    label: 'Precio máximo',
    control: 'radio',
    options: countOptions(
      keys,
      'maxPrice',
      PRICE_TIERS.map((tier) => ({ value: tier, label: `Hasta ${tier} €` })),
    ),
    note: 'Las botas sin precio en nuestra web (por ejemplo, las de Amazon) no aparecen al filtrar por precio.',
  },
  {
    key: 'audience',
    param: 'publico',
    label: 'Para quién',
    control: 'checkbox',
    options: countOptions(keys, 'audience', [
      { value: 'girl', label: 'Niña (incluye unisex)' },
      { value: 'boy', label: 'Niño (incluye unisex)' },
      { value: 'adult', label: 'Adulto' },
    ]).filter((o) => o.count > 0),
  },
  {
    key: 'size',
    param: 'talla',
    label: 'Talla',
    labelNote: 'solo si la tienda nos la da',
    control: 'size',
    options: countOptions(keys, 'size', sizeOptions(keys)),
  },
];

const bootsShortAnswer = {
  text: 'Elige primero por el campo donde juega y después por cómo se calza. La talla, en la ficha de cada bota.',
  whatToLookAt: ['El campo donde juega.', 'Si se ata los cordones solo.', 'La talla, en la ficha.'],
};

const bootsFaq = [
  {
    question: '¿Qué botas necesita para césped artificial?',
    answer: 'Respuesta aprobada por el equipo, con enlace a la guía de tipos de tacos.',
  },
  { question: '¿Con velcro o con cordones?', answer: 'Respuesta aprobada por el equipo.' },
];

const bootsRelated: CollectionLinkData[] = [
  col(
    'Botas sin cordones',
    'Por cierre',
    catalog('botas-de-futbol', 'sin-cordones'),
    'botas golpeando el balón en césped, plano bajo',
  ),
  col(
    'Para césped artificial',
    'Por campo',
    catalog('botas-de-futbol', 'cesped-artificial'),
    'césped artificial con bolitas de goma, plano bajo',
  ),
  col(
    'Por menos de 30 €',
    'Por presupuesto',
    content('botas-de-futbol-por-menos-de-30-euros'),
    'botas golpeando el balón en césped, plano bajo',
  ),
  col(
    'Regalos para 8 a 10 años',
    'Regalos de esa edad',
    content('regalos-de-futbol-ninos-8-a-10-anos'),
    'niñas y niños jugando un partido',
  ),
  col(
    'Talla de botas',
    'Guía',
    content('talla-de-botas-de-futbol'),
    'botas golpeando el balón en césped, plano bajo',
  ),
];

/** Productos de una página de catálogo: la primera página, el total y sus filtros. */
const listingKeys: Record<string, string[]> = {};
function listing(keys: string[]) {
  return {
    products: keys.slice(0, LISTING_PAGE_SIZE).map(summary),
    productCount: keys.length,
    filters: bootFilters(keys),
  };
}

const bootsHubCrumb = { label: 'Botas de fútbol', href: catalog('botas-de-futbol') };
const home = { label: 'Inicio', href: { kind: 'home' } as Href };

const catalogPages: Record<string, CatalogPageData> = {
  'botas-de-futbol': {
    pageId: 'example-page-boots',
    kind: 'hub',
    path: ['botas-de-futbol'],
    // Plantilla de 03 §7.4 (hub). El hub aún no tiene pantalla propia en el boceto: se pinta con la
    // plantilla del listado (provisional, docs/pipeline/11-dev.md).
    seo: {
      title: 'Botas de fútbol: cómo elegirlas y dónde comprarlas',
      description:
        'Botas de fútbol por campo, edad y presupuesto. Te explicamos qué mirar y comparamos precios en varias tiendas, con fecha.',
      noindex: true,
    },
    h1: 'Botas de fútbol',
    breadcrumbs: [home, bootsHubCrumb],
    productNoun: { singular: 'bota', plural: 'botas' },
    ...listing(allBoots),
    finderCta: true,
    shortAnswer: bootsShortAnswer,
    shortAnswerIsExample: true,
    dateModified: '2026-12-05',
    related: bootsRelated,
    faq: bootsFaq,
    faqIsExample: true,
    subcategories: bootSubcategories,
  },
  'botas-de-futbol/ninos': {
    pageId: 'example-page-boots-kids',
    kind: 'subcategory',
    path: ['botas-de-futbol', 'ninos'],
    seo: {
      // 03 §3.2 / §7.4 (subcategoría). noindex mientras sean datos de ejemplo.
      title: 'Botas de fútbol para niños y niñas: qué mirar',
      description:
        'Botas de fútbol para niños y niñas por tipo de campo y cierre. Te explicamos qué mirar y comparamos precios en varias tiendas.',
      noindex: true,
    },
    h1: 'Botas de fútbol para niños y niñas',
    breadcrumbs: [
      home,
      bootsHubCrumb,
      { label: 'Para niños y niñas', href: catalog('botas-de-futbol', 'ninos') },
    ],
    productNoun: { singular: 'bota', plural: 'botas' },
    ...listing(kidsBoots),
    finderCta: true,
    shortAnswer: bootsShortAnswer,
    shortAnswerIsExample: true,
    dateModified: '2026-12-05',
    related: bootsRelated,
    faq: bootsFaq,
    faqIsExample: true,
    subcategories: bootSubcategories,
  },
};

listingKeys['botas-de-futbol'] = allBoots;
listingKeys['botas-de-futbol/ninos'] = kidsBoots;

// --- Fichas --------------------------------------------------------------------------------

const bySize = (a: string, b: string) => Number(a) - Number(b) || a.localeCompare(b);

/**
 * Ofertas de ejemplo del boceto. Tallas de ejemplo: la tienda A tiene todas las del producto, la B
 * una de cada dos, la C las dos primeras, Amazon no lo dice y la D (agotada) las agotadas.
 */
function exampleOffers(p: ExampleProduct): OfferView[] {
  const base = { priceCents: 0, isAmazon: false, isExample: true } as const;
  const sizes = p.sizes ?? null;
  return [
    {
      ...base,
      sizes,
      id: 'example-offer-a',
      storeName: 'Tienda Ejemplo A',
      status: 'checked',
      availability: 'in_stock',
      checkedAt: ago(2),
    },
    {
      ...base,
      sizes: sizes && sizes.filter((_, i) => i % 2 === 0),
      id: 'example-offer-b',
      storeName: 'Tienda Ejemplo B',
      status: 'may_have_changed',
      availability: 'in_stock',
      checkedAt: ago(48),
    },
    {
      ...base,
      sizes: sizes && sizes.slice(0, 2),
      id: 'example-offer-c',
      storeName: 'Tienda Ejemplo C',
      status: 'not_counted',
      availability: 'unknown',
      checkedAt: ago(9 * 24),
    },
    {
      ...base,
      sizes: null,
      id: 'example-offer-amazon',
      storeName: 'Amazon',
      isAmazon: true,
      priceCents: null,
      status: 'no_price',
      availability: 'unknown',
      checkedAt: null,
    },
    {
      ...base,
      sizes: sizes && (p.soldOutSizes ?? []),
      id: 'example-offer-d',
      storeName: 'Tienda Ejemplo D',
      status: 'checked',
      availability: 'out_of_stock',
      checkedAt: ago(4),
    },
  ];
}

function productPage(key: string): ProductPageData | null {
  const p = products[key];
  if (!p) return null;
  const offers = exampleOffers(p);
  const available = new Set(p.sizes ?? []);
  const counted = offers.filter(
    (o) =>
      o.availability !== 'out_of_stock' &&
      (o.status === 'checked' || o.status === 'may_have_changed'),
  );
  return {
    pageId: `example-page-product-${key}`,
    productId: `example-${key}`,
    slug: p.slug,
    name: p.name,
    brandName: null,
    isExample: true,
    typeLabel: p.typeLabel,
    sizeKind: p.sizeKind,
    tags: p.tags,
    seo: {
      // 03 §7.4 (ficha): "{Marca} {Modelo} {versión}: precios y análisis". Ficha básica de ejemplo: noindex.
      title: `${p.name}: precios y análisis`,
      description: `${p.reason} Compara el precio en varias tiendas, con fecha y hora de comprobación.`,
      noindex: true,
    },
    breadcrumbs: [
      home,
      bootsHubCrumb,
      { label: 'Para niños y niñas', href: catalog('botas-de-futbol', 'ninos') },
    ],
    images: [],
    shortAnswer:
      'Buena bota de entrada para césped artificial, sin cordones para que se la ponga solo.',
    fromCents: counted.length > 0 ? 0 : null,
    countedStores: counted.length,
    offers,
    sizes: [...(p.sizes ?? []), ...(p.soldOutSizes ?? [])]
      .sort(bySize)
      .map((label) => ({ label, available: available.has(label) })),
    sizeGuide: {
      // Pasos del boceto (ejemplo): el texto definitivo lo aprueba el equipo.
      steps: [
        'Mide su pie de talón a dedo, de pie.',
        'Busca esa medida en la tabla de tallas de la marca, en la tienda.',
        'Si dudas entre dos tallas, pregunta en la tienda antes de pagar.',
      ],
      link: {
        label: 'Guía completa: talla de botas de fútbol',
        href: content('talla-de-botas-de-futbol'),
      },
      isExample: true,
    },
    forWhom: {
      yes: ['Juega en césped artificial casi siempre.', 'Todavía no se ata los cordones.'],
      no: ['Juega en hierba natural: mira la versión FG.'],
    },
    facts: [
      { label: 'Tipo de campo', value: 'Césped artificial (AG)', sourceUrl: null },
      { label: 'Cierre', value: 'Sin cordones', sourceUrl: null },
      { label: 'Para quién', value: 'Niño o niña', sourceUrl: null },
    ],
    versions: ['va', 'vb', 'vc'].map(summary),
    alternatives: ['b', 'c', 'd', 'e'].map(summary),
    alsoIn: [
      { label: 'Botas de fútbol para niños y niñas', href: catalog('botas-de-futbol', 'ninos') },
      { label: 'Botas de fútbol sin cordones', href: catalog('botas-de-futbol', 'sin-cordones') },
      {
        label: 'Regalos de fútbol para niños de 8 a 10 años',
        href: content('regalos-de-futbol-ninos-8-a-10-anos'),
      },
    ],
    dateModified: '2026-12-05',
  };
}

// --- Comparador -------------------------------------------------------------------------------

/**
 * Atributos comparables de botas (en la base de datos, `attribute_definitions.comparable`; el seed
 * los marca así desde la ronda 5) en su `sort_order` del seed: audience, surface, closure.
 */
const bootCompareAttributes = [
  { key: 'audience', label: 'Para quién' },
  { key: 'surface', label: 'Tipo de campo' },
  { key: 'closure', label: 'Cierre' },
];

/** Valor visible de cada atributo (las mismas etiquetas que la ficha y los filtros de ejemplo). */
function compareValue(key: string, values: string[] | undefined): string | null {
  if (!values || values.length === 0) return null;
  if (key === 'audience') {
    if (values.includes('adult')) return 'Adulto';
    return values.includes('girl') && values.includes('boy')
      ? 'Niño o niña'
      : values.includes('girl')
        ? 'Niña'
        : 'Niño';
  }
  const labels: Record<string, Record<string, string>> = {
    surface: {
      ag: 'Césped artificial (AG)',
      fg: 'Hierba natural (FG)',
      tf: 'Tierra (TF)',
      ic: 'Pista o pabellón (IC)',
    },
    closure: { laces: 'Con cordones', velcro: 'Velcro', laceless: 'Sin cordones' },
  };
  return values.map((v) => labels[key]?.[v] ?? v).join(', ');
}

/** Precio de la columna: la oferta que da el "desde" en exampleOffers (A comprobada, B de hace 2 días). */
function comparePrice(p: ExampleProduct): ComparePrice {
  if (p.price === 'amazon') return { kind: 'amazon', offerId: 'example-offer-amazon' };
  const offer = exampleOffers(p).find((o) => o.status === p.price && o.availability === 'in_stock');
  if (!offer?.checkedAt) return { kind: 'unchecked' };
  return {
    kind: 'from',
    fromCents: 0,
    status: p.price,
    checkedAt: offer.checkedAt,
    offerId: offer.id,
    storeName: offer.storeName,
  };
}

function compareProduct(key: string): CompareProduct {
  const p = products[key]!;
  return {
    product: summary(key),
    price: comparePrice(p),
    values: Object.fromEntries(
      bootCompareAttributes.map(({ key: attr }) => [
        attr,
        compareValue(attr, p.filterValues?.[attr]),
      ]),
    ),
  };
}

function comparePage(ids: string[]): ComparePageData | null {
  const keys = ids.map((id) => id.replace(/^example-/, '')).filter((key) => key in products);
  const [first] = keys;
  if (first === undefined) return null;
  const typeLabel = products[first]!.typeLabel;
  const sameType = keys.filter((key) => products[key]!.typeLabel === typeLabel);
  const isBoots = typeLabel === 'Botas';
  return {
    typeId: typeIdOf(typeLabel),
    // Solo las botas tienen hub en los datos de ejemplo; el resto, el nombre del tipo en minúscula.
    plural: isBoots ? 'botas' : typeLabel.toLocaleLowerCase('es'),
    breadcrumbs: isBoots ? [home, bootsHubCrumb] : [home],
    listHref: isBoots ? bootsHubCrumb.href : home.href,
    attributes: isBoots ? bootCompareAttributes : [],
    products: sameType.map(compareProduct),
    otherType: keys
      .filter((key) => products[key]!.typeLabel !== typeLabel)
      .map((key) => link(products[key]!.name, { kind: 'product', slug: products[key]!.slug })),
    missingCount: ids.length - keys.length,
    isExample: true,
  };
}

const productBySlug = new Map(Object.entries(products).map(([key, p]) => [p.slug, key]));

// --- Fuente ----------------------------------------------------------------------------------

export const exampleCatalogSource: CatalogSource = {
  async getNavigation() {
    return { menu, footerColumns };
  },
  async getHomePage() {
    return {
      pageId: 'example-page-home',
      seo: {
        // 03 §14.4 (usuario, 12-12-2026): principal "tiendas de fútbol online" delante; la web añade
        // " | {marca}" desde @repo/brand, como en el resto de páginas.
        title: 'Tiendas de fútbol online: compara precios',
        description:
          'Comparamos botas, balones, guantes y regalos en varias tiendas de fútbol online, con la fecha de cada precio. Consejo breve para familias y jugadores.',
        noindex: true,
      },
      h1: 'Tiendas de fútbol online, comparadas con criterio',
      commercialTitle: 'Fútbol sin rodeos.',
      intro:
        'Te decimos qué mirar y comparamos el precio en varias tiendas de fútbol online, con la fecha en que lo comprobamos.',
      heroPhoto: 'unsplash-101',
      entryLinks: [
        col(
          'Para mi hijo o hija',
          'Botas, espinilleras y guantes por edad',
          catalog('para-ninos-y-ninas'),
          'niña o niño conduciendo el balón en un partido',
        ),
        col(
          'Para regalar',
          'Ideas por edad y presupuesto, sin saber de fútbol',
          catalog('para-regalar'),
          'niñas y niños celebrando un gol en el campo',
        ),
        col(
          'Para mí',
          'Compara precios del modelo que buscas',
          catalog('para-mi'),
          'jugadora adulta disparando a puerta',
        ),
      ],
      season: {
        title: 'Regalos de Navidad y Reyes',
        text: 'Ideas por edad y por presupuesto.',
        ctaLabel: 'Ver regalos',
        href: content('regalos-de-futbol'),
        photo: 'unsplash-120',
      },
      productTypes,
      ideas,
      selection: ['a', 'bal', 'cono', 'gu', 'esp'].map(summary),
      budget,
      howWeChoose: {
        title: 'Cómo comparamos las tiendas de fútbol online',
        text: 'Recomendamos lo que encaja con cada jugador, no lo que más comisión deja. Y te enseñamos su precio en varias tiendas de fútbol online, con la fecha en que lo comprobamos.',
        // Aprobado tal cual por el usuario (12-12-2026, ronda 5): ya no lleva la marca "Ejemplo".
        textIsExample: false,
        linkLabel: 'Cómo elegimos y cómo nos financiamos',
        href: catalog('como-elegimos'),
        photo: 'unsplash-125',
      },
      // 03 §14.6, validadas por el usuario (12-12-2026, P1 A).
      faqTitle: 'Preguntas frecuentes sobre las tiendas de fútbol online',
      faq: [
        {
          question: '¿Vendéis vosotros?',
          answer:
            'No. Somos un comparador: te contamos qué mirar y te llevamos a la tienda que lo vende. La compra, el envío y las devoluciones son con esa tienda.',
        },
        {
          question: '¿Qué tiendas de fútbol online comparáis?',
          answer:
            'Las tiendas online con las que trabajamos. En cada producto ves cuáles lo tienen, con su precio y la fecha en que lo comprobamos.',
        },
        {
          question: '¿El precio es el mismo que en la tienda?',
          answer:
            'Lo tomamos de la tienda y te decimos cuándo lo comprobamos. Si hace más de un día, avisamos de que puede haber cambiado. El que vale es el que veas en la tienda al pagar.',
        },
        {
          question: '¿Cómo os financiáis?',
          answer:
            'Si compras desde nuestros enlaces, la tienda nos paga una comisión. Recomendamos lo que encaja con cada jugador, no lo que más comisión deja. Lo contamos en "Cómo elegimos y cómo nos financiamos".',
        },
      ],
      faqIsExample: false,
    };
  },
  async getCatalogPage(_locale, path) {
    return catalogPages[path.join('/')] ?? null;
  },
  async queryCatalogListing(_locale, path, query) {
    const page = catalogPages[path.join('/')];
    const keys = listingKeys[path.join('/')];
    if (!page || !keys) return null;
    return runListingQuery(keys.map(summary), page.filters, query);
  },
  async listPrebuiltCatalogPaths() {
    return Object.values(catalogPages).map((p) => p.path);
  },
  async getProductPage(_locale, slug) {
    const key = productBySlug.get(slug);
    return key ? productPage(key) : null;
  },
  async getComparePage(_locale, ids) {
    return comparePage(ids);
  },
  async findRedirect(_locale, path) {
    // La misma redirección de ejemplo que supabase/seed.sql.
    return exampleRedirects[path] ?? null;
  },
};
