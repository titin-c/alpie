/** Tipo de página (09-architecture §6.3). */
export type PageKind =
  | 'home'
  | 'hub'
  | 'subcategory'
  | 'brand'
  | 'deals'
  | 'bestsellers'
  | 'collection'
  | 'gift'
  | 'player'
  | 'guide'
  | 'static'
  | 'product';

/** Sección de la web; la genera la base de datos desde el tipo (`pages.section`). */
export type PageSection = 'catalog' | 'content' | 'product' | 'static';
