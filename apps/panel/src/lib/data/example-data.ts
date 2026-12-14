// DATOS DE EJEMPLO del panel (13-12-2026, decisión B del usuario: ver el panel antes de tener
// Supabase). Todo lleva isExample = true y el panel lo marca con la etiqueta "Ejemplo". Productos,
// tiendas, feeds y personas con nombres genéricos ("modelo A", "Tienda Ejemplo B", "Persona de
// ejemplo 1"); ningún precio, volumen ni dato técnico real. Las páginas y sus frases principales son
// las del plan SEO (03-seo-strategy.md); sus números de productos son de ejemplo. Ninguna contraseña:
// la entrada de desarrollo elige un perfil sin contraseña (lib/auth/example-auth.ts).
import { brand } from '@repo/brand/brand';
import type {
  Actor,
  AutoPublicationData,
  ChangeEntry,
  DailySummary,
  PageRecord,
  PanelSettings,
  ProductRecord,
  QueueItem,
  SystemAlert,
  TeamMember,
} from './types';

const HOUR = 3_600_000;
const ago = (hours: number, now: number) => new Date(now - hours * HOUR).toISOString();
const ahead = (hours: number, now: number) => new Date(now + hours * HOUR).toISOString();

export const EXAMPLE_PROFILE_IDS = [
  'ejemplo-admin',
  'ejemplo-edicion',
  'ejemplo-edicion-2',
] as const;

export const exampleTeam: TeamMember[] = [
  {
    id: 'ejemplo-admin',
    name: 'Persona de ejemplo 1',
    role: 'admin',
    active: true,
    isExample: true,
  },
  {
    id: 'ejemplo-edicion',
    name: 'Persona de ejemplo 2',
    role: 'editor',
    active: true,
    isExample: true,
  },
  {
    id: 'ejemplo-edicion-2',
    name: 'Persona de ejemplo 3',
    role: 'editor',
    active: true,
    isExample: true,
  },
];

export const importerActor: Actor = { kind: 'importer', name: 'Importador' };
export const agentActor: Actor = { kind: 'agent', name: 'Agente' };
const person = (memberId: string): Actor => ({
  kind: 'person',
  memberId,
  name: exampleTeam.find((m) => m.id === memberId)!.name,
});

const title = (text: string) => `${text} | ${brand.name}`;
const EXAMPLE_TEXT = 'Texto de ejemplo, pendiente de redactar y aprobar por el equipo.';

export type ExampleState = {
  team: TeamMember[];
  queue: QueueItem[];
  products: ProductRecord[];
  pages: PageRecord[];
  changes: ChangeEntry[];
  settings: PanelSettings;
  systemAlerts: SystemAlert[];
  summary: DailySummary;
  autoPublication: AutoPublicationData;
};

const product = (
  id: string,
  name: string,
  typeLabel: string,
  over: Partial<ProductRecord> = {},
): ProductRecord => ({
  id,
  slug: id,
  fields: {
    name,
    brand: 'Marca Ejemplo',
    model: name.split('modelo ')[1] ? `Modelo ${name.split('modelo ')[1]}` : '',
    typeLabel,
    description: 'Descripción del feed de ejemplo.',
  },
  status: 'basic',
  hasApprovedText: false,
  activeOffers: 2,
  amazonOffers: 0,
  forceNoindex: false,
  isExample: true,
  ...over,
});

/** Estado inicial (se vuelve a crear al reiniciar el servidor del panel). */
export function createExampleState(now = Date.now()): ExampleState {
  const products: ProductRecord[] = [
    product('ejemplo-bota-nino-a', 'Bota multitacos de niño, modelo A', 'Botas de fútbol', {
      status: 'published',
      hasApprovedText: true,
    }),
    product('ejemplo-bota-b', 'Bota de tacos de niña y niño, modelo B', 'Botas de fútbol'),
    product('ejemplo-bota-c', 'Bota con velcro, modelo C', 'Botas de fútbol', {
      activeOffers: 0,
      amazonOffers: 1,
    }),
    product('ejemplo-guantes-g', 'Guantes de portero de niño, modelo G', 'Guantes de portero', {
      status: 'draft',
      activeOffers: 1,
    }),
    product('ejemplo-balon-b', 'Balón de entrenamiento, modelo B', 'Balones', {
      status: 'draft',
    }),
    product('ejemplo-espinilleras-h', 'Espinilleras pequeñas, modelo H', 'Espinilleras', {
      status: 'draft',
    }),
    product('ejemplo-mochila-k', 'Mochila escolar, modelo K', 'Sin tipo', {
      status: 'draft',
      activeOffers: 1,
    }),
    product(
      'ejemplo-zapatilla-a',
      'Zapatilla de fútbol sala, modelo A',
      'Zapatillas de fútbol sala',
      {
        status: 'retired',
        activeOffers: 0,
      },
    ),
  ];

  const pages: PageRecord[] = [
    {
      id: 'pagina-botas-ninos',
      kind: 'subcategory',
      title: 'Botas de fútbol para niños y niñas',
      path: '/botas-de-futbol/ninos/',
      primaryKeyword: 'botas de fútbol para niños',
      published: true,
      hasApprovedText: true,
      productCount: 8,
      indexOverride: 'none',
      isExample: true,
    },
    {
      id: 'pagina-guantes',
      kind: 'hub',
      title: 'Guantes de portero',
      path: '/guantes-de-portero/',
      primaryKeyword: 'guantes de portero',
      published: true,
      hasApprovedText: false,
      productCount: 4,
      indexOverride: 'none',
      isExample: true,
    },
    {
      id: 'pagina-guantes-ninos',
      kind: 'subcategory',
      title: 'Guantes de portero para niños',
      path: '/guantes-de-portero/ninos/',
      primaryKeyword: 'guantes de portero niño',
      published: true,
      hasApprovedText: true,
      productCount: 3,
      indexOverride: 'none',
      isExample: true,
    },
    {
      id: 'pagina-botas-baratas',
      kind: 'collection',
      title: 'Botas de fútbol baratas (y que aguantan)',
      path: '/guias/botas-de-futbol-baratas/',
      primaryKeyword: 'botas de fútbol baratas',
      published: true,
      hasApprovedText: true,
      productCount: 4,
      indexOverride: 'none',
      isExample: true,
    },
    {
      id: 'pagina-botas-50',
      kind: 'collection',
      title: 'Las mejores botas de fútbol por menos de 50 €',
      path: '/guias/botas-de-futbol-por-menos-de-50-euros/',
      primaryKeyword: 'botas de fútbol por menos de 50 euros',
      published: true,
      hasApprovedText: true,
      productCount: 8,
      indexOverride: 'none',
      // 15-seo A3: comparte más de la mitad de su listado con la de 30 € (más concreta).
      overlapsWith: 'Las mejores botas de fútbol por menos de 30 €',
      isExample: true,
    },
    {
      id: 'pagina-talla-balon',
      kind: 'guide',
      title: 'Qué talla de balón de fútbol necesitas',
      path: '/guias/tallas-de-balon-de-futbol/',
      primaryKeyword: 'talla de balón de fútbol',
      published: true,
      hasApprovedText: true,
      productCount: 0,
      indexOverride: 'none',
      isExample: true,
    },
    {
      id: 'pagina-talla-guantes',
      kind: 'guide',
      title: 'Talla de guantes de portero',
      path: '/guias/talla-de-guantes-de-portero/',
      primaryKeyword: 'talla de guantes de portero',
      published: false,
      hasApprovedText: false,
      productCount: 0,
      indexOverride: 'none',
      isExample: true,
    },
  ];

  const queue: QueueItem[] = [
    {
      id: 'cola-precio-anomalo',
      kind: 'import_alert',
      reason: 'anomalous_price',
      status: 'open',
      createdAt: ago(5, now),
      origin: importerActor,
      productId: 'ejemplo-guantes-g',
      feed: 'Tienda Ejemplo B',
      proposed: products[3]!.fields,
      conflicts: [],
      flaggedPhrases: [],
      comments: [],
      isExample: true,
    },
    {
      id: 'cola-datos-contradictorios',
      kind: 'import_alert',
      reason: 'conflicting_data',
      status: 'open',
      createdAt: ago(9, now),
      assignedTo: 'ejemplo-edicion',
      origin: importerActor,
      productId: 'ejemplo-balon-b',
      feed: 'Tienda Ejemplo A',
      proposed: products[4]!.fields,
      conflicts: [
        {
          field: 'typeLabel',
          values: [
            { source: 'Tienda Ejemplo A', value: 'Balones' },
            { source: 'Tienda Ejemplo C', value: 'Material de entrenamiento' },
          ],
        },
      ],
      flaggedPhrases: [],
      comments: [],
      isExample: true,
    },
    {
      id: 'cola-fuera-de-alcance',
      kind: 'import_alert',
      reason: 'out_of_scope',
      status: 'open',
      createdAt: ago(20, now),
      origin: importerActor,
      productId: 'ejemplo-mochila-k',
      feed: 'Tienda Ejemplo C',
      proposed: products[6]!.fields,
      conflicts: [],
      flaggedPhrases: [],
      comments: [],
      isExample: true,
    },
    {
      id: 'cola-texto-valorativo',
      kind: 'import_alert',
      reason: 'evaluative_text',
      status: 'open',
      createdAt: ago(30, now),
      origin: importerActor,
      productId: 'ejemplo-espinilleras-h',
      feed: 'Tienda Ejemplo A',
      proposed: {
        ...products[5]!.fields,
        description: 'Descripción del feed de ejemplo: las mejores espinilleras del mercado.',
      },
      conflicts: [],
      flaggedPhrases: ['las mejores espinilleras del mercado'],
      comments: [],
      isExample: true,
    },
    {
      id: 'cola-texto-ficha',
      kind: 'page_revision',
      reason: 'product_text',
      status: 'open',
      createdAt: ago(3, now),
      origin: agentActor,
      target: { kind: 'product', productId: 'ejemplo-bota-b' },
      revisionNumber: 1,
      proposed: {
        title: title('Bota de tacos de niña y niño, modelo B'),
        description:
          'Texto de ejemplo para la ficha: para quién sí y para quién no, con lo que dice la tienda de su talla y su suela, y precios de varias tiendas.',
        h1: 'Bota de tacos de niña y niño, modelo B',
        body: `Veredicto: ${EXAMPLE_TEXT}\nPara quién sí: ${EXAMPLE_TEXT}\nPara quién no: ${EXAMPLE_TEXT}`,
      },
      published: null,
      comments: [],
      isExample: true,
    },
    {
      id: 'cola-guia-agente',
      kind: 'page_revision',
      reason: 'new_guide',
      status: 'open',
      createdAt: ago(26, now),
      dueAt: ahead(48, now),
      origin: agentActor,
      target: { kind: 'page', pageId: 'pagina-talla-guantes' },
      revisionNumber: 1,
      proposed: {
        title: title('Talla de guantes de portero: cómo medir la mano'),
        description:
          'Texto de ejemplo: cómo medir la mano para acertar con la talla de los guantes de portero de niños y adultos, con la tabla de cada marca y su fuente.',
        h1: 'Talla de guantes de portero',
        body: `Respuesta corta: ${EXAMPLE_TEXT}\nCómo medir la mano: ${EXAMPLE_TEXT}`,
      },
      published: null,
      keyword: {
        phrase: 'talla de guantes de portero',
        source: 'Keyword Planner (CSV del equipo)',
        sourceDate: ago(24 * 10, now),
        volumeRange: 'rango de ejemplo',
      },
      comments: [],
      isExample: true,
    },
    {
      id: 'cola-cambio-hub',
      kind: 'page_revision',
      reason: 'brand_text',
      status: 'open',
      createdAt: ago(50, now),
      assignedTo: 'ejemplo-admin',
      origin: person('ejemplo-edicion'),
      target: { kind: 'page', pageId: 'pagina-guantes' },
      revisionNumber: 2,
      proposed: {
        title: title('Guantes de portero: cómo elegirlos y precios'),
        description:
          'Texto de ejemplo: qué mirar en unos guantes de portero (agarre, cierre y talla) y precios de varias tiendas comprobados con su fecha.',
        h1: 'Guantes de portero',
        body: `Respuesta corta: ${EXAMPLE_TEXT} Qué mirar: agarre, cierre y talla.\nPreguntas frecuentes: ${EXAMPLE_TEXT}`,
      },
      published: {
        title: title('Guantes de portero'),
        description: 'Texto de ejemplo publicado antes.',
        h1: 'Guantes de portero',
        body: `Respuesta corta: ${EXAMPLE_TEXT}`,
      },
      comments: [],
      isExample: true,
    },
    {
      id: 'cola-mas-vendidos',
      kind: 'page_revision',
      reason: 'recommendation',
      status: 'open',
      createdAt: ago(70, now),
      origin: agentActor,
      target: { kind: 'page', pageId: 'pagina-botas-baratas' },
      revisionNumber: 3,
      proposed: {
        title: title('Botas de fútbol baratas: las mejores por menos de 30 €'),
        description: 'Texto de ejemplo demasiado corto.',
        h1: 'Botas de fútbol baratas (y que aguantan)',
        body: `Las botas más vendidas por poco dinero. ${EXAMPLE_TEXT}`,
      },
      published: {
        title: title('Botas de fútbol baratas: las mejores por precio'),
        description:
          'Texto de ejemplo publicado: botas de fútbol baratas que aguantan una temporada, con el motivo de cada una y el precio por tienda con su fecha.',
        h1: 'Botas de fútbol baratas (y que aguantan)',
        body: `Selección de ejemplo. ${EXAMPLE_TEXT}`,
      },
      comments: [],
      isExample: true,
    },
  ];

  const autoBatch = 'lote-importacion-ejemplo';
  const changes: ChangeEntry[] = [
    {
      id: 'cambio-ejemplo-1',
      at: ago(7, now),
      actor: importerActor,
      action: 'auto_publish',
      subject: 'Bota con velcro, modelo C',
      batchId: autoBatch,
      effects: [
        {
          entity: { kind: 'product', id: 'ejemplo-bota-c' },
          before: { status: 'draft' },
          after: { status: 'basic' },
        },
      ],
      isExample: true,
    },
    {
      id: 'cambio-ejemplo-2',
      at: ago(7, now),
      actor: importerActor,
      action: 'auto_publish',
      subject: 'Bota de tacos de niña y niño, modelo B',
      batchId: autoBatch,
      effects: [
        {
          entity: { kind: 'product', id: 'ejemplo-bota-b' },
          before: { status: 'draft' },
          after: { status: 'basic' },
        },
      ],
      isExample: true,
    },
    {
      id: 'cambio-ejemplo-3',
      at: ago(30, now),
      actor: person('ejemplo-admin'),
      action: 'approve',
      subject: 'Bota multitacos de niño, modelo A',
      effects: [
        {
          entity: { kind: 'product', id: 'ejemplo-bota-nino-a' },
          before: { status: 'basic', hasApprovedText: false },
          after: { status: 'published', hasApprovedText: true },
        },
      ],
      isExample: true,
    },
  ];

  return {
    team: exampleTeam.map((m) => ({ ...m })),
    queue,
    products,
    pages,
    changes,
    settings: {
      dailyLimit: 20,
      alertPauseThreshold: 10,
      autoPublicationPausedByPerson: false,
      agentPaused: false,
      agentWeeklyLimit: 10,
      // Los dos valores los decidió el usuario el 13-12-2026 (20 y 10): ya no son de ejemplo (17-qa B2).
      exampleValues: [],
    },
    systemAlerts: [
      {
        id: 'alerta-feed',
        kind: 'feed_failed',
        feed: 'Tienda Ejemplo D',
        at: ago(2, now),
        isExample: true,
      },
    ],
    summary: {
      date: new Date(now).toISOString(),
      import: { newProducts: 6, updatedOffers: 42, unavailableOffers: 3 },
      agent: { proposals: 2, drafts: 2 },
      indexingChanges: [
        { subject: 'Guantes de portero para niños', nowIndexable: false },
        { subject: 'Bota multitacos de niño, modelo A', nowIndexable: true },
      ],
      isExample: true,
    },
    autoPublication: {
      publishedToday: 18,
      candidates: [
        { id: 'c1', name: 'Bota multitacos, modelo D', isExample: true },
        { id: 'c2', name: 'Bota ligera de niña y niño, modelo E', isExample: true },
        { id: 'c3', name: 'Bota multitacos de adulto, modelo A', isExample: true },
        { id: 'c4', name: 'Bota de tacos, modelo A (FG)', isExample: true },
        { id: 'c5', name: 'Juego de conos de entrenamiento, modelo C', isExample: true },
      ],
    },
  };
}
