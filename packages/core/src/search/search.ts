/**
 * Motor del buscador (02-ux F6; ronda 7). Sin dependencias ni base de datos: recibe los documentos
 * (páginas, guías y productos) y la lista de sinónimos, y devuelve qué coincide. Reglas de 02 F6:
 * sinónimos mantenidos por el equipo, tolerancia a faltas y a la ausencia de tildes ("balon"),
 * modelo exacto por encima de coincidencias parciales.
 * Cuando exista la base de datos, la búsqueda de productos irá con `search_vector` (Postgres); estas
 * mismas reglas de normalización, sinónimos y corrección se aplican antes de consultar.
 */

export type SynonymGroup = {
  /** Forma que se busca y que se enseña al usuario ("zapatillas de fútbol sala"). */
  canonical: string;
  /** Otras formas que la gente escribe ("bambas", "futsal"). */
  variants: string[];
};

export type SearchDoc<T = unknown> = {
  id: string;
  /** Texto principal (título o nombre del producto): pesa más. */
  title: string;
  /** Otros textos que también encuentran el documento (marca, tipo, etiquetas). */
  keywords?: string;
  data: T;
};

/** Palabras vacías: no cuentan para encontrar ni para corregir. */
const STOPWORDS = new Set(
  'a al con de del el en la las lo los mi mis para por que se su sus un una unos unas y o e'.split(
    ' ',
  ),
);

/** Minúsculas, sin tildes ni signos; ñ → n (la gente escribe "anos" por "años"). */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Singular aproximado: "balones" → "balon", "botas" → "bota", "regalos" → "regalo". */
export function stem(word: string): string {
  if (/^\d+$/.test(word) || word.length <= 3) return word;
  if (/[nrlzd]es$/.test(word) && word.length > 5) return word.slice(0, -2);
  if (word.endsWith('s')) return word.slice(0, -1);
  return word;
}

/** Palabras que cuentan de un texto (normalizadas, en singular, sin palabras vacías). */
export function tokenize(text: string): string[] {
  return normalize(text)
    .split(' ')
    .filter((w) => w && !STOPWORDS.has(w))
    .map(stem);
}

/** Distancia de edición (Levenshtein), con tope: más allá de `max` devuelve max + 1. */
export function editDistance(a: string, b: string, max = 2): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const value = Math.min(prev[j]! + 1, row[j - 1]! + 1, prev[j - 1]! + cost);
      row.push(value);
      best = Math.min(best, value);
    }
    if (best > max) return max + 1;
    prev = row;
  }
  return prev[b.length]!;
}

/**
 * Sinónimos: si la búsqueda contiene una forma alternativa, se busca por la forma principal.
 * Devuelve el texto que se busca y la forma principal usada (para decírselo al usuario), o null.
 */
export function applySynonyms(query: string, groups: SynonymGroup[]) {
  let text = ` ${normalize(query)} `;
  let used: string | null = null;
  for (const group of groups) {
    const canonical = normalize(group.canonical);
    if (text.includes(` ${canonical} `)) continue;
    // La variante más larga primero ("bambas de futbol" antes que "bambas").
    const variants = [...group.variants].map(normalize).sort((a, b) => b.length - a.length);
    const hit = variants.find((v) => text.includes(` ${v} `));
    if (hit) {
      text = text.replace(` ${hit} `, ` ${canonical} `);
      used = group.canonical;
    }
  }
  return { text: text.trim(), synonym: used };
}

type IndexedDoc<T> = SearchDoc<T> & { titleTokens: string[]; allTokens: Set<string> };

export type SearchIndex<T> = {
  docs: IndexedDoc<T>[];
  /** Palabra en singular → forma como aparece en los textos (para enseñar la corrección). */
  vocabulary: Map<string, string>;
};

export function buildIndex<T>(docs: SearchDoc<T>[]): SearchIndex<T> {
  const vocabulary = new Map<string, string>();
  const indexed = docs.map((doc) => {
    const titleTokens = tokenize(doc.title);
    const allTokens = new Set([...titleTokens, ...tokenize(doc.keywords ?? '')]);
    // Con tildes, para enseñar la corrección como se escribe ("balón", no "balon").
    for (const word of `${doc.title} ${doc.keywords ?? ''}`
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)) {
      const key = stem(normalize(word));
      if (key && !STOPWORDS.has(key) && !vocabulary.has(key)) vocabulary.set(key, word);
    }
    return { ...doc, titleTokens, allTokens };
  });
  return { docs: indexed, vocabulary };
}

/** ¿El documento tiene esta palabra? Exacta, o como principio de palabra (desde 3 letras). */
function tokenScore(doc: IndexedDoc<unknown>, token: string): number {
  if (doc.titleTokens.includes(token)) return 3;
  if (doc.allTokens.has(token)) return 2;
  if (token.length >= 3) {
    for (const t of doc.allTokens) if (t.startsWith(token)) return 1;
  }
  return 0;
}

/** Puntuación del documento si tiene todas las palabras; 0 si le falta alguna. */
export function scoreDoc(doc: IndexedDoc<unknown>, tokens: string[]): number {
  if (tokens.length === 0) return 0;
  let total = 0;
  for (const token of tokens) {
    const s = tokenScore(doc, token);
    if (s === 0) return 0;
    total += s;
  }
  // Coincidencia exacta del título (modelo exacto) por encima; títulos cortos antes que largos.
  if (doc.titleTokens.join(' ') === tokens.join(' ')) total += 10;
  return total - doc.titleTokens.length * 0.01;
}

/** Corrige las palabras que no existen en ningún texto por la más parecida (1 falta; 2 si es larga). */
export function correctTokens<T>(index: SearchIndex<T>, tokens: string[]) {
  let changed = false;
  const corrected = tokens.map((token) => {
    if (/^\d+$/.test(token) || token.length < 4) return token;
    if (index.vocabulary.has(token)) return token;
    if ([...index.vocabulary.keys()].some((w) => w.startsWith(token))) return token;
    const max = token.length >= 7 ? 2 : 1;
    let best: string | null = null;
    let bestDistance = max + 1;
    for (const word of index.vocabulary.keys()) {
      const d = editDistance(token, word, max);
      if (d < bestDistance) {
        best = word;
        bestDistance = d;
      }
    }
    if (best) {
      changed = true;
      return best;
    }
    return token;
  });
  return { tokens: corrected, changed };
}

export type SearchOutcome<T> = {
  /** Forma principal del sinónimo usado ("zapatillas de fútbol sala"), o null. */
  synonym: string | null;
  /** Búsqueda corregida, tal como se enseña ("espinilleras"), o null si no hubo corrección. */
  correction: string | null;
  /** Documentos que tienen todas las palabras, de más a menos puntuación. */
  matches: T[];
};

/**
 * Busca. Primero con lo escrito (más sinónimos); si nada coincide y `exact` es falso, con las faltas
 * corregidas. "Buscar solo «…»" (exact) desactiva la corrección.
 */
export function search<T>(
  index: SearchIndex<T>,
  query: string,
  synonyms: SynonymGroup[],
  { exact = false }: { exact?: boolean } = {},
): SearchOutcome<T> {
  const { text, synonym } = applySynonyms(query, synonyms);
  const tokens = tokenize(text);
  const run = (words: string[]) =>
    index.docs
      .map((doc) => ({ doc, score: scoreDoc(doc, words) }))
      .filter((m) => m.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((m) => m.doc.data);
  const direct = run(tokens);
  if (direct.length > 0 || exact) return { synonym, correction: null, matches: direct };
  const fixed = correctTokens(index, tokens);
  if (!fixed.changed) return { synonym, correction: null, matches: direct };
  const matches = run(fixed.tokens);
  const display = fixed.tokens.map((t) => index.vocabulary.get(t) ?? t).join(' ');
  return { synonym, correction: matches.length > 0 ? display : null, matches };
}

/** Documentos que tienen alguna de las palabras (para "Mira en" cuando no hay resultados). */
export function related<T>(index: SearchIndex<T>, query: string, limit: number): T[] {
  const tokens = tokenize(query);
  return index.docs
    .map((doc) => ({ doc, score: tokens.reduce((s, t) => s + tokenScore(doc, t), 0) }))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((m) => m.doc.data);
}
