/**
 * Saneado de los textos que se escriben en el panel (y que escribirá el agente) antes de guardarlos en
 * una revisión (ronda 12). El contenido es siempre texto plano dentro de bloques estructurados: nada
 * de HTML libre. La web lo pinta como texto (React lo escapa), así que esto no es la única defensa:
 * es lo que evita guardar marcas que no se verían o que alguien podría pegar desde otra web. La base
 * de datos rechaza además cualquier etiqueta HTML en `content_revisions` (migración 20261218000200).
 */

/** Largos máximos por tipo de campo (lo que cabe en la web sin romper la composición). */
export const TEXT_LIMITS = {
  keyword: 120,
  h1: 120,
  title: 120,
  description: 320,
  label: 120,
  shortText: 600,
  text: 2000,
  paragraph: 3000,
  question: 300,
  answer: 2000,
} as const;
export type TextLimit = keyof typeof TEXT_LIMITS;

/** Etiqueta o comentario HTML (`<b>`, `</p>`, `<!-- -->`, `<?xml`). "menos de <30" no lo es. */
export const HTML_TAG = /<\s*\/?\s*[a-z!?][^>]*>/gi;
// Lo que queda que podría leerse como el principio de una etiqueta ("a<b"): el mismo patrón que
// rechaza la base de datos.
const TAG_START = /<(?=\s*\/?\s*[a-z!?])/gi;
// Controles invisibles (salvo salto de línea y tabulador) y caracteres de dirección del texto.
const CONTROL =
  // eslint-disable-next-line no-control-regex
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

/**
 * Texto limpio: sin etiquetas HTML ni caracteres de control, espacios normalizados y cortado al
 * máximo de su tipo. `multiline` conserva los saltos de línea (como mucho una línea en blanco seguida).
 */
export function sanitizeText(
  value: unknown,
  limit: TextLimit,
  { multiline = false }: { multiline?: boolean } = {},
): string {
  if (typeof value !== 'string') return '';
  let text = value.normalize('NFC').replace(/\r\n?/g, '\n').replace(CONTROL, '');
  text = text.replace(HTML_TAG, '').replace(TAG_START, '‹');
  text = text.replace(/\t/g, ' ');
  text = multiline
    ? text
        .split('\n')
        .map((line) => line.replace(/ {2,}/g, ' ').trim())
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim()
    : text.replace(/\s+/g, ' ').trim();
  return [...text].slice(0, TEXT_LIMITS[limit]).join('').trim();
}

/** Lista de líneas no vacías ("Qué mirar", pasos…): una por línea del campo. */
export function sanitizeLines(value: unknown, limit: TextLimit, max = 20): string[] {
  if (typeof value !== 'string') return [];
  return value
    .split(/\r?\n/)
    .map((line) => sanitizeText(line, limit))
    .filter(Boolean)
    .slice(0, max);
}

/** Párrafos: separados por una línea en blanco; los saltos sueltos se juntan en un espacio. */
export function sanitizeParagraphs(value: unknown, max = 30): string[] {
  if (typeof value !== 'string') return [];
  return value
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((p) => sanitizeText(p, 'paragraph'))
    .filter(Boolean)
    .slice(0, max);
}

/** ¿Hay alguna etiqueta HTML en este valor (texto o JSON)? */
export const hasHtml = (value: string) => new RegExp(TAG_START.source, 'i').test(value);
