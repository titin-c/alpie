// DATOS DE EJEMPLO (paso 11). Copian el boceto aprobado (docs/pipeline/08-ui-pantallas.html):
// productos y tiendas inventados con nombres genéricos ("modelo A", "Tienda Ejemplo A"), todos con
// isExample = true, que la web marca con la etiqueta "Ejemplo" y sin cifras (00,00 €). Ningún
// precio ni dato técnico real. El estado de cada precio viene ya dado (como lo daría la vista
// `offer_price_status`): aquí no se calcula la regla de precio válido.
import type { CatalogSource } from './catalog-source';
import type {
  BootFinderData,
  CatalogPageData,
  ContentIndexData,
  ContentPageData,
  GiftPageData,
  GuidePageData,
  SitemapEntry,
  CollectionLinkData,
  ComparePageData,
  ComparePrice,
  CompareProduct,
  Crumb,
  FaqItem,
  FilterGroup,
  Href,
  NavGroup,
  NavLink,
  NavMenuItem,
  OfferView,
  ProductPageData,
  RedirectResult,
  SearchHit,
  SearchResults,
  ProductNoun,
  ProductSummary,
  SubcategoryNav,
  SummaryPrice,
} from './catalog-types';
import { productTitle } from '@repo/core/content/title';
import { orderByLowestTier } from '@repo/core/indexing/listing-overlap';
import { LISTING_PAGE_SIZE, runListingQuery } from '@repo/core/product-query/listing-query';
import type { SizeKind } from '@repo/core/types/product';
import { buildIndex, related, search, type SearchDoc } from '@repo/core/search/search';
import searchTerms from '../data/example-search-terms.json';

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

// Ronda 6 (12-12-2026): productos de ejemplo de regalos, balones, fútbol sala y el resto de hubs. Los
// de la pantalla 4, 5 y 6 del boceto (r1-r10, g3-gs, z1-z2) con sus mismos nombres y motivos; los que
// no estaban en el boceto (marcados aquí "nuevo") solo existen para que ninguna categoría del menú
// salga vacía. Todo es inventado y lleva la etiqueta "Ejemplo".
const exampleProduct = (
  slug: string,
  name: string,
  reason: string,
  typeLabel: string,
  sizeKind: SizeKind,
  price: ExampleProduct['price'],
  filterValues?: Record<string, string[]>,
): ExampleProduct => ({ slug, name, reason, typeLabel, sizeKind, tags: [], price, filterValues });
Object.assign(products, {
  r1: exampleProduct(
    'ejemplo-porteria-plegable-jardin-modelo-d',
    'Portería plegable para jardín, modelo D',
    'Para jugar en casa sin saber su talla.',
    'Portería',
    'not_needed',
    'checked',
  ),
  r2: exampleProduct(
    'ejemplo-juego-punteria-porteria-modelo-k',
    'Juego de puntería con portería, modelo K',
    'Para retar a toda la familia.',
    'Juego',
    'not_needed',
    'amazon',
  ),
  r3: exampleProduct(
    'ejemplo-balon-firmado-recuerdo-modelo-e',
    'Balón firmado de recuerdo, modelo E',
    'Para quien colecciona cosas de su equipo.',
    'Balón',
    'by_age',
    'checked',
  ),
  r4: exampleProduct(
    'ejemplo-bufanda-equipo-modelo-l',
    'Bufanda de su equipo, modelo L',
    'Para ir al estadio.',
    'Bufanda',
    'not_needed',
    'checked',
  ),
  r5: exampleProduct(
    'ejemplo-camiseta-club-modelo-h',
    'Camiseta de su club, modelo H',
    'Mira antes qué talla usa.',
    'Camiseta',
    'must_know',
    'may_have_changed',
  ),
  r6: exampleProduct(
    'ejemplo-balon-con-nombre-modelo-n',
    'Balón con su nombre, modelo N',
    'Le hará ilusión verlo con su nombre.',
    'Balón',
    'by_age',
    'checked',
  ),
  r7: exampleProduct(
    'ejemplo-espinilleras-con-nombre-modelo-f',
    'Espinilleras con su nombre, modelo F',
    'Personalizadas para su equipo.',
    'Espinilleras',
    'must_know',
    'checked',
  ),
  r8: exampleProduct(
    'ejemplo-conos-escalera-agilidad-modelo-g',
    'Juego de conos y escalera de agilidad, modelo G',
    'Para entrenar solo en el parque.',
    'Conos',
    'not_needed',
    'checked',
  ),
  r9: exampleProduct(
    'ejemplo-silbato-tarjetas-arbitro-modelo-i',
    'Silbato y tarjetas de árbitro, modelo I',
    'Para el que siempre quiere pitar.',
    'Silbato',
    'not_needed',
    'amazon',
  ),
  r10: exampleProduct(
    'ejemplo-bolsa-botas-modelo-j',
    'Bolsa para las botas, modelo J',
    'Práctica para ir al entrenamiento.',
    'Bolsa',
    'not_needed',
    'checked',
  ),
  g3: exampleProduct(
    'ejemplo-balon-entrenamiento-talla-3-modelo-p',
    'Balón de entrenamiento talla 3, modelo P',
    'Ligero para los más pequeños.',
    'Balón',
    'by_age',
    'checked',
  ),
  g4: exampleProduct(
    'ejemplo-balon-entrenamiento-talla-4-modelo-q',
    'Balón de entrenamiento talla 4, modelo Q',
    'Para fútbol 7.',
    'Balón',
    'by_age',
    'may_have_changed',
  ),
  g5: exampleProduct(
    'ejemplo-balon-entrenamiento-talla-5-modelo-r',
    'Balón de entrenamiento talla 5, modelo R',
    'Para entrenar en césped artificial.',
    'Balón',
    'by_age',
    'amazon',
  ),
  gs: exampleProduct(
    'ejemplo-balon-futbol-sala-modelo-s',
    'Balón de fútbol sala, modelo S',
    'Bota menos en pista.',
    'Balón',
    'by_age',
    'checked',
  ),
  z1: {
    ...exampleProduct(
      'ejemplo-zapatilla-futbol-sala-modelo-t',
      'Zapatilla de fútbol sala, modelo T',
      'Suela lisa para pista o pabellón.',
      'Fútbol sala',
      'must_know',
      'checked',
      { surface: ['ic'], closure: ['laces'], audience: ['adult'] },
    ),
    tags: ['Pista o pabellón (IC)'],
  },
  z2: {
    ...exampleProduct(
      'ejemplo-zapatilla-futbol-sala-velcro-modelo-u',
      'Zapatilla de fútbol sala con velcro, modelo U',
      'Velcro y suela que no marca.',
      'Fútbol sala',
      'must_know',
      'checked',
      { surface: ['ic'], closure: ['velcro'], audience: ['girl', 'boy'] },
    ),
    tags: ['Pista o pabellón (IC)'],
  },
  // Nuevos (no estaban en el boceto).
  gv: exampleProduct(
    'ejemplo-guantes-portero-adulto-modelo-v',
    'Guantes de portero de adulto, modelo V',
    'Agarre para partido.',
    'Guantes',
    'must_know',
    'may_have_changed',
  ),
  ew: exampleProduct(
    'ejemplo-espinilleras-nina-nino-modelo-w',
    'Espinilleras de niña y niño, modelo W',
    'Con tobillera para los más pequeños.',
    'Espinilleras',
    'must_know',
    'checked',
  ),
  cx: exampleProduct(
    'ejemplo-camiseta-futbol-mujer-modelo-x',
    'Camiseta de fútbol de mujer, modelo X',
    'Corte de mujer.',
    'Camiseta',
    'must_know',
    'checked',
  ),
  cy: exampleProduct(
    'ejemplo-camiseta-seleccion-modelo-y',
    'Camiseta de selección, modelo Y',
    'Mira antes qué talla usa.',
    'Camiseta',
    'must_know',
    'amazon',
  ),
  pz: exampleProduct(
    'ejemplo-pizarra-tactica-magnetica-modelo-z',
    'Pizarra táctica magnética, modelo Z',
    'Para explicar jugadas en el descanso.',
    'Pizarra',
    'not_needed',
    'checked',
  ),
  ca: exampleProduct(
    'ejemplo-calendario-adviento-futbol-modelo-aa',
    'Calendario de adviento de fútbol, modelo AA',
    'Una sorpresa futbolera cada día.',
    'Calendario',
    'not_needed',
    'checked',
  ),
} satisfies Record<string, ExampleProduct>);
// Fútbol sala de ejemplo de la ficha (vc): adulto, pista.
products.vc!.filterValues = { surface: ['ic'], closure: ['laces'], audience: ['adult'] };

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

/**
 * Tramos de regalos (02-ux F2, validados por el usuario): el "desde" válido entra en uno (de min,
 * excluido, a max, incluido). Con los precios simbólicos de ejemplo (0 €), todos en "Hasta 10 €".
 */
const GIFT_TIERS = [
  { value: 'hasta-10', label: 'Hasta 10 €', min: -1, max: 10 },
  { value: '10-20', label: 'Entre 10 y 20 €', min: 10, max: 20 },
  { value: '20-40', label: 'Entre 20 y 40 €', min: 20, max: 40 },
  { value: '40-70', label: 'Entre 40 y 70 €', min: 40, max: 70 },
  { value: 'mas-70', label: 'Más de 70 €', min: 70, max: Number.POSITIVE_INFINITY },
];

/**
 * Conjunto de ejemplo sin precios (usuario, 14-12-2026): con `EXAMPLE_DATA_PRICES=none` todos los
 * productos de ejemplo quedan como al principio de verdad (solo Amazon, sin cifra) y la web oculta
 * sola lo que depende del precio. Solo afecta a los datos de ejemplo; sirve para verlo y probarlo.
 */
const EXAMPLE_NO_PRICES = process.env.EXAMPLE_DATA_PRICES === 'none';
if (EXAMPLE_NO_PRICES) for (const p of Object.values(products)) p.price = 'amazon';

/** Contenido que solo tiene sentido con precios (por menos de X €, baratas): ver PriceCoverage. */
const PRICE_ONLY_SLUGS = [
  'botas-de-futbol-baratas',
  ...PRICE_TIERS.map((euros) => `botas-de-futbol-por-menos-de-${euros}-euros`),
  'regalos-de-futbol-baratos',
];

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
        ? {
            maxPrice: PRICE_TIERS.filter((tier) => price.fromCents <= Number(tier) * 100),
            giftTier: GIFT_TIERS.filter(
              (tier) => price.fromCents > tier.min * 100 && price.fromCents <= tier.max * 100,
            ).map((tier) => tier.value),
          }
        : {}),
    },
    isExample: true,
  };
}

// --- Navegación (en la base de datos: navigation_items) ------------------------------------

const link = (label: string, href: Href): NavLink => ({ label, href });

// Megamenú (08-ui 1 A, boceto §8 MEGA). Solo páginas de prioridad 1 de 03 §3.2-3.10: las de
// prioridad 2 (Hombre, marcas, ofertas, "baratos" que no son botas, conos, petos, ropa…) entran
// cuando se publiquen (docs/PENDIENTES.md §13). Etiquetas largas de 15-seo §6 (usuario, 13-12-2026,
// A): cada enlace se entiende solo, en el menú y en la columna lateral.
const bootGroups: NavGroup[] = [
  {
    label: 'Para quién',
    links: [
      link('Botas para niños y niñas', catalog('botas-de-futbol', 'ninos')),
      link('Botas de mujer', catalog('botas-de-futbol', 'mujer')),
    ],
  },
  {
    label: 'Por campo',
    links: [
      link('Botas FG (césped natural)', catalog('botas-de-futbol', 'cesped-natural')),
      link('Botas de césped artificial', catalog('botas-de-futbol', 'cesped-artificial')),
      link('Botas multitacos', catalog('botas-de-futbol', 'multitacos')),
    ],
  },
  {
    label: 'Por cierre',
    links: [link('Botas sin cordones', catalog('botas-de-futbol', 'sin-cordones'))],
  },
  {
    label: 'Por precio',
    links: [
      link('Botas baratas', content('botas-de-futbol-baratas')),
      link('Botas por menos de 30 €', content('botas-de-futbol-por-menos-de-30-euros')),
      link('Botas por menos de 50 €', content('botas-de-futbol-por-menos-de-50-euros')),
      link('Botas por menos de 100 €', content('botas-de-futbol-por-menos-de-100-euros')),
    ],
  },
  {
    label: 'Guías',
    links: [
      link('Mejores botas de fútbol', content('mejores-botas-de-futbol')),
      link('Botas de jugadores', content('botas-de-jugadores')),
      link('Tacos FG, AG, MG y TF', content('tacos-fg-ag-mg-tf')),
      link('Qué talla de botas elegir', content('talla-de-botas-de-futbol')),
      // 15-seo M4: la guía de cuidado (prioridad 2, ya publicada) entra en el grupo Guías.
      link('Cómo cuidar las botas', content('cuidar-botas-de-futbol')),
    ],
  },
];

const menu: NavMenuItem[] = [
  {
    label: 'Regalos',
    href: content('regalos-de-futbol'),
    panel: {
      title: 'Regalos de fútbol',
      all: link('Todos los regalos de fútbol', content('regalos-de-futbol')),
      photo: 'unsplash-120',
      photoDescription: 'niñas y niños jugando un partido',
      groups: [
        {
          label: 'Por edad',
          links: [
            link('Niños de 5, 6 y 7 años', content('regalos-de-futbol-ninos-5-a-7-anos')),
            link('Niños de 8, 9 y 10 años', content('regalos-de-futbol-ninos-8-a-10-anos')),
            link('Niños de 11 y 12 años', content('regalos-de-futbol-ninos-11-y-12-anos')),
            link('Adolescentes futboleros', content('regalos-para-adolescentes-futboleros')),
          ],
        },
        {
          label: 'Para quién',
          links: [
            link('Niñas futboleras', content('regalos-para-ninas-futboleras')),
            link('Entrenadores de fútbol', content('regalos-para-entrenadores-de-futbol')),
            link('Árbitros de fútbol', content('regalos-para-arbitros-de-futbol')),
          ],
        },
        {
          label: 'Por precio',
          links: [link('Regalos de fútbol baratos', content('regalos-de-futbol-baratos'))],
        },
        {
          label: 'De temporada',
          links: [
            link('Calendarios de adviento de fútbol', content('calendarios-de-adviento-de-futbol')),
          ],
        },
      ],
    },
  },
  {
    label: 'Botas',
    href: catalog('botas-de-futbol'),
    panel: {
      title: 'Botas de fútbol',
      all: link('Todas las botas de fútbol', catalog('botas-de-futbol')),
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
      all: link('Todas las zapatillas de fútbol sala', catalog('zapatillas-futbol-sala')),
      photo: null,
      photoDescription: 'partido de fútbol sala en un pabellón',
      groups: [
        {
          label: 'Para quién',
          links: [
            link('Zapatillas para niños y niñas', catalog('zapatillas-futbol-sala', 'ninos')),
            link('Zapatillas de mujer', catalog('zapatillas-futbol-sala', 'mujer')),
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
      all: link('Todos los balones de fútbol', catalog('balones-de-futbol')),
      photo: null,
      photoDescription: 'balón en movimiento sobre césped',
      groups: [
        {
          label: 'Por talla',
          links: [
            link('Balones talla 3', catalog('balones-de-futbol', 'talla-3')),
            link('Balones talla 4', catalog('balones-de-futbol', 'talla-4')),
            link('Balones talla 5', catalog('balones-de-futbol', 'talla-5')),
          ],
        },
        {
          label: 'Por uso',
          links: [link('Balones de fútbol sala', catalog('balones-de-futbol', 'futbol-sala'))],
        },
        {
          label: 'Balones oficiales',
          links: [
            link('Balón del Mundial 2026', content('balon-del-mundial')),
            link('Balón de la Champions', content('balon-de-la-champions')),
            link('Balón de la Liga', content('balon-de-la-liga')),
          ],
        },
        {
          label: 'Guías',
          links: [link('Qué talla de balón usar', content('tallas-de-balon-de-futbol'))],
        },
      ],
    },
  },
  {
    label: 'Guantes de portero',
    href: catalog('guantes-de-portero'),
    panel: {
      title: 'Guantes de portero',
      all: link('Todos los guantes de portero', catalog('guantes-de-portero')),
      photo: null,
      photoDescription: 'portera atrapando el balón',
      groups: [
        {
          label: 'Para quién',
          links: [link('Guantes para niños', catalog('guantes-de-portero', 'ninos'))],
        },
        // 15-seo M4: la guía de talla entra en el menú de su categoría.
        {
          label: 'Guías',
          links: [link('Talla de guantes de portero', content('talla-de-guantes-de-portero'))],
        },
      ],
    },
  },
  {
    label: 'Espinilleras',
    href: catalog('espinilleras'),
    panel: {
      title: 'Espinilleras',
      all: link('Todas las espinilleras', catalog('espinilleras')),
      photo: null,
      photoDescription: 'espinilleras y medias en plena jugada, plano bajo',
      groups: [
        {
          label: 'Por tipo',
          links: [
            link('Espinilleras pequeñas', catalog('espinilleras', 'pequenas')),
            link('Espinilleras personalizadas', catalog('espinilleras', 'personalizadas')),
          ],
        },
        {
          label: 'Para quién',
          links: [link('Espinilleras para niños', catalog('espinilleras', 'ninos'))],
        },
        {
          label: 'Guías',
          links: [link('Talla de espinilleras', content('talla-de-espinilleras'))],
        },
      ],
    },
  },
  {
    label: 'Camisetas',
    href: catalog('camisetas-de-futbol'),
    panel: {
      title: 'Camisetas de fútbol',
      all: link('Todas las camisetas de fútbol', catalog('camisetas-de-futbol')),
      photo: null,
      photoDescription: 'jugadoras con la camiseta de su equipo en un partido',
      groups: [
        {
          label: 'Para quién',
          links: [link('Camisetas de mujer', catalog('camisetas-de-futbol', 'mujer'))],
        },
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
        {
          label: 'Árbitro',
          links: [link('Silbatos y material de árbitro', catalog('material-de-arbitro'))],
        },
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
    // Etiqueta larga también en la fila del móvil (15-seo §6, usuario 13-12-2026, A).
    shortLabel: 'Todas las botas de fútbol',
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
      // 03 §3.10: la guía es /guias/tallas-de-balon-de-futbol/ (el pie apuntaba a un slug que no existe).
      { label: 'Talla de balón', href: content('tallas-de-balon-de-futbol') },
      { label: 'Tacos FG, AG, MG y TF', href: content('tacos-fg-ag-mg-tf') },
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
  // 15-seo M4 (C3): quien juega en pista necesita zapatillas de sala; el enlace con su principal.
  col(
    'Zapatillas de fútbol sala',
    '¿Juegas en pista? Las botas de fútbol sala son zapatillas',
    catalog('zapatillas-futbol-sala'),
    'partido de fútbol sala en un pabellón',
  ),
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
    'Regalos para 8, 9 y 10 años',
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

const bootsHubCrumb = { label: 'Botas de fútbol', href: catalog('botas-de-futbol') };
const home = { label: 'Inicio', href: { kind: 'home' } as Href };

const BOOTS: ProductNoun = { singular: 'bota', plural: 'botas', gender: 'feminine' };

/** Filtro "Precio máximo" de los tipos que no son botas (la nota dice el tipo con su artículo). */
const priceFilters = (keys: string[], noun: ProductNoun): FilterGroup[] => [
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
    note: `${noun.gender === 'masculine' ? 'Los' : 'Las'} ${noun.plural} sin precio en nuestra web (por ejemplo, ${noun.gender === 'masculine' ? 'los' : 'las'} de Amazon) no aparecen al filtrar por precio.`,
  },
];

/** Subcategorías de un hub: las mismas del megamenú (08-ui 2 A). */
function subcategoriesOf(menuLabel: string, allLabel: string, shortLabel: string): SubcategoryNav {
  const item = menu.find((m) => m.label === menuLabel);
  const panel = item?.panel;
  if (!panel) throw new Error(`Entrada del menú sin panel: ${menuLabel}`);
  return {
    title: panel.title,
    rowLabel: `Más ${panel.title.toLowerCase()}`,
    all: { ...link(allLabel, panel.all?.href ?? item.href), shortLabel },
    groups: panel.groups,
    rowGroupCount: Math.min(panel.groups.length, 3),
  };
}

type CatalogSpec = {
  path: string[];
  kind: CatalogPageData['kind'];
  title: string;
  description: string;
  h1: string;
  /** Migas sin Inicio (la última, la página). */
  crumbs: Crumb[];
  noun: ProductNoun;
  keys: string[];
  filters?: 'boots' | 'price';
  finderCta?: boolean;
  /** Borrador "Ejemplo" de Respuesta corta (CLAUDE.md: textos de marca, con aprobación humana). */
  shortAnswer: { text: string; whatToLookAt: string[] } | null;
  /** Preguntas de ejemplo; la respuesta la aprueba el equipo. */
  faq: string[];
  /** Preguntas con su respuesta de ejemplo ya escrita (botas, desde el paso 11). */
  faqItems?: FaqItem[];
  related?: CollectionLinkData[];
  subcategories?: SubcategoryNav | null;
  /** Páginas de entrada de la portada: siempre noindex, follow (03 §3.1). */
  dateModified?: string;
};

function catalogPage(spec: CatalogSpec): CatalogPageData {
  const key = spec.path.join('/');
  listingKeys[key] = spec.keys;
  return {
    pageId: `example-page-${key.replace(/\//g, '-')}`,
    kind: spec.kind,
    path: spec.path,
    // noindex mientras sean datos de ejemplo (y siempre en las páginas de entrada, 03 §3.1).
    seo: { title: spec.title, description: spec.description, noindex: true },
    h1: spec.h1,
    breadcrumbs: [home, ...spec.crumbs],
    productNoun: spec.noun,
    products: spec.keys.slice(0, LISTING_PAGE_SIZE).map(summary),
    productCount: spec.keys.length,
    filters:
      spec.filters === 'boots'
        ? bootFilters(spec.keys)
        : spec.filters === 'price'
          ? priceFilters(spec.keys, spec.noun)
          : [],
    finderCta: spec.finderCta ?? false,
    shortAnswer: spec.shortAnswer,
    shortAnswerIsExample: true,
    dateModified: spec.dateModified ?? '2026-12-12',
    related: spec.related ?? [],
    faq:
      spec.faqItems ??
      spec.faq.map((question) => ({ question, answer: 'Respuesta aprobada por el equipo.' })),
    faqIsExample: true,
    subcategories: spec.subcategories ?? null,
  };
}

const withFilter = (keys: string[], key: string, value: string) =>
  keys.filter((k) => products[k]?.filterValues?.[key]?.includes(value));

const bootCrumb = (label: string, ...path: string[]) => [
  bootsHubCrumb,
  { label, href: catalog('botas-de-futbol', ...path) },
];

const bootSpecs: CatalogSpec[] = [
  {
    path: ['botas-de-futbol'],
    kind: 'hub',
    // Plantilla de 03 §7.4 (hub). El hub usa la plantilla del listado (usuario, 07-12-2026, A).
    title: 'Botas de fútbol: cómo elegirlas y dónde comprarlas',
    description:
      'Botas de fútbol por campo, edad y presupuesto. Te explicamos qué mirar y comparamos precios en varias tiendas, con fecha.',
    h1: 'Botas de fútbol',
    crumbs: [bootsHubCrumb],
    noun: BOOTS,
    keys: allBoots,
    filters: 'boots',
    finderCta: true,
    shortAnswer: bootsShortAnswer,
    faq: [],
    faqItems: bootsFaq,
    related: bootsRelated,
    subcategories: bootSubcategories,
    dateModified: '2026-12-05',
  },
  {
    path: ['botas-de-futbol', 'ninos'],
    kind: 'subcategory',
    // 03 §3.2 / §7.4 (subcategoría).
    title: 'Botas de fútbol para niños y niñas: qué mirar',
    description:
      'Botas de fútbol para niños y niñas por tipo de campo y cierre. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    h1: 'Botas de fútbol para niños y niñas',
    crumbs: bootCrumb('Para niños y niñas', 'ninos'),
    noun: BOOTS,
    keys: kidsBoots,
    filters: 'boots',
    finderCta: true,
    shortAnswer: bootsShortAnswer,
    faq: [],
    faqItems: bootsFaq,
    related: bootsRelated,
    subcategories: bootSubcategories,
    dateModified: '2026-12-05',
  },
  {
    path: ['botas-de-futbol', 'mujer'],
    kind: 'subcategory',
    title: 'Botas de fútbol de mujer: modelos y tallas',
    description:
      'Botas de fútbol de mujer y unisex por tipo de campo y cierre. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    h1: 'Botas de fútbol de mujer',
    crumbs: bootCrumb('Mujer', 'mujer'),
    noun: BOOTS,
    // Mujer = de mujer + unisex de adulto (02-ux §3.1); las de adulto de ejemplo son unisex.
    keys: withFilter(allBoots, 'audience', 'adult'),
    filters: 'boots',
    finderCta: true,
    shortAnswer: {
      text: 'Las botas de fútbol de mujer se eligen como todas: primero por el campo y después por el ajuste. Muchas son unisex; la talla, en la ficha.',
      whatToLookAt: [
        'El campo donde juegas.',
        'Si son de mujer o unisex.',
        'La talla, en la ficha.',
      ],
    },
    faq: [
      '¿Hay botas de fútbol de mujer o son unisex?',
      '¿Qué talla de botas de fútbol de mujer elijo?',
    ],
    related: bootsRelated,
    subcategories: bootSubcategories,
  },
  {
    path: ['botas-de-futbol', 'cesped-natural'],
    kind: 'subcategory',
    title: 'Botas FG para césped natural: cuáles elegir',
    description:
      'Botas FG para césped natural (hierba de verdad), por edad y cierre. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    // 15-seo B2 (usuario, 13-12-2026, 1 A): la principal ("botas FG") en el H1.
    h1: 'Botas de fútbol FG para césped natural',
    crumbs: bootCrumb('Césped natural (FG)', 'cesped-natural'),
    noun: BOOTS,
    keys: withFilter(allBoots, 'surface', 'fg'),
    filters: 'boots',
    finderCta: true,
    shortAnswer: {
      text: 'Las botas FG son para césped natural: hierba de verdad. Si juega en césped artificial, mejor unas AG.',
      whatToLookAt: ['Que el campo sea de hierba natural.', 'El cierre.', 'La talla, en la ficha.'],
    },
    faq: ['¿Qué significa FG en las botas?', '¿Puedo usar botas FG en césped artificial?'],
    related: bootsRelated,
    subcategories: bootSubcategories,
  },
  {
    path: ['botas-de-futbol', 'cesped-artificial'],
    kind: 'subcategory',
    title: 'Botas de fútbol para césped artificial (AG)',
    description:
      'Botas de fútbol para césped artificial (AG), por edad y cierre. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    h1: 'Botas de fútbol para césped artificial',
    crumbs: bootCrumb('Césped artificial', 'cesped-artificial'),
    noun: BOOTS,
    keys: withFilter(allBoots, 'surface', 'ag'),
    filters: 'boots',
    finderCta: true,
    shortAnswer: {
      text: 'Para césped artificial, botas AG: la suela está pensada para la hierba de plástico con bolitas de goma.',
      whatToLookAt: ['Que la suela sea AG.', 'El cierre.', 'La talla, en la ficha.'],
    },
    faq: [
      '¿Qué botas de fútbol necesito para césped artificial?',
      '¿Qué diferencia hay entre botas AG y FG?',
    ],
    related: bootsRelated,
    subcategories: bootSubcategories,
  },
  {
    path: ['botas-de-futbol', 'multitacos'],
    kind: 'subcategory',
    title: 'Botas multitacos (turf): para qué campo sirven',
    description:
      'Botas multitacos (turf) para tierra, moqueta y césped duro. Te explicamos para qué campo sirven y comparamos precios en varias tiendas.',
    h1: 'Botas de fútbol multitacos',
    crumbs: bootCrumb('Multitacos', 'multitacos'),
    noun: BOOTS,
    keys: withFilter(allBoots, 'surface', 'tf'),
    filters: 'boots',
    finderCta: true,
    shortAnswer: {
      text: 'Las botas multitacos (TF) llevan muchos tacos pequeños: van bien en tierra y en campos duros.',
      whatToLookAt: ['El campo donde juega.', 'El cierre.', 'La talla, en la ficha.'],
    },
    faq: ['¿Para qué sirven las botas multitacos?', '¿Botas multitacos o de tacos?'],
    related: bootsRelated,
    subcategories: bootSubcategories,
  },
  {
    path: ['botas-de-futbol', 'sin-cordones'],
    kind: 'subcategory',
    title: 'Botas de fútbol sin cordones para niños y adultos',
    description:
      'Botas de fútbol sin cordones para niños y adultos, por tipo de campo. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    h1: 'Botas de fútbol sin cordones',
    crumbs: bootCrumb('Sin cordones', 'sin-cordones'),
    noun: BOOTS,
    keys: withFilter(allBoots, 'closure', 'laceless'),
    filters: 'boots',
    finderCta: true,
    shortAnswer: {
      text: 'Las botas de fútbol sin cordones se ponen solas: van bien a quien aún no se ata los cordones.',
      whatToLookAt: [
        'El campo donde juega.',
        'Que se las pueda poner solo.',
        'La talla, en la ficha.',
      ],
    },
    faq: ['¿Las botas de fútbol sin cordones sujetan bien?', '¿Botas sin cordones o con velcro?'],
    related: bootsRelated,
    subcategories: bootSubcategories,
  },
];

const FUTSAL: ProductNoun = { singular: 'zapatilla', plural: 'zapatillas', gender: 'feminine' };
const BALLS: ProductNoun = { singular: 'balón', plural: 'balones', gender: 'masculine' };
const GLOVES: ProductNoun = { singular: 'par de guantes', plural: 'guantes', gender: 'masculine' };
const SHIN: ProductNoun = { singular: 'espinillera', plural: 'espinilleras', gender: 'feminine' };
const SHIRTS: ProductNoun = { singular: 'camiseta', plural: 'camisetas', gender: 'feminine' };
const ITEMS: ProductNoun = { singular: 'producto', plural: 'productos', gender: 'masculine' };
const IDEAS: ProductNoun = { singular: 'idea', plural: 'ideas', gender: 'feminine' };

const crumb = (label: string, ...path: string[]): Crumb => ({ label, href: catalog(...path) });
const guideLink = (title: string, slug: string, description = 'Guía') =>
  col(title, description, content(slug), null);

const futsalSub = subcategoriesOf(
  'Fútbol sala',
  'Todas las zapatillas de fútbol sala',
  'Todas las zapatillas de fútbol sala',
);
const ballSub = subcategoriesOf(
  'Balones',
  'Todos los balones de fútbol',
  'Todos los balones de fútbol',
);
const gloveSub = subcategoriesOf(
  'Guantes de portero',
  'Todos los guantes de portero',
  'Todos los guantes de portero',
);
const shinSub = subcategoriesOf('Espinilleras', 'Todas las espinilleras', 'Todas las espinilleras');
const shirtSub = subcategoriesOf(
  'Camisetas',
  'Todas las camisetas de fútbol',
  'Todas las camisetas de fútbol',
);
// "Entrenador y árbitro" no tiene una sola página (menú sin "Ver todo"): la columna empieza en
// material de entrenamiento.
const coachSub: SubcategoryNav = {
  ...subcategoriesOf(
    'Entrenador y árbitro',
    'Material de entrenamiento',
    'Material de entrenamiento',
  ),
  title: 'Entrenador y árbitro',
  rowLabel: 'Más material de entrenador y árbitro',
};

const futsalKeys = ['z1', 'z2', 'vc'];
const ballKeys = ['g3', 'g4', 'g5', 'gs', 'bal', 'r6', 'r3'];
const otherSpecs: CatalogSpec[] = [
  {
    path: ['zapatillas-futbol-sala'],
    kind: 'hub',
    title: 'Zapatillas de fútbol sala: cuáles elegir y precios',
    description:
      'Zapatillas de fútbol sala para pista y pabellón, de niño y de adulto. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    h1: 'Zapatillas de fútbol sala',
    crumbs: [crumb('Zapatillas de fútbol sala', 'zapatillas-futbol-sala')],
    noun: FUTSAL,
    keys: futsalKeys,
    filters: 'boots',
    shortAnswer: {
      text: 'Para pista o pabellón se usan zapatillas de fútbol sala, no botas de tacos: suela lisa que agarra y no marca.',
      whatToLookAt: ['Suela lisa para pista.', 'El cierre.', 'La talla, en la ficha.'],
    },
    faq: [
      '¿Qué zapatillas de fútbol sala necesito para jugar en pabellón?',
      '¿Se puede jugar a fútbol sala con botas de tacos?',
    ],
    related: [guideLink('Tacos FG, AG, MG y TF', 'tacos-fg-ag-mg-tf')],
    subcategories: futsalSub,
  },
  {
    path: ['zapatillas-futbol-sala', 'ninos'],
    kind: 'subcategory',
    title: 'Zapatillas de fútbol sala para niños y niñas',
    description:
      'Zapatillas de fútbol sala para niños y niñas, con velcro o cordones. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    h1: 'Zapatillas de fútbol sala para niños y niñas',
    crumbs: [
      crumb('Zapatillas de fútbol sala', 'zapatillas-futbol-sala'),
      crumb('Para niños y niñas', 'zapatillas-futbol-sala', 'ninos'),
    ],
    noun: FUTSAL,
    keys: withFilter(futsalKeys, 'audience', 'boy'),
    filters: 'boots',
    shortAnswer: {
      text: 'Para niños y niñas que juegan en pista, zapatillas de fútbol sala con velcro si aún no se atan los cordones.',
      whatToLookAt: [
        'Suela lisa para pista.',
        'Si se ata los cordones solo.',
        'La talla, en la ficha.',
      ],
    },
    faq: [
      '¿Qué zapatillas de fútbol sala compro para un niño?',
      '¿Zapatillas de fútbol sala con velcro o con cordones?',
    ],
    subcategories: futsalSub,
  },
  {
    path: ['zapatillas-futbol-sala', 'mujer'],
    kind: 'subcategory',
    title: 'Zapatillas de fútbol sala de mujer',
    description:
      'Zapatillas de fútbol sala de mujer y unisex para pista y pabellón. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    h1: 'Zapatillas de fútbol sala de mujer',
    crumbs: [
      crumb('Zapatillas de fútbol sala', 'zapatillas-futbol-sala'),
      crumb('Mujer', 'zapatillas-futbol-sala', 'mujer'),
    ],
    noun: FUTSAL,
    keys: withFilter(futsalKeys, 'audience', 'adult'),
    filters: 'boots',
    shortAnswer: {
      text: 'Las zapatillas de fútbol sala de mujer se eligen por la suela y el ajuste. Muchas son unisex; la talla, en la ficha.',
      whatToLookAt: [
        'Suela lisa para pista.',
        'Si son de mujer o unisex.',
        'La talla, en la ficha.',
      ],
    },
    faq: ['¿Hay zapatillas de fútbol sala de mujer o son unisex?'],
    subcategories: futsalSub,
  },
  {
    path: ['balones-de-futbol'],
    kind: 'hub',
    title: 'Balones de fútbol: qué pelota elegir por talla y uso',
    description:
      'Balones de fútbol por talla y uso: entrenamiento, partido y fútbol sala. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    h1: 'Balones de fútbol',
    crumbs: [crumb('Balones de fútbol', 'balones-de-futbol')],
    noun: BALLS,
    keys: ballKeys,
    filters: 'price',
    shortAnswer: {
      text: 'Elige el balón de fútbol por la talla de su categoría y por dónde se va a usar. Si juega en un club, pregunta qué talla usa su equipo.',
      whatToLookAt: ['La talla de su categoría.', 'Dónde se va a usar.'],
    },
    faq: ['¿Qué talla de balón de fútbol necesito?', '¿Qué pelota de fútbol compro para entrenar?'],
    related: [guideLink('Talla de balón', 'tallas-de-balon-de-futbol')],
    subcategories: ballSub,
  },
  ...(
    [
      [
        'talla-3',
        'Balón de fútbol talla 3 para los más pequeños',
        'Balones de fútbol talla 3',
        'Talla 3',
        ['g3'],
      ],
      [
        'talla-4',
        'Balón de fútbol talla 4 (fútbol 7): cuál elegir',
        'Balones de fútbol talla 4',
        'Talla 4',
        ['g4'],
      ],
      [
        'talla-5',
        'Balón de fútbol talla 5: para quién es y cuál elegir',
        'Balones de fútbol talla 5',
        'Talla 5',
        ['g5'],
      ],
    ] as const
  ).map(([slug, title, h1, label, keys]): CatalogSpec => ({
    path: ['balones-de-futbol', slug],
    kind: 'subcategory',
    title,
    description: `${h1} para entrenar y jugar. Te explicamos para quién es cada talla y comparamos precios en varias tiendas.`,
    h1,
    crumbs: [
      crumb('Balones de fútbol', 'balones-de-futbol'),
      crumb(label, 'balones-de-futbol', slug),
    ],
    noun: BALLS,
    keys: [...keys],
    filters: 'price',
    shortAnswer: {
      text: `Antes de comprar un balón de fútbol ${label.toLowerCase()}, confirma con su entrenador qué talla usa su categoría.`,
      whatToLookAt: ['La talla de su categoría.', 'Dónde se va a usar.'],
    },
    faq: [`¿Para quién es el balón de fútbol ${label.toLowerCase()}?`],
    related: [guideLink('Talla de balón', 'tallas-de-balon-de-futbol')],
    subcategories: ballSub,
  })),
  {
    path: ['balones-de-futbol', 'futbol-sala'],
    kind: 'subcategory',
    title: 'Balones de fútbol sala: talla y modelos',
    description:
      'Balones de fútbol sala para pista y pabellón. Te explicamos qué talla usar y comparamos precios en varias tiendas, con fecha.',
    h1: 'Balones de fútbol sala',
    crumbs: [
      crumb('Balones de fútbol', 'balones-de-futbol'),
      crumb('Fútbol sala', 'balones-de-futbol', 'futbol-sala'),
    ],
    noun: BALLS,
    keys: ['gs'],
    filters: 'price',
    shortAnswer: {
      text: 'El balón de fútbol sala bota menos que el de fútbol: está pensado para pista. La talla depende de la categoría.',
      whatToLookAt: ['Que sea de fútbol sala.', 'La talla de su categoría.'],
    },
    faq: ['¿Qué diferencia hay entre un balón de fútbol sala y uno de fútbol?'],
    related: [guideLink('Talla de balón', 'tallas-de-balon-de-futbol')],
    subcategories: ballSub,
  },
  {
    path: ['guantes-de-portero'],
    kind: 'hub',
    title: 'Guantes de portero: cómo elegirlos y precios',
    description:
      'Guantes de portero de niño y de adulto, para entrenar y para partido. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    h1: 'Guantes de portero',
    crumbs: [crumb('Guantes de portero', 'guantes-de-portero')],
    noun: GLOVES,
    keys: ['gu', 'gv'],
    filters: 'price',
    shortAnswer: {
      text: 'Los guantes de portero se eligen por la talla de la mano y por el uso: entrenar o jugar partidos.',
      whatToLookAt: ['La talla de su mano.', 'Si son para entrenar o para partido.'],
    },
    faq: ['¿Cómo elijo la talla de los guantes de portero?', '¿Qué guantes de portero duran más?'],
    related: [guideLink('Talla de guantes de portero', 'talla-de-guantes-de-portero')],
    subcategories: gloveSub,
  },
  {
    path: ['guantes-de-portero', 'ninos'],
    kind: 'subcategory',
    title: 'Guantes de portero para niños: talla y modelos',
    description:
      'Guantes de portero para niños y niñas, por talla de mano. Te explicamos qué mirar y comparamos precios en varias tiendas, con fecha.',
    h1: 'Guantes de portero para niños',
    crumbs: [
      crumb('Guantes de portero', 'guantes-de-portero'),
      crumb('Para niños y niñas', 'guantes-de-portero', 'ninos'),
    ],
    noun: GLOVES,
    keys: ['gu'],
    filters: 'price',
    shortAnswer: {
      text: 'Los guantes de portero para niños van por talla de mano, no por edad: mídela antes de comprar.',
      whatToLookAt: ['La talla de su mano.', 'Que se los pueda poner solo.'],
    },
    faq: ['¿Qué talla de guantes de portero necesita un niño?'],
    related: [guideLink('Talla de guantes de portero', 'talla-de-guantes-de-portero')],
    subcategories: gloveSub,
  },
  {
    path: ['espinilleras'],
    kind: 'hub',
    title: 'Espinilleras de fútbol: tipos, tallas y precios',
    description:
      'Espinilleras de fútbol pequeñas, con tobillera y personalizadas. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    h1: 'Espinilleras de fútbol',
    crumbs: [crumb('Espinilleras', 'espinilleras')],
    noun: SHIN,
    keys: ['esp', 'ew', 'r7'],
    filters: 'price',
    shortAnswer: {
      text: 'Las espinilleras de fútbol se eligen por la talla y por cómo se sujetan: con tobillera, con cinta o bajo la media.',
      whatToLookAt: ['La talla.', 'Cómo se sujetan.'],
    },
    faq: [
      '¿Qué espinilleras de fútbol son obligatorias?',
      '¿Espinilleras con tobillera o sin ella?',
    ],
    related: [guideLink('Talla de espinilleras', 'talla-de-espinilleras')],
    subcategories: shinSub,
  },
  {
    path: ['espinilleras', 'pequenas'],
    kind: 'subcategory',
    title: 'Espinilleras pequeñas y mini espinilleras de fútbol',
    description:
      'Espinilleras pequeñas y mini espinilleras de fútbol que caben bajo la media. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    h1: 'Espinilleras pequeñas y mini',
    crumbs: [crumb('Espinilleras', 'espinilleras'), crumb('Pequeñas', 'espinilleras', 'pequenas')],
    noun: SHIN,
    keys: ['esp'],
    filters: 'price',
    shortAnswer: {
      text: 'Las espinilleras pequeñas protegen menos superficie: confirma antes que su liga las permite.',
      whatToLookAt: ['Que su liga las permita.', 'La talla.'],
    },
    faq: ['¿Se pueden usar espinilleras pequeñas en partido?'],
    subcategories: shinSub,
  },
  {
    path: ['espinilleras', 'personalizadas'],
    kind: 'subcategory',
    title: 'Espinilleras personalizadas con foto y nombre',
    description:
      'Espinilleras personalizadas con nombre, número o foto. Te explicamos qué mirar y comparamos precios en varias tiendas, con fecha.',
    h1: 'Espinilleras personalizadas',
    crumbs: [
      crumb('Espinilleras', 'espinilleras'),
      crumb('Personalizadas', 'espinilleras', 'personalizadas'),
    ],
    noun: SHIN,
    keys: ['r7'],
    filters: 'price',
    shortAnswer: {
      text: 'Las espinilleras personalizadas tardan más en llegar: mira el plazo en la tienda antes de pedirlas.',
      whatToLookAt: ['El plazo de entrega.', 'La talla.'],
    },
    faq: ['¿Cuánto tardan las espinilleras personalizadas?'],
    subcategories: shinSub,
  },
  {
    path: ['espinilleras', 'ninos'],
    kind: 'subcategory',
    title: 'Espinilleras de fútbol para niños: cuáles elegir',
    description:
      'Espinilleras de fútbol para niños y niñas, con tobillera o sin ella. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    h1: 'Espinilleras de fútbol para niños',
    crumbs: [
      crumb('Espinilleras', 'espinilleras'),
      crumb('Para niños y niñas', 'espinilleras', 'ninos'),
    ],
    noun: SHIN,
    keys: ['ew'],
    filters: 'price',
    shortAnswer: {
      text: 'Para niños, espinilleras de fútbol con tobillera: se ponen fácil y no se mueven.',
      whatToLookAt: ['La talla.', 'Que se las pueda poner solo.'],
    },
    faq: ['¿Qué talla de espinilleras necesita un niño?'],
    related: [guideLink('Talla de espinilleras', 'talla-de-espinilleras')],
    subcategories: shinSub,
  },
  {
    path: ['camisetas-de-futbol'],
    kind: 'hub',
    title: 'Camisetas de fútbol: versiones, tallas y precios',
    description:
      'Camisetas de fútbol de clubes y selecciones, de mujer y de niño. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    h1: 'Camisetas de fútbol',
    crumbs: [crumb('Camisetas de fútbol', 'camisetas-de-futbol')],
    noun: SHIRTS,
    keys: ['r5', 'cx', 'cy'],
    filters: 'price',
    shortAnswer: {
      text: 'Las camisetas de fútbol se eligen por la versión (de aficionado o de jugador) y por la talla de la marca.',
      whatToLookAt: ['La versión.', 'La talla de la marca.'],
    },
    faq: [
      '¿Qué diferencia hay entre la camiseta de fútbol de aficionado y la de jugador?',
      '¿Cómo sé si una camiseta de fútbol es original?',
    ],
    subcategories: shirtSub,
  },
  {
    path: ['camisetas-de-futbol', 'mujer'],
    kind: 'subcategory',
    title: 'Camisetas de fútbol de mujer: clubes y selección',
    description:
      'Camisetas de fútbol de mujer de clubes y selecciones, con su corte. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    h1: 'Camisetas de fútbol de mujer',
    crumbs: [
      crumb('Camisetas de fútbol', 'camisetas-de-futbol'),
      crumb('Mujer', 'camisetas-de-futbol', 'mujer'),
    ],
    noun: SHIRTS,
    keys: ['cx'],
    filters: 'price',
    shortAnswer: {
      text: 'Las camisetas de fútbol de mujer tienen otro corte: mira la tabla de tallas de la marca.',
      whatToLookAt: ['El corte.', 'La talla de la marca.'],
    },
    faq: ['¿Las camisetas de fútbol de mujer tallan distinto?'],
    subcategories: shirtSub,
  },
  {
    path: ['camisetas-de-futbol', 'seleccion-espanola'],
    kind: 'subcategory',
    title: 'Camiseta de la selección española: versiones y precios',
    description:
      'Camiseta de la selección española en sus versiones de niño, mujer y hombre. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    h1: 'Camiseta de la selección española',
    crumbs: [
      crumb('Camisetas de fútbol', 'camisetas-de-futbol'),
      crumb('Selección española', 'camisetas-de-futbol', 'seleccion-espanola'),
    ],
    noun: SHIRTS,
    keys: ['cy'],
    filters: 'price',
    shortAnswer: {
      text: 'La camiseta de la selección española tiene varias versiones: elige la tuya y mira la talla de la marca.',
      whatToLookAt: ['La versión.', 'La talla de la marca.'],
    },
    faq: ['¿Qué versión de la camiseta de la selección española compro?'],
    subcategories: shirtSub,
  },
  {
    path: ['material-de-entrenamiento'],
    kind: 'hub',
    title: 'Material de entrenamiento de fútbol para entrenadores',
    description:
      'Material de entrenamiento de fútbol: conos, escaleras, pizarras y más. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    h1: 'Material de entrenamiento de fútbol',
    crumbs: [crumb('Material de entrenamiento', 'material-de-entrenamiento')],
    noun: ITEMS,
    keys: ['cono', 'r8', 'pz'],
    filters: 'price',
    shortAnswer: {
      text: 'Para empezar, el material de entrenamiento de fútbol básico: conos, una escalera de agilidad y una pizarra.',
      whatToLookAt: ['Para cuántos jugadores es.', 'Si se guarda y transporta fácil.'],
    },
    faq: ['¿Qué material de entrenamiento de fútbol necesita un entrenador?'],
    subcategories: coachSub,
  },
  {
    path: ['material-de-entrenamiento', 'pizarras-tacticas'],
    kind: 'subcategory',
    title: 'Pizarras tácticas de fútbol para entrenadores',
    description:
      'Pizarras tácticas de fútbol magnéticas y carpetas de entrenador. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    h1: 'Pizarras tácticas de fútbol',
    crumbs: [
      crumb('Material de entrenamiento', 'material-de-entrenamiento'),
      crumb('Pizarras tácticas', 'material-de-entrenamiento', 'pizarras-tacticas'),
    ],
    noun: { singular: 'pizarra', plural: 'pizarras', gender: 'feminine' },
    keys: ['pz'],
    filters: 'price',
    shortAnswer: {
      text: 'Una pizarra de fútbol magnética sirve para explicar jugadas en el banquillo; elige el campo que entrenas (11, 7 o sala).',
      whatToLookAt: ['El tipo de campo.', 'El tamaño.'],
    },
    faq: ['¿Pizarra táctica magnética o de rotulador?'],
    subcategories: coachSub,
  },
  {
    path: ['porterias-de-futbol'],
    kind: 'hub',
    title: 'Mini porterías de fútbol y porterías plegables',
    description:
      'Mini porterías de fútbol y porterías plegables para casa y para entrenar. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    h1: 'Mini porterías de fútbol para casa y entrenar',
    crumbs: [crumb('Porterías de fútbol', 'porterias-de-futbol')],
    noun: { singular: 'portería', plural: 'porterías', gender: 'feminine' },
    keys: ['r1', 'r2'],
    filters: 'price',
    shortAnswer: {
      text: 'Para casa, una mini portería de fútbol plegable: se monta y se guarda en un momento.',
      whatToLookAt: ['El espacio que tienes.', 'Si se pliega.'],
    },
    faq: ['¿Qué tamaño de mini portería de fútbol compro para casa?'],
    subcategories: coachSub,
  },
  {
    path: ['material-de-arbitro'],
    kind: 'hub',
    title: 'Silbato de árbitro, tarjetas y material para arbitrar',
    description:
      'Silbato de árbitro, tarjetas y material para arbitrar partidos de fútbol. Te explicamos qué mirar y comparamos precios en varias tiendas.',
    h1: 'Silbato de árbitro y material para arbitrar',
    crumbs: [crumb('Material de árbitro', 'material-de-arbitro')],
    noun: ITEMS,
    keys: ['r9'],
    filters: 'price',
    shortAnswer: {
      text: 'Lo básico para arbitrar: un silbato de árbitro que se oiga bien y las tarjetas.',
      whatToLookAt: ['Que el silbato se oiga bien.', 'Si lleva tarjetas.'],
    },
    faq: ['¿Qué silbato de árbitro compro?'],
    subcategories: coachSub,
  },
];

// Páginas de entrada de la portada (02-ux §3.3, 03 §3.1): navegación, noindex, follow. Sin pantalla
// propia en el boceto: plantilla del listado con accesos por producto ya filtrados en la columna.
const kidsGroups: NavGroup[] = [
  {
    label: 'Por tipo de producto',
    links: [
      link('Botas de fútbol', catalog('botas-de-futbol', 'ninos')),
      link('Zapatillas de fútbol sala', catalog('zapatillas-futbol-sala', 'ninos')),
      link('Guantes de portero', catalog('guantes-de-portero', 'ninos')),
      link('Espinilleras', catalog('espinilleras', 'ninos')),
    ],
  },
  {
    label: 'Guías',
    links: [
      link('Primeras botas', content('primeras-botas-de-futbol')),
      link('Talla de botas', content('talla-de-botas-de-futbol')),
      link('Talla de balón', content('tallas-de-balon-de-futbol')),
    ],
  },
];
const adultGroups: NavGroup[] = [
  {
    label: 'Por tipo de producto',
    links: [
      link('Botas de mujer', catalog('botas-de-futbol', 'mujer')),
      link('Botas de fútbol', catalog('botas-de-futbol')),
      link('Fútbol sala de mujer', catalog('zapatillas-futbol-sala', 'mujer')),
      link('Fútbol sala', catalog('zapatillas-futbol-sala')),
      link('Guantes de portero', catalog('guantes-de-portero')),
      link('Camisetas', catalog('camisetas-de-futbol')),
    ],
  },
  {
    label: 'Por precio',
    links: [
      link('Botas baratas', content('botas-de-futbol-baratas')),
      link('Botas por menos de 50 €', content('botas-de-futbol-por-menos-de-50-euros')),
    ],
  },
];
const giftGroups: NavGroup[] = menu.find((m) => m.label === 'Regalos')!.panel!.groups;
const entry = (
  slug: string,
  h1: string,
  title: string,
  description: string,
  groups: NavGroup[],
  allLabel: string,
  keys: string[],
  noun: ProductNoun,
): CatalogSpec => ({
  path: [slug],
  kind: 'entry',
  title,
  description,
  h1,
  crumbs: [crumb(h1, slug)],
  noun,
  keys,
  filters: 'price',
  shortAnswer: null,
  faq: [],
  subcategories: {
    title: h1,
    rowLabel: `Más: ${h1.toLowerCase()}`,
    all: { ...link(allLabel, catalog(slug)), shortLabel: 'Todo' },
    groups,
    rowGroupCount: 1,
  },
});
const entrySpecs: CatalogSpec[] = [
  entry(
    'para-ninos-y-ninas',
    'Para mi hijo o hija',
    'Fútbol para niños y niñas: qué necesitan',
    'Botas, zapatillas de fútbol sala, guantes y espinilleras para niños y niñas, con consejo breve y el precio en varias tiendas.',
    kidsGroups,
    'Todo para niños y niñas',
    ['a', 'b', 'c', 'd', 'e', 'z2', 'gu', 'ew', 'g3', 'g4'],
    ITEMS,
  ),
  entry(
    'para-regalar',
    'Para regalar',
    // 15-seo M7: sin palabras de otras páginas en el title de las entradas (noindex).
    'Para regalar: ideas por edad y por persona',
    'Ideas de regalo de fútbol por edad, por persona y por presupuesto, con aviso de talla. Sin saber de fútbol, aciertas.',
    giftGroups,
    'Todas las ideas',
    ['r1', 'r2', 'r3', 'r4', 'r6', 'r8', 'r9', 'r10', 'r5', 'r7'],
    IDEAS,
  ),
  entry(
    'para-mi',
    'Para mí',
    'Para mí: botas, sala, guantes y camisetas de adulto',
    'Botas, zapatillas de fútbol sala, guantes y camisetas para jugadores y jugadoras adultos, con el precio en varias tiendas.',
    adultGroups,
    'Todo para ti',
    ['va', 'vb', 'z1', 'vc', 'gv', 'cx', 'g5'],
    ITEMS,
  ),
];

const catalogPages: Record<string, CatalogPageData> = Object.fromEntries(
  [...bootSpecs, ...otherSpecs, ...entrySpecs].map((spec) => [
    spec.path.join('/'),
    catalogPage(spec),
  ]),
);

// --- Fichas --------------------------------------------------------------------------------

const bySize = (a: string, b: string) => Number(a) - Number(b) || a.localeCompare(b);

/**
 * Ofertas de ejemplo del boceto. Tallas de ejemplo: la tienda A tiene todas las del producto, la B
 * una de cada dos, la C las dos primeras, Amazon no lo dice y la D (agotada) las agotadas.
 */
function exampleOffers(p: ExampleProduct): OfferView[] {
  const base = { priceCents: 0, isAmazon: false, isExample: true } as const;
  const sizes = p.sizes ?? null;
  const offers: OfferView[] = [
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
  // Sin precios (EXAMPLE_DATA_PRICES=none): solo la fila de Amazon, sin cifra.
  return EXAMPLE_NO_PRICES ? offers.filter((o) => o.isAmazon) : offers;
}

/** Migas de la categoría principal: la primera subcategoría (o hub) que lista el producto. */
function primaryCrumbs(key: string): Crumb[] {
  const pages = Object.values(catalogPages).filter(
    (page) => page.kind !== 'entry' && listingKeys[page.path.join('/')]?.includes(key),
  );
  const best = pages.find((page) => page.kind === 'subcategory') ?? pages[0];
  return best ? best.breadcrumbs : [home];
}

function productPage(key: string): ProductPageData | null {
  const p = products[key];
  if (!p) return null;
  const isBoot = p.typeLabel === 'Botas';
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
      title: productTitle(p.name),
      description: `${p.reason} Compara el precio en varias tiendas, con fecha y hora de comprobación.`,
      noindex: true,
    },
    // Miga de la categoría principal (02-ux §3.4): la primera subcategoría que lo lista (o su hub).
    breadcrumbs: primaryCrumbs(key),
    images: [],
    // Los textos de abajo son los del boceto (una bota de niño); en el resto de tipos, vacíos.
    shortAnswer: isBoot
      ? 'Buena bota de entrada para césped artificial, sin cordones para que se la ponga solo.'
      : null,
    fromCents: counted.length > 0 ? 0 : null,
    countedStores: counted.length,
    offers,
    sizes: [...(p.sizes ?? []), ...(p.soldOutSizes ?? [])]
      .sort(bySize)
      .map((label) => ({ label, available: available.has(label) })),
    sizeGuide: !isBoot
      ? null
      : {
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
    forWhom: !isBoot
      ? null
      : {
          yes: ['Juega en césped artificial casi siempre.', 'Todavía no se ata los cordones.'],
          no: ['Juega en hierba natural: mira la versión FG.'],
        },
    facts: !isBoot
      ? []
      : [
          { label: 'Tipo de campo', value: 'Césped artificial (AG)', sourceUrl: null },
          { label: 'Cierre', value: 'Sin cordones', sourceUrl: null },
          { label: 'Para quién', value: 'Niño o niña', sourceUrl: null },
        ],
    versions: isBoot ? ['va', 'vb', 'vc'].map(summary) : [],
    alternatives: isBoot ? ['b', 'c', 'd', 'e'].map(summary) : [],
    alsoIn: !isBoot
      ? []
      : [
          {
            label: 'Botas de fútbol para niños y niñas',
            href: catalog('botas-de-futbol', 'ninos'),
          },
          {
            label: 'Botas de fútbol sin cordones',
            href: catalog('botas-de-futbol', 'sin-cordones'),
          },
          {
            label: 'Regalos de fútbol para niños de 8, 9 y 10 años',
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

// --- Contenido: regalos, guías y listas (`/guias/`), "Cómo elegimos", asistente y sitemap --------
// Ronda 6 (12-12-2026). URL, title y H1 de 03 §3.2-3.10; el resto de textos de marca son borradores
// marcados "Ejemplo" (CLAUDE.md: nunca sin aprobación humana) o los textos del boceto, que también
// lo son. Nada de datos técnicos sin fuente: donde haría falta uno, el texto lo dice.

const GIFT_PHOTO = 'niñas y niños jugando un partido';
const giftsCrumb: Crumb = { label: 'Regalos de fútbol', href: content('regalos-de-futbol') };
const TODAY = '2026-12-12';
const PENDING = 'Respuesta aprobada por el equipo.';

/** Talla primero lo que no la necesita (02-ux F2): sin talla, por edad, hay que saberla. */
const sizeOrder: Record<SizeKind, number> = { not_needed: 0, by_age: 1, must_know: 2 };
const bySizeKind = (keys: string[]) =>
  [...keys].sort((a, b) => sizeOrder[products[a]!.sizeKind] - sizeOrder[products[b]!.sizeKind]);

const giftOthersAll: [string, string, string][] = [
  ['regalos-de-futbol-ninos-5-a-7-anos', 'Para 5 a 7 años', 'Otra edad'],
  ['regalos-de-futbol-ninos-8-a-10-anos', 'Para 8 a 10 años', 'Otra edad'],
  ['regalos-de-futbol-ninos-11-y-12-anos', 'Para 11 y 12 años', 'Otra edad'],
  ['regalos-para-adolescentes-futboleros', 'Para adolescentes', 'Otra edad'],
  ['regalos-para-ninas-futboleras', 'Para niñas futboleras', 'Para quién'],
  ['regalos-para-entrenadores-de-futbol', 'Para su entrenador', 'Para quién'],
  ['regalos-para-arbitros-de-futbol', 'Para un árbitro', 'Para quién'],
  ['regalos-de-futbol-baratos', 'Regalos de fútbol baratos', 'Por precio'],
];

type GiftSpec = {
  slug: string;
  title: string;
  h1: string;
  /** Nombre corto en la miga. */
  crumb: string | null;
  /** "11 y 12 años": "…ha elegido para {audience}" (ruleta) y "…ideas para {audience}" (vacío). */
  audience: string;
  /** "niños de 11 y 12 años", en la description. */
  featured: string[];
  sections: [id: string, title: string, keys: string[]][];
  tiers?: string[];
  faq: string[];
};

const giftSection = (id: string, title: string, keys: string[]) => ({
  id,
  title,
  note:
    id === 'personalized'
      ? 'Los personalizados suelen tardar más: compruébalo en la tienda.'
      : null,
  products: bySizeKind(keys).map(summary),
});

function giftPage(spec: GiftSpec): GiftPageData {
  const all = [...new Set([...spec.featured, ...spec.sections.flatMap(([, , keys]) => keys)])];
  return {
    pageId: `example-page-${spec.slug}`,
    kind: 'gift',
    slug: spec.slug,
    seo: {
      title: spec.title,
      // 15-seo B3 y L5: empieza por la principal (el H1) y no pasa de 155 caracteres.
      description: `${spec.h1}: ideas por tramos de precio, con aviso de talla. Sin saber de fútbol, aciertas.`,
      noindex: true,
    },
    h1: spec.h1,
    breadcrumbs: spec.crumb
      ? [home, giftsCrumb, { label: spec.crumb, href: content(spec.slug) }]
      : [home, giftsCrumb],
    photo: 'unsplash-120',
    tiers: GIFT_TIERS.filter((tier) => !spec.tiers || spec.tiers.includes(tier.value)).map(
      ({ value, label }) => ({ value, label }),
    ),
    featured: spec.featured.map(summary),
    sections: spec.sections.map(([id, title, keys]) => giftSection(id, title, keys)),
    // En la base de datos, `gift_ideas` marcadas como seguras por el equipo para esa edad (09 §6). En
    // los datos de ejemplo, las que no piden saber la talla (como en el boceto: fuera la camiseta y
    // las espinilleras con nombre).
    rouletteIds: all
      .filter((key) => products[key]!.sizeKind !== 'must_know')
      .map((key) => `example-${key}`),
    rouletteAudience: spec.audience,
    sizeGuide: link('guía de talla de botas', content('talla-de-botas-de-futbol')),
    others: giftOthersAll
      .filter(([slug]) => slug !== spec.slug)
      .map(([slug, title, description]) => col(title, description, content(slug), GIFT_PHOTO)),
    faq: spec.faq.map((question, i) => ({
      question,
      answer: i === spec.faq.length - 1 ? `${PENDING} El plazo lo pone cada tienda.` : PENDING,
    })),
    faqIsExample: true,
    dateModified: TODAY,
  };
}

// Ideas del boceto (pantalla 4) para 11 y 12 años; el resto de edades reparte las mismas ideas de
// ejemplo (no hay ideas aprobadas todavía: PENDIENTES).
const giftSections11: GiftSpec['sections'] = [
  ['home', 'Para jugar en casa', ['r1', 'r2', 'r3']],
  ['team', 'De su equipo o jugador', ['r4', 'r3', 'r5']],
  ['personalized', 'Personalizados', ['r6', 'r7']],
  ['training', 'Para entrenar', ['r8', 'r9', 'r10', 'cono']],
];
/** Navidad dentro del hub de regalos (CLAUDE.md): título de temporada de noviembre a enero. */
const isGiftSeason = () => [10, 11, 0].includes(new Date().getMonth());
const sizeTalk = '¿Qué le regalo si no sé su talla?';
const giftSpecs = (): GiftSpec[] => [
  {
    slug: 'regalos-de-futbol',
    title: isGiftSeason()
      ? 'Regalos de fútbol para Navidad y Reyes'
      : 'Regalos de fútbol originales por edad y precio',
    h1: isGiftSeason() ? 'Regalos de fútbol para Navidad y Reyes' : 'Regalos de fútbol',
    crumb: null,
    audience: 'regalar',
    featured: ['r8'],
    sections: giftSections11,
    faq: [
      '¿Qué regalos de fútbol originales hay para quien no sabe de fútbol?',
      sizeTalk,
      '¿Llega antes de Reyes?',
    ],
  },
  {
    slug: 'regalos-de-futbol-ninos-5-a-7-anos',
    title: 'Regalos de fútbol para niños de 5, 6 y 7 años',
    h1: 'Regalos de fútbol para niños de 5, 6 y 7 años',
    crumb: 'Para niños de 5, 6 y 7 años',
    audience: '5 a 7 años',
    featured: ['r1'],
    sections: [
      ['home', 'Para jugar en casa', ['r1', 'r2']],
      ['personalized', 'Personalizados', ['r6']],
      ['training', 'Para entrenar', ['r8', 'cono']],
    ],
    faq: [
      '¿Qué regalo de fútbol hago a un niño de 5, 6 y 7 años si no sé su talla?',
      '¿Llega antes de Reyes?',
    ],
  },
  {
    slug: 'regalos-de-futbol-ninos-8-a-10-anos',
    title: 'Regalos de fútbol para niños de 8, 9 y 10 años',
    h1: 'Regalos de fútbol para niños de 8, 9 y 10 años',
    crumb: 'Para niños de 8, 9 y 10 años',
    audience: '8 a 10 años',
    featured: ['r8'],
    sections: giftSections11,
    faq: [
      '¿Qué regalo de fútbol hago a un niño de 8, 9 y 10 años si no sé su talla?',
      '¿Llega antes de Reyes?',
    ],
  },
  {
    slug: 'regalos-de-futbol-ninos-11-y-12-anos',
    title: 'Regalos de fútbol para niños de 11 y 12 años',
    h1: 'Regalos de fútbol para niños de 11 y 12 años',
    crumb: 'Para niños de 11 y 12 años',
    audience: '11 y 12 años',
    featured: ['r8'],
    sections: giftSections11,
    faq: [
      '¿Qué regalo de fútbol hago a un niño de 11 o 12 años si no sé su talla?',
      '¿Llega antes de Reyes?',
    ],
  },
  {
    slug: 'regalos-para-adolescentes-futboleros',
    title: 'Regalos para adolescentes futboleros',
    h1: 'Regalos para adolescentes futboleros',
    crumb: 'Para adolescentes',
    audience: 'adolescentes',
    featured: ['r4'],
    sections: [
      ['team', 'De su equipo o jugador', ['r4', 'r3', 'r5']],
      ['personalized', 'Personalizados', ['r6', 'r7']],
      ['training', 'Para entrenar', ['r8', 'r10']],
    ],
    faq: [
      '¿Qué regalos para adolescentes futboleros aciertan sin saber su talla?',
      '¿Llega antes de Reyes?',
    ],
  },
  {
    slug: 'regalos-para-ninas-futboleras',
    title: 'Regalos para niñas futboleras y jugadoras',
    h1: 'Regalos para niñas futboleras',
    crumb: 'Para niñas futboleras',
    audience: 'niñas futboleras',
    featured: ['r8'],
    sections: giftSections11,
    faq: ['¿Qué regalos para niñas futboleras hay sin saber su talla?', '¿Llega antes de Reyes?'],
  },
  {
    slug: 'regalos-para-entrenadores-de-futbol',
    title: 'Regalos para entrenadores de fútbol por precio',
    h1: 'Regalos para entrenadores de fútbol',
    crumb: 'Para su entrenador',
    audience: 'entrenadores',
    featured: ['pz'],
    sections: [['training', 'Para entrenar', ['pz', 'r8', 'cono', 'r10']]],
    faq: [
      '¿Qué regalo para entrenadores de fútbol hacemos entre las familias del equipo?',
      '¿Llega antes de fin de temporada?',
    ],
  },
  {
    slug: 'regalos-para-arbitros-de-futbol',
    title: 'Regalos para un árbitro de fútbol',
    h1: 'Regalos para árbitros de fútbol',
    crumb: 'Para un árbitro',
    audience: 'árbitros',
    featured: ['r9'],
    sections: [['referee', 'Para arbitrar', ['r9', 'r10']]],
    faq: ['¿Qué regalo para un árbitro de fútbol le sirve en los partidos?', '¿Llega a tiempo?'],
  },
  {
    slug: 'calendarios-de-adviento-de-futbol',
    title: 'Calendarios de adviento de fútbol',
    h1: 'Calendarios de adviento de fútbol',
    crumb: 'Calendarios de adviento',
    audience: 'contar los días hasta Navidad',
    featured: ['ca'],
    sections: [['advent', 'Calendarios de adviento', ['ca']]],
    faq: ['¿Hasta cuándo se puede comprar un calendario de adviento de fútbol?'],
  },
  {
    slug: 'regalos-de-futbol-baratos',
    title: 'Regalos de fútbol baratos: hasta 10, 20 y 40 €',
    h1: 'Regalos de fútbol baratos',
    crumb: 'Regalos baratos',
    audience: 'regalar por poco dinero',
    featured: ['r10'],
    sections: giftSections11,
    tiers: ['hasta-10', '10-20', '20-40'],
    faq: [
      '¿Qué regalos de fútbol baratos sirven para el amigo invisible?',
      '¿Llega antes de Reyes?',
    ],
  },
];

// Guías (boceto 6, 08-ui §2.6). Migas temáticas (03 §7.1.2): el padre es el hub del que tratan.
type GuideSpec = Omit<
  GuidePageData,
  | 'pageId'
  | 'kind'
  | 'href'
  | 'seo'
  | 'breadcrumbs'
  | 'datePublished'
  | 'dateModified'
  | 'shortAnswerIsExample'
  | 'faq'
  | 'faqIsExample'
> & {
  slug: string;
  title: string;
  description: string;
  parent: Crumb;
  crumb: string;
  faq: string[];
};

const placeholder = 'Texto de la guía aprobado por el equipo, con su fuente.';
const section = (
  id: string,
  title: string,
  paragraphs: string[] = [placeholder],
  sectionLink: NavLink | null = null,
): GuidePageData['sections'][number] => ({
  id,
  title,
  paragraphs,
  link: sectionLink,
  isExample: true,
});

function guidePage(spec: GuideSpec): GuidePageData {
  const { slug, title, description, parent, crumb: crumbLabel, faq, ...rest } = spec;
  return {
    ...rest,
    pageId: `example-page-${slug}`,
    kind: 'guide',
    href: content(slug),
    seo: { title, description, noindex: true },
    breadcrumbs: [home, parent, { label: crumbLabel, href: content(slug) }],
    datePublished: '2026-12-05',
    dateModified: '2026-12-05',
    shortAnswerIsExample: true,
    faq: faq.map((question) => ({ question, answer: PENDING })),
    faqIsExample: true,
  };
}

const ballsCrumb = crumb('Balones de fútbol', 'balones-de-futbol');
const glovesCrumb = crumb('Guantes de portero', 'guantes-de-portero');
const shinCrumb = crumb('Espinilleras', 'espinilleras');
const ballsBySize = {
  title: 'Balones por talla',
  items: [
    col('Balones talla 3', 'Por talla', catalog('balones-de-futbol', 'talla-3'), null),
    col('Balones talla 4', 'Por talla', catalog('balones-de-futbol', 'talla-4'), null),
    col('Balones talla 5', 'Por talla', catalog('balones-de-futbol', 'talla-5'), null),
    col('Balones de fútbol sala', 'Por uso', catalog('balones-de-futbol', 'futbol-sala'), null),
    col('Balón del Mundial 2026', 'Versiones', content('balon-del-mundial'), null),
  ],
};
const bootsByField = {
  title: 'Botas por tipo de campo',
  items: [
    col('Césped natural (FG)', 'Por campo', catalog('botas-de-futbol', 'cesped-natural'), null),
    col('Césped artificial', 'Por campo', catalog('botas-de-futbol', 'cesped-artificial'), null),
    col('Multitacos', 'Por campo', catalog('botas-de-futbol', 'multitacos'), null),
    col('Fútbol sala', 'Pista o pabellón', catalog('zapatillas-futbol-sala'), null),
  ],
};
const bootsPhoto = 'botas golpeando el balón en césped, plano bajo';
const officialBall = (slug: string, title: string, h1: string, crumbLabel: string): GuideSpec => ({
  slug,
  title,
  description: `${h1}: sus versiones, para quién es cada una y su precio en varias tiendas, con la fecha en que lo comprobamos.`,
  h1,
  parent: ballsCrumb,
  crumb: crumbLabel,
  shortAnswer: `${placeholder.replace('.', '')}: qué versión del ${h1.toLowerCase().replace('balón', 'balón')} elegir.`,
  table: null,
  sections: [section('versiones', `Versiones del ${h1.charAt(0).toLowerCase()}${h1.slice(1)}`)],
  faq: [`¿Qué versión del ${h1.charAt(0).toLowerCase()}${h1.slice(1)} compro para jugar?`],
  aside: {
    photo: null,
    photoDescription: 'balón en movimiento sobre césped',
    cta: link('Ver balones', catalog('balones-de-futbol')),
  },
  collections: ballsBySize,
  products: null,
});

const guideSpecs: GuideSpec[] = [
  {
    // Boceto 6, con sus textos. La tabla aún no tiene fuente aprobada (RFEF o federación
    // territorial): estado "Sin fuente todavía" del boceto, sin filas.
    slug: 'tallas-de-balon-de-futbol',
    title: 'Qué talla de balón de fútbol usar según edad y categoría',
    description:
      'Qué talla de balón de fútbol necesitas según la categoría en la que juega. Te explicamos cómo saberlo y dónde comparar balones.',
    h1: 'Qué talla de balón de fútbol necesitas',
    parent: ballsCrumb,
    crumb: 'Talla de balón',
    shortAnswer:
      'Depende de la categoría en la que juega. Mira la tabla y, si juega en un club, confírmalo con su entrenador.',
    table: {
      id: 'tallas',
      title: 'Tallas por categoría',
      caption: 'Talla de balón por categoría',
      columns: ['Talla', 'Categoría y edad', 'Fuente'],
      rows: [],
      note: 'Todavía no tenemos la norma oficial de cada categoría. Mientras tanto, pregunta a su entrenador qué talla usa su equipo.',
      isExample: true,
    },
    sections: [
      section('como-saber', 'Cómo saber la talla de un balón'),
      section(
        'sala',
        'Balón de fútbol sala',
        ['Texto aprobado.'],
        link('Ver balones de fútbol sala', catalog('balones-de-futbol', 'futbol-sala')),
      ),
    ],
    faq: ['¿Qué talla de balón se usa en fútbol 7?', '¿Qué balón compro para un niño de 5 años?'],
    aside: {
      photo: null,
      photoDescription: 'balones de distintas tallas en un entrenamiento, sobre césped',
      cta: link('Ver balones', catalog('balones-de-futbol')),
    },
    collections: ballsBySize,
    products: { title: 'Balones que recomendamos', items: ['g3', 'g4', 'g5', 'gs'].map(summary) },
  },
  {
    slug: 'tacos-fg-ag-mg-tf',
    title: 'Tacos FG, AG, MG y TF: qué significa cada suela',
    description:
      'Qué significan los tacos FG, AG, MG y TF de las botas de fútbol y para qué campo es cada suela, con una tabla para no equivocarte.',
    h1: 'Tacos FG, AG, MG y TF: qué significa cada uno',
    parent: bootsHubCrumb,
    crumb: 'Tacos FG, AG, MG y TF',
    shortAnswer:
      'Las siglas de la suela dicen para qué campo es la bota: FG, hierba natural; AG, césped artificial; TF, tierra o moqueta; IC, pista.',
    // Siglas y campos de la respuesta A1 del usuario (02-ux, 05-12-2026). MG, sin fuente todavía.
    table: {
      id: 'siglas',
      title: 'Qué significan los tacos FG, AG, MG y TF',
      caption: 'Siglas de la suela y campo',
      columns: ['Siglas', 'Campo'],
      rows: [
        { header: 'FG', cells: ['Hierba natural'] },
        { header: 'AG', cells: ['Césped artificial'] },
        { header: 'TF', cells: ['Tierra o moqueta'] },
        { header: 'IC', cells: ['Pista o pabellón'] },
      ],
      note: 'MG: pendiente de fuente aprobada.',
      isExample: true,
    },
    sections: [
      section('que-campo', 'Cómo saber en qué campo juega', [
        'Pregunta al entrenador o mira el grupo del equipo.',
        'Si el campo es verde y tiene bolitas negras de goma, es césped artificial.',
        'Si es un pabellón o una pista, son zapatillas de fútbol sala.',
      ]),
      section('mg', 'Tacos MG'),
    ],
    faq: [
      '¿Qué diferencia hay entre los tacos AG y FG?',
      '¿Para qué sirven los tacos TF (multitacos)?',
    ],
    aside: {
      photo: 'unsplash-103',
      photoDescription: bootsPhoto,
      cta: link('Ver botas de fútbol', catalog('botas-de-futbol')),
    },
    collections: bootsByField,
    products: { title: 'Botas que recomendamos', items: ['a', 'b', 'd', 'z1'].map(summary) },
  },
  {
    // "Talla después" (03 §3.10): sin equivalencia edad-talla con fuente, explica cómo medir y remite a
    // la tabla de la marca. Pasos: los de "No sé su talla" de la ficha (boceto, ejemplo).
    slug: 'talla-de-botas-de-futbol',
    title: 'Qué talla de botas de fútbol elegir (niños y adultos)',
    description:
      'Qué talla de botas de fútbol elegir para niños y adultos: cómo medir el pie y leer la tabla de tallas de la marca antes de comprar.',
    h1: 'Qué talla de botas de fútbol elegir',
    parent: bootsHubCrumb,
    crumb: 'Talla de botas',
    shortAnswer:
      'Mide su pie y busca esa medida en la tabla de tallas de la marca: la talla de las botas de fútbol cambia de una marca a otra.',
    table: null,
    sections: [
      section('medir', 'Cómo medir el pie para la talla de las botas', [
        'Mide su pie de talón a dedo, de pie.',
        'Busca esa medida en la tabla de tallas de la marca, en la tienda.',
        'Si dudas entre dos tallas, pregunta en la tienda antes de pagar.',
      ]),
      section('ninos', 'Talla de botas de fútbol para niños'),
    ],
    faq: [
      '¿Qué talla de botas de fútbol compro si está entre dos?',
      '¿Las botas de fútbol tallan igual que las zapatillas?',
    ],
    aside: {
      photo: 'unsplash-103',
      photoDescription: bootsPhoto,
      cta: link('Ver botas para niños y niñas', catalog('botas-de-futbol', 'ninos')),
    },
    collections: null,
    products: { title: 'Botas para niños y niñas', items: kidsBoots.slice(0, 4).map(summary) },
  },
  {
    slug: 'primeras-botas-de-futbol',
    title: 'Primeras botas de fútbol: qué comprar y qué no',
    description:
      'Qué mirar en las primeras botas de fútbol de un niño o una niña: el campo, el cierre y la talla. Consejo breve y precios en varias tiendas.',
    h1: 'Las primeras botas de fútbol',
    parent: bootsHubCrumb,
    crumb: 'Primeras botas',
    shortAnswer:
      'Para las primeras botas de fútbol, elige por el campo donde juega y, si aún no se ata los cordones, con velcro o sin cordones.',
    table: null,
    sections: [
      section('que-mirar', 'Qué mirar en las primeras botas de fútbol'),
      section('cierre', 'Velcro, cordones o sin cordones'),
    ],
    faq: [
      '¿Cuándo necesita un niño sus primeras botas de fútbol?',
      '¿Velcro o cordones en las primeras botas?',
    ],
    aside: {
      photo: 'unsplash-103',
      photoDescription: bootsPhoto,
      cta: link('Ver botas para niños y niñas', catalog('botas-de-futbol', 'ninos')),
    },
    collections: null,
    products: { title: 'Botas para empezar', items: ['c', 'a', 'e'].map(summary) },
  },
  {
    slug: 'cuidar-botas-de-futbol',
    title: 'Cómo cuidar las botas de fútbol',
    description:
      'Cómo cuidar las botas de fútbol después de cada partido para que duren más: limpieza, secado y cómo guardarlas.',
    h1: 'Cómo cuidar las botas de fútbol',
    parent: bootsHubCrumb,
    crumb: 'Cuidar las botas',
    shortAnswer: `${placeholder.replace('.', '')}: cómo cuidar las botas de fútbol para que duren más.`,
    table: null,
    sections: [
      section('limpiar', 'Cómo limpiar las botas de fútbol'),
      section('secar', 'Cómo secarlas y guardarlas'),
    ],
    faq: ['¿Se pueden lavar las botas de fútbol en la lavadora?'],
    aside: {
      photo: 'unsplash-103',
      photoDescription: bootsPhoto,
      cta: link('Ver botas de fútbol', catalog('botas-de-futbol')),
    },
    collections: null,
    products: { title: 'Para guardarlas', items: ['r10'].map(summary) },
  },
  {
    slug: 'botas-de-jugadores',
    title: 'Botas de los jugadores: qué llevan y alternativas',
    description:
      'Qué botas llevan los jugadores y jugadoras, según una fuente con fecha, y la versión más barata o de niño de la misma línea.',
    h1: 'Botas de jugadores',
    parent: bootsHubCrumb,
    crumb: 'Botas de jugadores',
    shortAnswer: `${placeholder.replace('.', '')}: qué botas llevan los jugadores y cómo lo sabemos.`,
    table: null,
    sections: [section('fuente', 'Cómo sabemos qué botas lleva cada jugador')],
    faq: ['¿Las botas de los jugadores son las mismas que se venden?'],
    aside: {
      photo: 'unsplash-103',
      photoDescription: bootsPhoto,
      cta: link('Ver botas de fútbol', catalog('botas-de-futbol')),
    },
    collections: null,
    products: null,
  },
  {
    slug: 'talla-de-guantes-de-portero',
    title: 'Talla de guantes de portero: cómo medir la mano',
    description:
      'Cómo medir la mano para elegir la talla de guantes de portero, de niño y de adulto, y leer la tabla de tallas de la marca.',
    h1: 'Talla de guantes de portero',
    parent: glovesCrumb,
    crumb: 'Talla de guantes',
    shortAnswer: `${placeholder.replace('.', '')}: cómo medir la mano para la talla de guantes de portero.`,
    table: null,
    sections: [
      section('medir', 'Cómo medir la mano'),
      section('ninos', 'Talla de guantes de portero para niños'),
    ],
    faq: ['¿Qué talla de guantes de portero necesita un niño?'],
    aside: {
      photo: null,
      photoDescription: 'portera atrapando el balón',
      cta: link('Ver guantes para niños y niñas', catalog('guantes-de-portero', 'ninos')),
    },
    collections: null,
    products: { title: 'Guantes que recomendamos', items: ['gu', 'gv'].map(summary) },
  },
  {
    slug: 'talla-de-espinilleras',
    title: 'Talla de espinilleras: cómo elegirla',
    description:
      'Qué talla de espinilleras necesitas: cómo medir y leer la tabla de tallas de la marca, para niños y adultos.',
    h1: 'Qué talla de espinilleras necesitas',
    parent: shinCrumb,
    crumb: 'Talla de espinilleras',
    shortAnswer: `${placeholder.replace('.', '')}: qué talla de espinilleras necesitas.`,
    table: null,
    sections: [section('medir', 'Cómo elegir la talla de espinilleras')],
    faq: ['¿Qué talla de espinilleras necesita un niño?'],
    aside: {
      photo: null,
      photoDescription: 'espinilleras y medias en plena jugada, plano bajo',
      cta: link('Ver espinilleras para niños y niñas', catalog('espinilleras', 'ninos')),
    },
    collections: null,
    products: { title: 'Espinilleras que recomendamos', items: ['esp', 'ew'].map(summary) },
  },
  officialBall(
    'balon-del-mundial',
    'Balón del Mundial 2026 (Trionda): versiones y precios',
    'Balón del Mundial 2026',
    'Balón del Mundial',
  ),
  officialBall(
    'balon-de-la-champions',
    'Balón de la Champions League: versiones y precios',
    'Balón de la Champions',
    'Balón de la Champions',
  ),
  officialBall(
    'balon-de-la-liga',
    // 15-seo L1: la búsqueda medida es "balón de la liga" (5.000); LaLiga entre paréntesis.
    'Balón de la Liga (LaLiga): versiones y precios',
    'Balón de la Liga (LaLiga)',
    'Balón de la Liga',
  ),
];

// Listas de contenido (`collection`): plantilla del listado (08-ui §7.4).
// 15-seo A3 (regla C1): cada bota se destaca solo en el tramo más bajo que le toca.
const fromCentsOf = (key: string): number | null => {
  const price = summary(key).price;
  return price.kind === 'from' ? price.fromCents : null;
};
const collectionSpecs = (): CatalogSpec[] => {
  const under = (euros: string) =>
    orderByLowestTier(allBoots, fromCentsOf, Number(euros), PRICE_TIERS.map(Number)).slice(0, 10);
  const listFor = (euros: string): CatalogSpec => {
    const keys = under(euros);
    return {
      path: [`botas-de-futbol-por-menos-de-${euros}-euros`],
      kind: 'collection',
      // 03 §7.4 (lista de precio): {N} = recuento real.
      title: `Las ${keys.length} mejores botas de fútbol por menos de ${euros} €`,
      description: `Selección actualizada el 12/12/2026: ${keys.length} botas de fútbol por menos de ${euros} € con el motivo de cada una y el precio por tienda.`,
      h1: `Las ${keys.length} mejores botas de fútbol por menos de ${euros} €`,
      crumbs: [
        bootsHubCrumb,
        {
          label: `Por menos de ${euros} €`,
          href: content(`botas-de-futbol-por-menos-de-${euros}-euros`),
        },
      ],
      noun: BOOTS,
      keys,
      filters: 'boots',
      finderCta: true,
      shortAnswer: {
        text: `Botas de fútbol por menos de ${euros} € con precio comprobado. Elige primero por el campo donde juega.`,
        whatToLookAt: ['El campo donde juega.', 'El cierre.', 'La talla, en la ficha.'],
      },
      faq: [`¿Hay botas de fútbol buenas por menos de ${euros} €?`],
      related: bootsRelated,
      subcategories: bootSubcategories,
    };
  };
  return [
    {
      path: ['botas-de-futbol-baratas'],
      kind: 'collection',
      title: 'Botas de fútbol baratas: las mejores por precio',
      description:
        'Botas de fútbol baratas que aguantan: nuestra selección por precio, con el motivo de cada una y el precio comprobado en varias tiendas.',
      h1: 'Botas de fútbol baratas (y que aguantan)',
      crumbs: [bootsHubCrumb, { label: 'Botas baratas', href: content('botas-de-futbol-baratas') }],
      noun: BOOTS,
      keys: under('50').slice(0, 8),
      filters: 'boots',
      finderCta: true,
      shortAnswer: {
        text: 'Unas botas de fútbol baratas valen si son del campo donde juega: una suela equivocada dura menos aunque cueste poco.',
        whatToLookAt: ['El campo donde juega.', 'El cierre.', 'La talla, en la ficha.'],
      },
      faq: ['¿Merecen la pena las botas de fútbol baratas?'],
      related: bootsRelated,
      subcategories: bootSubcategories,
    },
    listFor('30'),
    listFor('50'),
    listFor('100'),
    {
      path: ['mejores-botas-de-futbol'],
      kind: 'collection',
      title: 'Mejores botas de fútbol 2026: selección por perfil',
      description:
        'Las mejores botas de fútbol de 2026 según quién juega y dónde: nuestra selección con el motivo de cada una y el precio en varias tiendas.',
      h1: 'Las mejores botas de fútbol de 2026, por perfil',
      crumbs: [bootsHubCrumb, { label: 'Las mejores', href: content('mejores-botas-de-futbol') }],
      noun: BOOTS,
      keys: ['a', 'e', 'b', 'd', 'va', 'vb'],
      filters: 'boots',
      finderCta: true,
      shortAnswer: {
        text: 'Las mejores botas de fútbol son las del campo donde juegas y con el cierre que te va. Las ordenamos por perfil.',
        whatToLookAt: ['El campo donde juegas.', 'El cierre.', 'La talla, en la ficha.'],
      },
      faq: ['¿Cuáles son las mejores botas de fútbol para niños?'],
      related: bootsRelated,
      subcategories: bootSubcategories,
    },
  ];
};

function collectionPage(spec: CatalogSpec): CatalogPageData {
  const page = catalogPage(spec);
  const slug = spec.path[0]!;
  return { ...page, href: content(slug) };
}

// "Cómo elegimos" (03 §3.11): página de servicio. Textos aprobados (portada, ronda 5, y frases de
// afiliación del pie) donde los hay; el resto, borrador "Ejemplo".
const howWeChoosePage: GuidePageData = {
  pageId: 'example-page-como-elegimos',
  kind: 'static',
  href: catalog('como-elegimos'),
  seo: {
    title: 'Cómo elegimos y cómo nos financiamos',
    description:
      'Cómo elegimos lo que recomendamos, de dónde salen los precios y cómo nos financiamos: con una comisión de la tienda que a ti no te cuesta más.',
    noindex: true,
  },
  h1: 'Cómo elegimos lo que recomendamos',
  breadcrumbs: [home, { label: 'Cómo elegimos', href: catalog('como-elegimos') }],
  datePublished: TODAY,
  dateModified: TODAY,
  shortAnswer:
    'Recomendamos lo que encaja con cada jugador, no lo que más comisión deja. Y te enseñamos su precio en varias tiendas de fútbol online, con la fecha en que lo comprobamos.',
  shortAnswerIsExample: false,
  table: null,
  sections: [
    {
      id: 'financiacion',
      title: 'Cómo nos financiamos',
      paragraphs: [
        'Si compras desde nuestros enlaces, la tienda nos paga una pequeña comisión. A ti no te cuesta más.',
        'Recomendamos lo que encaja con cada jugador, no lo que más comisión deja.',
      ],
      link: null,
      isExample: false,
    },
    {
      id: 'precios',
      title: 'De dónde salen los precios',
      paragraphs: [
        'Lo tomamos de la tienda y te decimos cuándo lo comprobamos. Si hace más de un día, avisamos de que puede haber cambiado. El que vale es el que veas en la tienda al pagar.',
      ],
      link: null,
      isExample: false,
    },
    {
      id: 'precios-antiguos',
      title: 'Precios que ya no cuentan',
      paragraphs: [
        'Si un precio lleva más de una semana sin comprobar, lo seguimos enseñando en su tienda, pero no cuenta para las listas, los filtros ni el precio «desde».',
      ],
      link: null,
      isExample: true,
    },
    {
      id: 'equipo',
      title: 'Quiénes somos',
      paragraphs: [
        'Somos un equipo apasionado del fútbol: hemos jugado en categorías inferiores y seguimos vinculados al fútbol. Entre nosotros también hay padres de jugadores de fútbol base.',
      ],
      link: null,
      isExample: true,
    },
  ],
  faq: [],
  faqIsExample: false,
  aside: null,
  collections: null,
  products: null,
};
// "Afiliación" y "Autenticidad de camisetas" (ronda 7, enlazadas desde el pie y los textos legales):
// plantilla de texto largo. Borrador "Ejemplo" salvo las frases ya aprobadas (frase de afiliación del
// pie y "Recomendamos lo que encaja…" de "Cómo elegimos"). Nada de texto legal redactado.
const servicePage = (
  slug: string,
  label: string,
  page: Pick<GuidePageData, 'seo' | 'h1' | 'shortAnswer' | 'shortAnswerIsExample' | 'sections'>,
): GuidePageData => ({
  pageId: `example-page-${slug}`,
  kind: 'static',
  href: catalog(slug),
  breadcrumbs: [home, { label, href: catalog(slug) }],
  datePublished: TODAY,
  dateModified: TODAY,
  table: null,
  faq: [],
  faqIsExample: false,
  aside: null,
  collections: null,
  products: null,
  ...page,
});

const affiliatePage = servicePage('afiliacion', 'Afiliación', {
  seo: {
    title: 'Afiliación: cómo nos financiamos',
    description:
      'Si compras desde nuestros enlaces, la tienda nos paga una pequeña comisión. A ti no te cuesta más.',
    // 03 §7: /afiliacion/ es indexable; con texto de ejemplo, noindex como el resto de datos de ejemplo.
    noindex: true,
  },
  h1: 'Afiliación: cómo nos financiamos',
  shortAnswer:
    'Si compras desde nuestros enlaces, la tienda nos paga una pequeña comisión. A ti no te cuesta más.',
  shortAnswerIsExample: false,
  sections: [
    {
      id: 'enlaces',
      title: 'Cómo funcionan los enlaces',
      paragraphs: [
        'Cuando pulsas «Ver en la tienda», vas a la web de la tienda con un enlace que dice que vienes de aquí. Si compras, la tienda nos paga una comisión por esa venta.',
      ],
      link: null,
      isExample: true,
    },
    {
      id: 'criterio',
      title: 'La comisión no decide lo que recomendamos',
      paragraphs: ['Recomendamos lo que encaja con cada jugador, no lo que más comisión deja.'],
      link: link('Cómo elegimos', catalog('como-elegimos')),
      isExample: false,
    },
    {
      id: 'tiendas',
      title: 'Con qué tiendas trabajamos',
      paragraphs: [
        'Trabajamos con programas de afiliación de tiendas de fútbol online. La lista de tiendas se completará aquí cuando nos demos de alta en cada programa.',
      ],
      link: null,
      isExample: true,
    },
  ],
});

const authenticityPage = servicePage('autenticidad-camisetas', 'Autenticidad de camisetas', {
  seo: {
    title: 'Autenticidad de camisetas de fútbol',
    description:
      'Enlazamos camisetas de club y de selección de varias tiendas. Que sean originales es responsabilidad de la tienda que las vende.',
    noindex: true,
  },
  h1: 'Autenticidad de camisetas de fútbol',
  shortAnswer:
    'Enlazamos camisetas de club y de selección de varias tiendas, no solo de las oficiales. Que la camiseta sea original es responsabilidad de la tienda que la vende.',
  shortAnswerIsExample: true,
  sections: [
    {
      id: 'responsabilidad',
      title: 'Quién responde de la autenticidad',
      paragraphs: [
        'La tienda que vende la camiseta. Nosotros no vendemos ni enviamos productos: te enseñamos dónde comprarlos y a qué precio.',
      ],
      link: null,
      isExample: true,
    },
    {
      id: 'replicas',
      title: 'No enlazamos réplicas',
      paragraphs: ['No recomendamos camisetas que la tienda anuncia como réplicas.'],
      link: null,
      isExample: true,
    },
    {
      id: 'antes-de-comprar',
      title: 'Antes de comprar',
      paragraphs: ['Revisa en la tienda sus condiciones de devolución y garantía antes de pagar.'],
      link: link('Aviso legal', catalog('aviso-legal')),
      isExample: true,
    },
  ],
});

const servicePages: Record<string, GuidePageData> = {
  'como-elegimos': howWeChoosePage,
  afiliacion: affiliatePage,
  'autenticidad-camisetas': authenticityPage,
};

// Las listas se generan una vez: así sus productos quedan en `listingKeys` y la API de resultados
// (`queryCatalogListing`, con la ruta `[slug]`) también las encuentra.
const collectionPages: Record<string, CatalogPageData> = Object.fromEntries(
  collectionSpecs().map((spec) => [spec.path[0]!, collectionPage(spec)]),
);

const contentPages = (): Record<string, ContentPageData> => ({
  ...Object.fromEntries(giftSpecs().map((spec) => [spec.slug, giftPage(spec)])),
  ...Object.fromEntries(guideSpecs.map((spec) => [spec.slug, guidePage(spec)])),
  ...collectionPages,
});

const contentIndex = (): ContentIndexData => {
  const pages = contentPages();
  const linkTo = (slug: string, label: string) => {
    if (!pages[slug]) throw new Error(`Contenido de ejemplo desconocido: ${slug}`);
    return link(label, content(slug));
  };
  return {
    seo: {
      title: 'Guías de fútbol: tallas, tacos, listas y regalos',
      description:
        'Guías de fútbol con consejo breve: tallas de botas, balón y guantes, tipos de tacos, las mejores botas por precio e ideas de regalo.',
      noindex: true,
    },
    h1: 'Guías de fútbol',
    breadcrumbs: [home, { label: 'Guías', href: { kind: 'contentIndex' } }],
    groups: [
      {
        title: 'Botas',
        links: [
          linkTo('talla-de-botas-de-futbol', 'Talla de botas'),
          linkTo('tacos-fg-ag-mg-tf', 'Tacos FG, AG, MG y TF'),
          linkTo('primeras-botas-de-futbol', 'Primeras botas'),
          linkTo('cuidar-botas-de-futbol', 'Cuidar las botas'),
          linkTo('mejores-botas-de-futbol', 'Las mejores botas'),
          linkTo('botas-de-futbol-baratas', 'Botas baratas'),
          linkTo('botas-de-futbol-por-menos-de-30-euros', 'Por menos de 30 €'),
          linkTo('botas-de-futbol-por-menos-de-50-euros', 'Por menos de 50 €'),
          linkTo('botas-de-futbol-por-menos-de-100-euros', 'Por menos de 100 €'),
          linkTo('botas-de-jugadores', 'Botas de jugadores'),
        ],
      },
      {
        title: 'Balones',
        links: [
          linkTo('tallas-de-balon-de-futbol', 'Talla de balón'),
          linkTo('balon-del-mundial', 'Balón del Mundial 2026'),
          linkTo('balon-de-la-champions', 'Balón de la Champions'),
          linkTo('balon-de-la-liga', 'Balón de la Liga'),
        ],
      },
      {
        title: 'Portero y protección',
        links: [
          linkTo('talla-de-guantes-de-portero', 'Talla de guantes de portero'),
          linkTo('talla-de-espinilleras', 'Talla de espinilleras'),
        ],
      },
      {
        title: 'Regalos',
        links: [
          linkTo('regalos-de-futbol', 'Regalos de fútbol'),
          ...giftOthersAll.map(([slug, label]) => linkTo(slug, label)),
          linkTo('calendarios-de-adviento-de-futbol', 'Calendarios de adviento'),
        ],
      },
    ],
  };
};

// Asistente (02-ux F5): candidatos en orden editorial; fútbol sala para "Pista o pabellón".
const bootFinder = (): BootFinderData => ({
  seo: {
    // 03 §3.11 (asistente): indexable al publicar; noindex mientras sean datos de ejemplo.
    title: 'Encuentra tu bota de fútbol en 4 preguntas',
    description:
      'Encuentra tu bota de fútbol en 4 preguntas sencillas: quién juega, en qué campo, cuánto quieres gastar y el cierre. La talla, después.',
    noindex: true,
  },
  h1: '¿Qué botas necesitas?',
  breadcrumbs: [home, { label: 'Encuentra tu bota', href: { kind: 'bootFinder' } }],
  photo: 'unsplash-102',
  products: [
    ...allBoots.map((key) => ({ ...summary(key), family: 'boots' as const })),
    ...futsalKeys.map((key) => ({ ...summary(key), family: 'futsal' as const })),
  ],
  surfaceLinks: {
    ag: catalog('botas-de-futbol', 'cesped-artificial'),
    fg: catalog('botas-de-futbol', 'cesped-natural'),
    tf: catalog('botas-de-futbol', 'multitacos'),
    ic: catalog('zapatillas-futbol-sala'),
  },
});

/** Sitemap: todas las páginas con su indexación (la web deja solo las indexables; 03 §7.8). */
function sitemapEntries(): SitemapEntry[] {
  const finder = bootFinder();
  return [
    { href: { kind: 'home' }, section: 'catalog', lastModified: TODAY, noindex: true },
    ...Object.values(catalogPages)
      .filter((page) => page.kind !== 'entry')
      .map((page) => ({
        href: catalog(...page.path),
        section: 'catalog' as const,
        lastModified: page.dateModified,
        noindex: page.seo.noindex,
      })),
    ...Object.values(servicePages).map((page) => ({
      href: page.href,
      section: 'catalog' as const,
      lastModified: page.dateModified,
      noindex: page.seo.noindex,
    })),
    {
      href: { kind: 'bootFinder' },
      section: 'catalog',
      lastModified: TODAY,
      noindex: finder.seo.noindex,
    },
    {
      href: { kind: 'contentIndex' },
      section: 'content',
      lastModified: TODAY,
      noindex: contentIndex().seo.noindex,
    },
    ...Object.entries(contentPages()).map(([slug, page]) => ({
      href: content(slug),
      section: 'content' as const,
      lastModified: page.dateModified,
      noindex: page.seo.noindex,
    })),
    ...Object.values(products).map((product) => ({
      href: { kind: 'product' as const, slug: product.slug },
      section: 'product' as const,
      lastModified: '2026-12-05',
      // Fichas automáticas: noindex hasta tener texto propio aprobado (CLAUDE.md).
      noindex: true,
    })),
  ];
}

// --- Buscador (02-ux F6; ronda 7) -------------------------------------------------------------
// Índice de ejemplo: colecciones y categorías, guías y productos. Sinónimos y búsquedas populares de
// data/example-search-terms.json (lista de EJEMPLO hasta que la dé el equipo; PENDIENTES §13).

type SearchEntry =
  | { kind: 'page'; hit: SearchHit; products: ProductSummary[]; isHub: boolean }
  | { kind: 'guide'; hit: SearchHit }
  | { kind: 'product'; product: ProductSummary };

let searchIndexCache: ReturnType<typeof buildIndex<SearchEntry>> | null = null;
function searchIndex() {
  if (searchIndexCache) return searchIndexCache;
  const docs: SearchDoc<SearchEntry>[] = [];
  for (const page of Object.values(catalogPages)) {
    if (page.kind === 'entry') continue;
    docs.push({
      id: `page:${page.path.join('/')}`,
      title: page.h1,
      keywords: page.seo.title,
      data: {
        kind: 'page',
        hit: { title: page.h1, description: page.seo.description, href: catalog(...page.path) },
        products: page.products,
        isHub: page.kind === 'hub',
      },
    });
  }
  for (const [slug, page] of Object.entries(contentPages())) {
    const hit = { title: page.h1, description: page.seo.description, href: content(slug) };
    if (page.kind === 'guide') {
      docs.push({
        id: `guide:${slug}`,
        title: page.h1,
        keywords: page.seo.title,
        data: { kind: 'guide', hit },
      });
      continue;
    }
    const pageProducts: ProductSummary[] =
      page.kind === 'gift'
        ? [...page.featured, ...page.sections.flatMap((x) => x.products)]
        : Array.isArray(page.products)
          ? page.products
          : [];
    docs.push({
      id: `page:${slug}`,
      title: page.h1,
      keywords: page.seo.title,
      data: { kind: 'page', hit, products: pageProducts, isHub: false },
    });
  }
  for (const key of Object.keys(products)) {
    const product = summary(key);
    docs.push({
      id: `product:${key}`,
      title: product.name,
      keywords: [product.typeLabel, ...product.tags].join(' '),
      data: { kind: 'product', product },
    });
  }
  searchIndexCache = buildIndex(docs);
  return searchIndexCache;
}

const SEARCH_PRODUCTS_LIMIT = 24;

function exampleSearch(query: string, exact: boolean): SearchResults {
  const index = searchIndex();
  const outcome = search(index, query, searchTerms.synonyms, { exact });
  const pages = outcome.matches.flatMap((m) => (m.kind === 'page' ? [m] : []));
  const guides = outcome.matches.flatMap((m) => (m.kind === 'guide' ? [m.hit] : []));
  const featured = pages[0] ?? null;
  let found = outcome.matches.flatMap((m) => (m.kind === 'product' ? [m.product] : []));
  // Sin productos que coincidan, los de la página destacada (02 F6: primero esa colección).
  if (found.length === 0 && featured) found = featured.products;
  const unique = [...new Map(found.map((p) => [p.id, p])).values()].slice(0, SEARCH_PRODUCTS_LIMIT);
  const empty = outcome.matches.length === 0;
  const relatedPages = empty
    ? related(index, query, 6).flatMap((m) => (m.kind === 'page' ? [m.hit] : []))
    : [];
  const hubs = index.docs.flatMap((d) =>
    d.data.kind === 'page' && d.data.isHub ? [d.data.hit] : [],
  );
  const fallback = empty && exact ? search(index, query, searchTerms.synonyms) : null;
  return {
    synonym: outcome.synonym,
    correction: outcome.correction,
    featured: featured?.hit ?? null,
    pages: pages.map((p) => p.hit),
    products: unique,
    guides,
    related: empty ? (relatedPages.length > 0 ? relatedPages : hubs).slice(0, 3) : [],
    didYouMean: fallback?.correction ?? null,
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
        // 15-seo M4: la principal del hub como texto del enlace.
        ctaLabel: 'Regalos de fútbol',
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
    const page = catalogPages[path.join('/')] ?? collectionPages[path.join('/')];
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
  async getContentPage(_locale, slug) {
    return contentPages()[slug] ?? null;
  },
  async listContentSlugs() {
    return Object.keys(contentPages());
  },
  async getContentIndex() {
    return contentIndex();
  },
  async getServicePage(_locale, path) {
    return servicePages[path.join('/')] ?? null;
  },
  async listServicePaths() {
    return Object.keys(servicePages).map((key) => key.split('/'));
  },
  async getBootFinder() {
    return bootFinder();
  },
  async listSitemapEntries() {
    return sitemapEntries();
  },
  async search(_locale, query, options) {
    return exampleSearch(query, options?.exact ?? false);
  },
  async getSearchSettings() {
    return {
      popular: searchTerms.popular,
      isExample: searchTerms.isExample,
      shortcuts: [link('Regalos de fútbol', content('regalos-de-futbol'))],
    };
  },
  async getPriceCoverage() {
    return {
      hasValidPrices: Object.values(products).some((p) => p.price !== 'amazon'),
      priceOnlySlugs: PRICE_ONLY_SLUGS,
    };
  },
  async findRedirect(_locale, path) {
    // La misma redirección de ejemplo que supabase/seed.sql.
    return exampleRedirects[path] ?? null;
  },
};
