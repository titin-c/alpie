// Forma de los datos que la web pública pide para pintar sus páginas. La implementan dos fuentes
// con la misma interfaz (catalog-source.ts): la base de datos (Supabase) y los datos de ejemplo.
// Los textos visibles de contenido (títulos, motivos, preguntas) vienen de aquí; los de interfaz
// ("Filtrar", "Ver en la tienda"), de messages/*.json de cada app.
import type { OfferAvailability, PriceStatus } from '@repo/core/types/offer';
import type { PageKind } from '@repo/core/types/page';
import type { ListingResult } from '@repo/core/product-query/listing-query';
import type { SizeKind } from '@repo/core/types/product';
import type { FinderAudience } from '@repo/core/content/blocks';

export type { FinderAudience };

export type Locale = 'es';

/** Destino interno de un enlace. La URL pública la calcula el enrutado de la web (i18n/routing.ts). */
export type Href =
  | { kind: 'home' }
  /** Ruta que resuelve [...path]: catálogo (hubs, filtros fijos, secciones) y páginas de servicio. */
  | { kind: 'path'; path: string[] }
  | { kind: 'content'; slug: string }
  | { kind: 'contentIndex' }
  | { kind: 'product'; slug: string }
  | { kind: 'bootFinder' };

export type NavLink = { label: string; href: Href };

export type Crumb = { label: string; href: Href };

/** Foto de banco (apps/web/src/assets/photos), por su clave. */
export type PhotoKey =
  'unsplash-101' | 'unsplash-102' | 'unsplash-103' | 'unsplash-120' | 'unsplash-125';

/**
 * Nombre del tipo de producto en los textos del listado ("24 botas", "Todos los balones"): el género
 * gramatical elige el artículo (castellano: masculino "los", femenino "las").
 */
export type ProductNoun = { singular: string; plural: string; gender: 'masculine' | 'feminine' };

/**
 * Foto de producto (feed o Amazon; se pinta con `fill`, sin recortar). Las medidas, si la tienda las da:
 * Amazon (SiteStripe) no las da y la hoja solo trae la dirección.
 */
export type ProductImage = { src: string; alt: string; width?: number; height?: number };

/** Precio de un producto en listas (de `product_price_summary`, ya con la regla aplicada). */
export type SummaryPrice =
  | {
      kind: 'from';
      fromCents: number;
      /** Estado del precio "desde": solo `checked` o `may_have_changed` cuentan. */
      status: Extract<PriceStatus, 'checked' | 'may_have_changed'>;
      checkedAt: string;
    }
  /** Sin cifra (Amazon sin API): "Precio: consúltalo en Amazon". Fuera de filtros y orden por precio. */
  | { kind: 'amazon' }
  /** Ninguna oferta que cuente. */
  | { kind: 'none' };

export type ProductSummary = {
  id: string;
  slug: string;
  name: string;
  /** Motivo editorial corto ("Para césped artificial y sin cordones: se pone sola."). */
  reason: string | null;
  /** Tipo en mayúsculas pequeñas para el hueco sin foto ("Botas"). */
  typeLabel: string;
  /** Tipo de producto (`product_types.id`): solo se comparan productos del mismo tipo (CLAUDE.md). */
  typeId: string;
  sizeKind: SizeKind;
  /** Etiquetas de atributo que se muestran ("Césped artificial (AG)"). */
  tags: string[];
  image: ProductImage | null;
  price: SummaryPrice;
  /**
   * Valores por clave de filtro (para filtrar en el listado): atributos, tallas que tienen las
   * tiendas (`size`) y tramos de precio que cumple el "desde" válido (`maxPrice`: "30", "50"…; sin
   * precio válido, ninguno). Los calcula la fuente; el listado solo los compara.
   */
  filterValues: Record<string, string[]>;
  /** Datos de ejemplo: se marcan con la etiqueta "Ejemplo" y nunca muestran una cifra. */
  isExample: boolean;
};

export type CollectionLinkData = {
  title: string;
  description: string;
  href: Href;
  /** Foto prevista mientras no hay foto ("Foto prevista: …"). */
  photoDescription: string | null;
};

export type FilterOption = { value: string; label: string; count: number };

export type FilterGroup = {
  key: string;
  /** Nombre del parámetro en la URL (en el idioma de la web: `superficie`), que proxy.ts marca noindex. */
  param: string;
  label: string;
  /** Texto entre paréntesis junto al nombre del grupo ("solo si la tienda nos la da"). */
  labelNote?: string;
  /** checkbox: varias a la vez; radio: una (precio máximo); size: tallas en píldora, varias a la vez. */
  control: 'checkbox' | 'radio' | 'size';
  options: FilterOption[];
  /** Nota bajo el grupo ("Las botas sin precio…"). */
  note?: string;
  noteLink?: NavLink;
};

export type FaqItem = { question: string; answer: string };

export type ShortAnswerData = { text: string; whatToLookAt: string[] };

export type SeoData = {
  title: string;
  description: string;
  /** noindex calculado por `page_indexability` (03 §7.3); aquí ya resuelto. */
  noindex: boolean;
};

/** Grupo de enlaces con rótulo ("Por campo": Césped natural, Césped artificial…). */
export type NavGroup = { label: string; links: NavLink[] };

/**
 * Entrada del menú principal (08-ui, "Navegación y listado", 1 A): botón que abre el panel del
 * megamenú (foto de la categoría y subcategorías agrupadas por tipo), o enlace simple sin panel
 * (Guías). Los enlaces son páginas del plan SEO (03 §3); las de prioridad 2 solo entran cuando se
 * publican.
 */
export type NavMenuItem = {
  label: string;
  href: Href;
  panel: {
    /** Nombre de la categoría sobre la foto ("Botas de fútbol"). */
    title: string;
    /** "Ver todas las botas" → hub; null si la entrada no tiene una sola página (Entrenador y árbitro). */
    all: NavLink | null;
    photo: PhotoKey | null;
    /** Foto prevista mientras no hay foto de banco ("Foto prevista: …"). */
    photoDescription: string;
    groups: NavGroup[];
  } | null;
};

/**
 * Subcategorías de un listado (08-ui 2 A): columna a la izquierda en escritorio y fila de enlaces
 * bajo el H1 en el móvil (solo los `rowGroupCount` primeros grupos).
 */
export type SubcategoryNav = {
  /** Encabezado de la columna ("Botas de fútbol"). */
  title: string;
  /** Nombre de la fila del móvil para el lector de pantalla ("Más botas de fútbol"). */
  rowLabel: string;
  /** "Todas las botas de fútbol" (columna) y "Todas las botas" (fila). */
  all: NavLink & { shortLabel: string };
  groups: NavGroup[];
  rowGroupCount: number;
};

export type NavigationData = {
  menu: NavMenuItem[];
  footerColumns: { title: string; links: NavLink[] }[];
};

export type HomePageData = {
  pageId: string;
  seo: SeoData;
  /** H1 de SEO, como antetítulo (03 §3.1). */
  h1: string;
  /** Título comercial (06 §3.4), en un <p class="display">. */
  commercialTitle: string;
  intro: string;
  heroPhoto: PhotoKey;
  entryLinks: CollectionLinkData[];
  season: {
    title: string;
    text: string;
    ctaLabel: string;
    href: Href;
    photo: PhotoKey;
  } | null;
  productTypes: CollectionLinkData[];
  ideas: CollectionLinkData[];
  selection: ProductSummary[];
  budget: CollectionLinkData[];
  /** Bloque negro hacia el asistente "Encuentra tu bota" (ronda 14; textos de messages, Home). */
  finderCta: boolean;
  howWeChoose: {
    title: string;
    text: string;
    textIsExample: boolean;
    linkLabel: string;
    href: Href;
    photo: PhotoKey;
  };
  /** Preguntas frecuentes de la portada (03 §14.6), después de "Cómo comparamos…". */
  faqTitle: string;
  faq: FaqItem[];
  faqIsExample: boolean;
};

export type CatalogPageData = {
  pageId: string;
  /**
   * hub y subcategory: catálogo (`/botas-de-futbol/`); collection: lista de contenido en `/guias/`
   * ("por menos de 30 €", "las mejores…") con la misma plantilla del listado (08-ui §7.4: "todas las
   * categorías y colecciones"); entry: página de entrada de la portada (`/para-ninos-y-ninas/`).
   */
  kind: Extract<PageKind, 'hub' | 'subcategory' | 'collection'> | 'entry';
  path: string[];
  /** Destino canónico si no es la ruta de catálogo (`collection`: `/guias/{slug}/`). */
  href?: Href;
  seo: SeoData;
  h1: string;
  breadcrumbs: Crumb[];
  /** Nombre del tipo para los textos del listado ("24 botas", "Ver más botas"). */
  productNoun: ProductNoun;
  /** Primera página del listado (como mucho LISTING_PAGE_SIZE, en orden editorial). */
  products: ProductSummary[];
  /** Productos de la categoría sin filtros. Si pasa de `products.length`, el resto se pide a la dirección de resultados. */
  productCount: number;
  filters: FilterGroup[];
  /**
   * Bloque negro "¿No sabes cuál elegir?" hacia el asistente (botas y páginas de entrada); a quién habla
   * su texto (familia: "Encuentra su bota"; jugador: "Encuentra tu bota"). null: sin bloque.
   */
  finderCta: FinderAudience | null;
  shortAnswer: ShortAnswerData | null;
  shortAnswerIsExample: boolean;
  dateModified: string;
  related: CollectionLinkData[];
  faq: FaqItem[];
  faqIsExample: boolean;
  /** Subcategorías hermanas (08-ui 2 A); null si la categoría no tiene. */
  subcategories: SubcategoryNav | null;
};

export type OfferView = {
  id: string;
  storeName: string;
  isAmazon: boolean;
  priceCents: number | null;
  status: PriceStatus;
  availability: OfferAvailability;
  checkedAt: string | null;
  isExample: boolean;
  /** Tallas que la tienda dice tener en esta oferta; null si no nos lo dice. */
  sizes: string[] | null;
};

/** Talla del producto en "Elegir talla": `available` si alguna oferta disponible la tiene. */
export type ProductSize = { label: string; available: boolean };

/** Vista "No sé su talla" del drawer de talla (pasos aprobados por el equipo y la guía completa). */
export type SizeGuideData = { steps: string[]; link: NavLink | null; isExample: boolean };

export type ProductFact = { label: string; value: string; sourceUrl: string | null };

export type ProductPageData = {
  pageId: string;
  /** Id del producto (el mismo que ProductSummary.id: "Mi lista" lo comparte con las filas). */
  productId: string;
  slug: string;
  name: string;
  brandName: string | null;
  isExample: boolean;
  typeLabel: string;
  sizeKind: SizeKind;
  tags: string[];
  seo: SeoData;
  breadcrumbs: Crumb[];
  images: ProductImage[];
  shortAnswer: string | null;
  /** Precio "desde" y número de tiendas que cuentan (vista `offer_price_status`, en vivo). */
  fromCents: number | null;
  countedStores: number;
  offers: OfferView[];
  /**
   * Tallas que tienen las tiendas, en orden (vacío si ninguna nos lo dice: "Comprueba la talla en
   * la tienda"). Solo se usan si `sizeKind` no es `not_needed`.
   */
  sizes: ProductSize[];
  sizeGuide: SizeGuideData | null;
  forWhom: { yes: string[]; no: string[] } | null;
  facts: ProductFact[];
  versions: ProductSummary[];
  alternatives: ProductSummary[];
  alsoIn: NavLink[];
  dateModified: string;
};

/** Resultado de un listado con filtros, orden y tanda (dirección de resultados). */
export type CatalogListingResult = ListingResult<ProductSummary>;

export type RedirectResult = { toPath: string; statusCode: 301 | 308 | 410 };

/**
 * Precio de una columna del comparador (08-ui "Comparador", boceto 7), ya con la regla aplicada:
 * - `from`: "Desde X €" con la tienda más barata que cuenta y su oferta (salida /ir/{oferta}/).
 * - `amazon`: solo Amazon sin API: "Precio: consúltalo en Amazon" + "Ver en Amazon".
 * - `soldOut`: agotado en todas las tiendas: "Agotado" + "Ver alternativas" (a la ficha).
 * - `unchecked`: ninguna oferta comprobada en 7 días (usuario, 08-12-2026, pregunta 3 A): "Sin precio
 *   comprobado" + "Todas las tiendas".
 */
export type ComparePrice =
  | {
      kind: 'from';
      fromCents: number;
      status: Extract<PriceStatus, 'checked' | 'may_have_changed'>;
      checkedAt: string;
      offerId: string;
      storeName: string;
    }
  | { kind: 'amazon'; offerId: string }
  | { kind: 'soldOut' }
  | { kind: 'unchecked' };

/** Atributo comparable del tipo (`attribute_definitions.comparable`), en su `sort_order`. */
export type CompareAttribute = { key: string; label: string };

export type CompareProduct = {
  product: ProductSummary;
  price: ComparePrice;
  /** Valor visible por clave de atributo ("Césped artificial (AG)"); null = "Sin dato". */
  values: Record<string, string | null>;
};

/**
 * Comparador (`/comparar/?ids=…`): hasta 3 productos del mismo tipo, el del primer id válido. Los ids
 * de otro tipo van a `otherType` (aviso con enlace a su ficha) y los que no existen cuentan en
 * `missingCount` ("1 producto ya no está disponible.").
 */
export type ComparePageData = {
  typeId: string;
  /** Tipo en plural para el H1 y los textos ("Comparar botas"; `name_plural`). */
  plural: string;
  /** Migas sin la página actual: Inicio y el hub del tipo (la web añade "Comparar"). */
  breadcrumbs: Crumb[];
  /** Listado del tipo para "Añadir más" cuando no se sabe de qué lista se venía (08-ui 1 A). */
  listHref: Href;
  attributes: CompareAttribute[];
  products: CompareProduct[];
  otherType: NavLink[];
  missingCount: number;
  isExample: boolean;
};

// --- Contenido (`/guias/`), páginas de servicio, asistente y sitemap (ronda 6, 12-12-2026) ---------

/** Párrafo o lista de una sección de guía. `isExample`: borrador pendiente de aprobación (CLAUDE.md). */
export type GuideSection = {
  /** Ancla del índice "En esta guía". */
  id: string;
  title: string;
  paragraphs: string[];
  /** Enlace al final de la sección ("Ver balones de fútbol sala"). */
  link: NavLink | null;
  isExample: boolean;
};

/**
 * Tabla de una guía (08-ui §7.3 TablaGuia). Sin fuente aprobada (`sourced: false`), las celdas dicen
 * "Pendiente" y la tabla lleva su nota; el boceto 6 enseña así la de talla de balón.
 */
export type GuideTable = {
  id: string;
  title: string;
  caption: string;
  columns: string[];
  rows: { header: string; cells: string[] }[];
  note: string | null;
  isExample: boolean;
};

/** Guía editorial (boceto 6, 08-ui §2.6) y páginas de servicio con la misma forma ("Cómo elegimos"). */
export type GuidePageData = {
  pageId: string;
  kind: 'guide' | 'static';
  /** Destino canónico (`/guias/{slug}/` o `/como-elegimos/`). */
  href: Href;
  seo: SeoData;
  h1: string;
  /** Migas temáticas (03 §7.1.2), con la página actual al final. */
  breadcrumbs: Crumb[];
  datePublished: string;
  dateModified: string;
  shortAnswer: string | null;
  shortAnswerIsExample: boolean;
  table: GuideTable | null;
  sections: GuideSection[];
  faq: FaqItem[];
  faqIsExample: boolean;
  /** Lateral de escritorio: foto (o foto prevista) y el botón hacia los productos. */
  aside: { photo: PhotoKey | null; photoDescription: string; cta: NavLink } | null;
  /** Colecciones en bloque negro ("Balones por talla"). */
  collections: { title: string; items: CollectionLinkData[] } | null;
  /** Productos recomendados en carrusel ("Balones que recomendamos"). */
  products: { title: string; items: ProductSummary[] } | null;
  /** Bloque negro hacia el asistente (guía de primeras botas; ronda 14). null: sin bloque. */
  finderCta: FinderAudience | null;
};

/** Tramo de precio de regalos (02-ux F2: hasta 10, 10-20, 20-40, 40-70 y más de 70 €). */
export type GiftTier = { value: string; label: string };

/** Grupo de ideas por tipo ("Para jugar en casa"), en carrusel. */
export type GiftSection = {
  id: string;
  title: string;
  /** Nota bajo el carrusel ("Los personalizados suelen tardar más…"). */
  note: string | null;
  products: ProductSummary[];
};

/**
 * Regalos (boceto 4, 08-ui §2.4 y "Regalos: menos ruido"): `filterValues.giftTier` de cada producto
 * dice en qué tramos entra su "desde" válido (Amazon sin cifra, en ninguno).
 */
export type GiftPageData = {
  pageId: string;
  kind: 'gift';
  slug: string;
  seo: SeoData;
  h1: string;
  breadcrumbs: Crumb[];
  photo: PhotoKey | null;
  tiers: GiftTier[];
  /** "Si no sabes cuál elegir": las ideas seguras que el equipo pone primero. */
  featured: ProductSummary[];
  sections: GiftSection[];
  /**
   * Ruleta (CLAUDE.md): ids de las ideas seguras aprobadas por el equipo para esta edad o persona. Solo
   * se muestra con más de 6 en el tramo elegido.
   */
  rouletteIds: string[];
  /** Para quién en la línea de la ruleta ("para 11 y 12 años"). */
  rouletteAudience: string;
  /** Enlace de "Si no sabes su talla". */
  sizeGuide: NavLink | null;
  others: CollectionLinkData[];
  faq: FaqItem[];
  faqIsExample: boolean;
  dateModified: string;
};

export type ContentPageData = GuidePageData | GiftPageData | CatalogPageData;

/** Índice `/guias/`: grupos de enlaces a todo el contenido publicado. */
export type ContentIndexData = {
  seo: SeoData;
  h1: string;
  breadcrumbs: Crumb[];
  groups: { title: string; links: NavLink[] }[];
};

/** Producto candidato del asistente, con los atributos que filtran (02-ux F5). */
export type BootFinderProduct = ProductSummary & {
  /** `boots` o `futsal` (pista o pabellón: zapatillas de fútbol sala). */
  family: 'boots' | 'futsal';
};

export type BootFinderData = {
  seo: SeoData;
  h1: string;
  breadcrumbs: Crumb[];
  photo: PhotoKey | null;
  /** Candidatos en el orden editorial (el primero, el que más recomendamos). */
  products: BootFinderProduct[];
  /** Categoría de cada tipo de campo, para "Ver la categoría con tu tipo de campo" (E7). */
  surfaceLinks: Record<string, Href>;
};

/** Entrada del sitemap (03 §7.8): solo URL indexables y canónicas. */
export type SitemapEntry = {
  href: Href;
  section: 'catalog' | 'content' | 'product';
  lastModified: string;
  noindex: boolean;
};

/**
 * Cobertura de precios (usuario, 14-12-2026, opción A): sin ningún precio válido en la web (regla
 * única de CLAUDE.md: comprobado en los últimos 7 días), se ocultan solas todas las piezas que
 * dependen del precio. Sale de los datos, no de una bandera: vuelven en cuanto haya precios válidos.
 */
export type PriceCoverage = {
  /** ¿Hay al menos un producto publicado con "desde" válido? */
  hasValidPrices: boolean;
  /**
   * Páginas de contenido que solo tienen sentido con precios ("por menos de 30 €", "baratas"): sin
   * precios válidos no se publican, no se enlazan ni entran en el sitemap.
   */
  priceOnlySlugs: string[];
};

/** Resultado de página o guía del buscador (02-ux F6). */
export type SearchHit = { title: string; description: string; href: Href };

/** Lo que pinta `/buscar/?q=` y las sugerencias de la cabecera (02-ux F6 y E4; ronda 7). */
export type SearchResults = {
  /** Forma principal del sinónimo usado ("zapatillas de fútbol sala"), o null. */
  synonym: string | null;
  /** Búsqueda corregida ("espinilleras"), o null. */
  correction: string | null;
  /** Página destacada: una colección o categoría que coincide con todo lo buscado. */
  featured: SearchHit | null;
  /** Páginas (colecciones y categorías) que coinciden, para las sugerencias. */
  pages: SearchHit[];
  products: ProductSummary[];
  guides: SearchHit[];
  /** Sin resultados (E4): "Mira en", hasta 3 categorías relacionadas por palabras. */
  related: SearchHit[];
  /** Sin resultados tras "Buscar solo «…»": la corrección que sí tendría resultados. */
  didYouMean: string | null;
};

/** Búsquedas populares (las define el equipo; hoy, lista de ejemplo marcada). */
export type SearchSettings = {
  popular: string[];
  isExample: boolean;
  /** "Accesos" del buscador abierto (02 F6: Regalos; "Más vendidos" no sale sin fuente válida). */
  shortcuts: NavLink[];
};
