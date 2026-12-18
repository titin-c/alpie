import type { Locale, ProductNoun } from '../catalog-types';

/**
 * Textos de sistema que la fuente Supabase añade a los datos (los mismos que ya dicen los datos de
 * ejemplo): miga de Inicio, filtros de precio y talla, description de una ficha sin texto propio. Los
 * textos editoriales vienen de la base (revisiones aprobadas); estos no son de marca. Uno por idioma,
 * como messages/*.json de las apps (al abrir otro idioma se añade aquí).
 */
const article = (noun: ProductNoun, capital = false) => {
  const a = noun.gender === 'masculine' ? 'los' : 'las';
  return capital ? a[0]!.toUpperCase() + a.slice(1) : a;
};

const es = {
  home: 'Inicio',
  guides: 'Guías',
  bootFinder: 'Encuentra tu bota',
  maxPrice: 'Precio máximo',
  upTo: (euros: string) => `Hasta ${euros} €`,
  priceNote: (noun: ProductNoun) =>
    `${article(noun, true)} ${noun.plural} sin precio en nuestra web (por ejemplo, ${article(noun)} de Amazon) no aparecen al filtrar por precio.`,
  size: 'Talla',
  sizeNote: 'solo si la tienda nos la da',
  allOf: (noun: ProductNoun) =>
    `${noun.gender === 'masculine' ? 'Todos' : 'Todas'} ${article(noun)} ${noun.plural}`,
  more: (title: string) => `Más ${title.toLocaleLowerCase('es')}`,
  moreEntry: (title: string) => `Más: ${title.toLocaleLowerCase('es')}`,
  everything: 'Todo',
  yes: 'Sí',
  no: 'No',
  productDescription: (name: string) =>
    `${name}: compara el precio en varias tiendas, con fecha y hora de comprobación.`,
  items: { singular: 'producto', plural: 'productos', gender: 'masculine' } as ProductNoun,
};

export type SourceTexts = typeof es;

export const sourceTexts = (locale: Locale): SourceTexts => ({ es })[locale];
