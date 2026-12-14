/**
 * Comprobación de cada fila de la hoja, sin base de datos: campos obligatorios, formatos, reglas de
 * Amazon y precio con su fecha. Nunca inventa datos: lo que falta queda vacío. Lo que necesita la base
 * (tipo, categorías, atributos, tienda dada de alta) lo comprueba load-sheet.ts.
 */
import { productTitle, longTitleLength } from '@repo/core/content/title';
import { isAmazonImageUrl, isAmazonLink, isAsin } from '@repo/core/security/amazon';
import {
  ATTRIBUTE_PREFIX,
  COLUMNS,
  EXAMPLE_ROW_MARK,
  normalizeHeader,
  normalizeValue,
  type ColumnKey,
} from './columns';
import type { Table } from './read-table';

export type Availability = 'in_stock' | 'out_of_stock' | 'unknown';

export type ParsedRow = {
  /** Número de fila en la hoja (la 1 es la de los nombres de columna). */
  line: number;
  storeName: string;
  isAmazon: boolean;
  ref: string;
  name: string;
  brand: string | null;
  model: string | null;
  type: string;
  categories: string[];
  collections: string[];
  imageUrl: string | null;
  link: string | null;
  ean: string | null;
  availability: Availability;
  priceCents: number | null;
  checkedAt: string | null;
  source: string | null;
  /** Columnas `atr_{clave}` presentes: lista de valores, o vacía si la celda está vacía (se borra). */
  attributes: Record<string, string[]>;
  /** Texto valorativo en el nombre ("el mejor…"): la fila va a la cola de revisión (CLAUDE.md). */
  evaluative: boolean;
  errors: string[];
  warnings: string[];
};

export type ParseOptions = {
  /** Etiqueta de afiliado de Amazon (variable AMAZON_ASSOCIATE_TAG). Sin ella, no se crean enlaces. */
  amazonTag: string | null;
  /** Marca del sitio, para avisar de titles de más de 60 caracteres (usuario, 14-12-2026, 2 A). */
  brandName: string;
  /** Ahora (para rechazar fechas de comprobación en el futuro). */
  now?: Date;
};

export type ParseResult = { rows: ParsedRow[]; fatal: string[] };

const EVALUATIVE =
  /(^|[^\p{L}])(el mejor|la mejor|los mejores|las mejores|top|n[º°o]\.?\s?1|n[uú]mero 1|incre[ií]ble|imprescindible|perfect[oa]s?)(?=$|[^\p{L}])/iu;

/** Euros escritos a mano ("24,99", "1.234,50 €", "24.99") o número de Excel → céntimos. */
export function parseEuros(raw: string): number | null {
  const text = raw.replace(/€|eur(os)?/gi, '').replace(/\s/g, '');
  let normalized: string;
  if (/^\d{1,3}(\.\d{3})*,\d{1,2}$/.test(text))
    normalized = text.replace(/\./g, '').replace(',', '.');
  else if (/^\d+,\d{1,2}$/.test(text)) normalized = text.replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(text)) normalized = text.replace(/\./g, '');
  else if (/^\d+(\.\d+)?$/.test(text)) normalized = text;
  else return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? Math.round(value * 100) : null;
}

/** Desfase de Madrid respecto a UTC en un instante (minutos), con el horario de verano. */
function madridOffsetMinutes(utc: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Madrid',
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(utc);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'));
  return Math.round((asUtc - utc.getTime()) / 60_000);
}

/** Hora de Madrid (sin zona) → instante UTC. */
function fromMadrid(y: number, m: number, d: number, h: number, min: number, s: number): Date {
  const guess = new Date(Date.UTC(y, m - 1, d, h, min, s));
  const offset = madridOffsetMinutes(
    new Date(guess.getTime() - madridOffsetMinutes(guess) * 60_000),
  );
  return new Date(guess.getTime() - offset * 60_000);
}

/**
 * Fecha y hora de comprobación: "14/12/2026 10:30", "2026-12-14 10:30", ISO con zona o número de serie
 * de Excel. Sin zona, es hora de Madrid. Sin hora, no vale (la regla de precio necesita la hora).
 */
export function parseCheckedAt(raw: string): Date | null {
  const text = raw.trim();
  let m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(text);
  if (m)
    return valid(fromMadrid(+m[3]!, +m[2]!, +m[1]!, +m[4]!, +m[5]!, +(m[6] ?? 0)), +m[2]!, +m[1]!);
  m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/.exec(text);
  if (m)
    return valid(fromMadrid(+m[1]!, +m[2]!, +m[3]!, +m[4]!, +m[5]!, +(m[6] ?? 0)), +m[2]!, +m[3]!);
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.test(text)) {
    const date = new Date(text);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  // Excel: días desde el 30-12-1899, con la hora como fracción. Solo con hora (fracción > 0).
  if (/^\d+\.\d+$/.test(text)) {
    const serial = Number(text);
    const whole = Math.floor(serial);
    const seconds = Math.round((serial - whole) * 86_400);
    const day = new Date(Date.UTC(1899, 11, 30 + whole));
    return fromMadrid(
      day.getUTCFullYear(),
      day.getUTCMonth() + 1,
      day.getUTCDate(),
      Math.floor(seconds / 3600),
      Math.floor((seconds % 3600) / 60),
      seconds % 60,
    );
  }
  return null;
}

/** Descarta fechas imposibles (31/02): el mes y el día tienen que seguir siendo los escritos. */
function valid(date: Date, month: number, day: number): Date | null {
  if (Number.isNaN(date.getTime())) return null;
  const local = new Date(date.getTime() + madridOffsetMinutes(date) * 60_000);
  return local.getUTCMonth() + 1 === month && local.getUTCDate() === day ? date : null;
}

const AVAILABILITY: Record<string, Availability> = {
  '': 'unknown',
  'en stock': 'in_stock',
  disponible: 'in_stock',
  agotado: 'out_of_stock',
  'no disponible': 'out_of_stock',
};

const splitList = (value: string) =>
  value
    .split(';')
    .map((v) =>
      v
        .trim()
        .replace(/^\/+|\/+$/g, '')
        .toLowerCase(),
    )
    .filter(Boolean);

/** Enlace de Amazon con nuestra etiqueta: el que da la hoja o, si viene vacío, /dp/{ASIN}?tag=. */
function amazonLink(
  given: string,
  asin: string,
  tag: string | null,
  errors: string[],
  warnings: string[],
): string | null {
  if (!given) {
    if (!tag) {
      errors.push(
        'enlace: vacío y sin etiqueta de afiliado de Amazon configurada (variable AMAZON_ASSOCIATE_TAG). Pega el enlace de SiteStripe o pide que se configure la etiqueta.',
      );
      return null;
    }
    return `https://www.amazon.es/dp/${asin}?tag=${encodeURIComponent(tag)}`;
  }
  if (!isAmazonLink(given)) {
    errors.push('enlace: en Amazon tiene que ser un enlace https de amazon.es o amzn.to/amzn.eu.');
    return null;
  }
  const url = new URL(given);
  if (url.hostname.endsWith('amazon.es')) {
    const current = url.searchParams.get('tag');
    if (!current && tag) url.searchParams.set('tag', tag);
    else if (!current) warnings.push('enlace: sin etiqueta de afiliado (tag); el clic no contará.');
    else if (tag && current !== tag)
      warnings.push(`enlace: la etiqueta "${current}" no es la configurada ("${tag}").`);
  }
  return url.toString();
}

/** Lee la tabla (primera fila: nombres de columna) y comprueba cada fila. */
export function parseRows(table: Table, options: ParseOptions): ParseResult {
  const now = options.now ?? new Date();
  const fatal: string[] = [];
  const header = (table[0] ?? []).map((h) => normalizeHeader(h ?? ''));
  const byHeader = new Map(COLUMNS.map((c) => [c.header, c]));
  const index = new Map<ColumnKey, number>();
  const attributeColumns: { key: string; at: number }[] = [];
  header.forEach((h, at) => {
    if (!h) return;
    const spec = byHeader.get(h);
    if (spec) {
      if (index.has(spec.key)) fatal.push(`La columna "${spec.header}" está repetida.`);
      index.set(spec.key, at);
    } else if (h.startsWith(ATTRIBUTE_PREFIX) && h.length > ATTRIBUTE_PREFIX.length) {
      attributeColumns.push({ key: h.slice(ATTRIBUTE_PREFIX.length), at });
    } else {
      fatal.push(`Columna desconocida "${table[0]![at]}" (columna ${at + 1}).`);
    }
  });
  for (const spec of COLUMNS) {
    if (spec.required && !index.has(spec.key)) fatal.push(`Falta la columna "${spec.header}".`);
  }
  if (fatal.length) return { rows: [], fatal };

  const seen = new Map<string, number>();
  const rows: ParsedRow[] = [];
  table.slice(1).forEach((cells, i) => {
    const line = i + 2;
    const get = (key: ColumnKey) => {
      const at = index.get(key);
      return at === undefined ? '' : (cells[at] ?? '').trim();
    };
    if (cells.every((c) => !c || !c.trim())) return; // fila vacía
    const errors: string[] = [];
    const warnings: string[] = [];
    if (cells.some((c) => c?.trim().toUpperCase().startsWith(EXAMPLE_ROW_MARK))) {
      errors.push('fila de ejemplo de la plantilla: bórrala antes de cargar la hoja.');
    }
    for (const spec of COLUMNS) {
      if (spec.required && !get(spec.key)) errors.push(`${spec.header}: obligatorio.`);
    }
    const storeName = get('store');
    const isAmazon = normalizeValue(storeName) === 'amazon';
    let ref = get('ref');
    if (isAmazon) {
      ref = ref.toUpperCase();
      if (ref && !isAsin(ref)) errors.push('asin_o_referencia: un ASIN tiene 10 letras y cifras.');
    }
    const key = `${normalizeValue(storeName)}|${ref}`;
    if (storeName && ref) {
      const first = seen.get(key);
      if (first) errors.push(`asin_o_referencia: repetida (ya está en la fila ${first}).`);
      else seen.set(key, line);
    }

    const name = get('name');
    const evaluative = EVALUATIVE.test(name);
    if (evaluative)
      warnings.push('nombre: lleva una opinión ("el mejor"…); la ficha va a la cola de revisión.');
    const longTitle = name ? longTitleLength(productTitle(name), options.brandName) : null;
    if (longTitle)
      warnings.push(
        `nombre: el title de la ficha tendrá ${longTitle} caracteres con la marca (máximo 60); se acepta, acórtalo si quieres.`,
      );

    const imageRaw = get('imageUrl');
    let imageUrl: string | null = null;
    if (imageRaw) {
      if (isAmazonImageUrl(imageRaw)) imageUrl = imageRaw;
      else if (isAmazon)
        errors.push(
          'imagen_url: tiene que ser la dirección de la imagen de SiteStripe (servida por Amazon).',
        );
      else
        warnings.push(
          'imagen_url: solo se aceptan fotos servidas por Amazon hasta tener el feed de la tienda; se carga sin foto.',
        );
    }

    const linkRaw = get('link');
    let link: string | null = null;
    if (isAmazon) {
      if (ref && isAsin(ref)) link = amazonLink(linkRaw, ref, options.amazonTag, errors, warnings);
    } else if (!linkRaw) {
      errors.push('enlace: obligatorio fuera de Amazon.');
    } else if (!/^https:\/\//.test(linkRaw)) {
      errors.push('enlace: tiene que empezar por https://.');
    } else {
      link = linkRaw;
    }

    const ean = get('ean').replace(/\s/g, '') || null;
    if (ean && !/^\d{8,14}$/.test(ean)) errors.push('ean: de 8 a 14 cifras.');

    const availabilityRaw = normalizeValue(get('availability'));
    const availability = AVAILABILITY[availabilityRaw];
    if (!availability) errors.push('disponibilidad: "en stock", "agotado" o vacía.');

    const priceRaw = get('price');
    const checkedRaw = get('checkedAt');
    let priceCents: number | null = null;
    let checkedAt: string | null = null;
    if (isAmazon && (priceRaw || checkedRaw)) {
      errors.push(
        'precio: en Amazon va vacío (su precio solo puede venir de su API; mientras, "Ver precio en Amazon").',
      );
    } else if (priceRaw || checkedRaw) {
      priceCents = priceRaw ? parseEuros(priceRaw) : null;
      if (priceRaw && (priceCents === null || priceCents <= 0))
        errors.push('precio: escribe los euros, p. ej. 24,99.');
      if (!priceRaw) errors.push('precio: hay fecha de comprobación pero no precio.');
      const date = checkedRaw ? parseCheckedAt(checkedRaw) : null;
      if (!checkedRaw) errors.push('precio_comprobado: obligatoria si hay precio (fecha y hora).');
      else if (!date)
        errors.push('precio_comprobado: escribe fecha y hora, p. ej. 14/12/2026 10:30.');
      else if (date.getTime() > now.getTime() + 5 * 60_000)
        errors.push('precio_comprobado: está en el futuro.');
      else checkedAt = date.toISOString();
    }

    const source = get('source') || null;
    if (source && !/^https?:\/\//.test(source))
      errors.push('fuente_datos: tiene que ser una dirección (https://…).');

    const attributes: Record<string, string[]> = {};
    for (const { key: attr, at } of attributeColumns) {
      attributes[attr] = (cells[at] ?? '')
        .split(';')
        .map((v) => v.trim())
        .filter(Boolean);
    }
    if (Object.values(attributes).some((v) => v.length) && !source)
      warnings.push('fuente_datos: vacía; los atributos que exigen fuente no se guardan.');

    rows.push({
      line,
      storeName,
      isAmazon,
      ref,
      name,
      brand: get('brand') || null,
      model: get('model') || null,
      type: get('type'),
      categories: splitList(get('categories')),
      collections: splitList(get('collections')),
      imageUrl,
      link,
      ean,
      availability: availability ?? 'unknown',
      priceCents,
      checkedAt,
      source,
      attributes,
      evaluative,
      errors,
      warnings,
    });
  });
  return { rows, fatal };
}
