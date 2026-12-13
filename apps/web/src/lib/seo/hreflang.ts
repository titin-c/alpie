/**
 * hreflang (03 §7.5; 15-seo M9): enlaces alternativos de una página a partir de sus traducciones
 * (page_translations), solo con las publicadas y revisadas. Con un solo idioma no se emite nada (lo
 * correcto con la web solo en castellano); al abrir /ca/, /gl/ o /eu/ se pasa el resultado a
 * `alternates.languages` en buildMetadata. Castellano = x-default (raíz sin prefijo).
 */

export type TranslationLink = {
  locale: string;
  /** URL absoluta y canónica de esa traducción. */
  url: string;
  published: boolean;
};

/** Código hreflang de cada idioma de la web (es-ES, ca-ES, gl-ES, eu-ES; 03 §7.4). */
const HREFLANG: Record<string, string> = { es: 'es-ES', ca: 'ca-ES', gl: 'gl-ES', eu: 'eu-ES' };
const DEFAULT_LOCALE = 'es';

export function hreflangAlternates(
  translations: readonly TranslationLink[],
): Record<string, string> | undefined {
  const published = translations.filter((t) => t.published && HREFLANG[t.locale]);
  if (published.length < 2) return undefined;
  const languages: Record<string, string> = {};
  for (const t of published) languages[HREFLANG[t.locale]!] = t.url;
  const fallback = published.find((t) => t.locale === DEFAULT_LOCALE);
  if (fallback) languages['x-default'] = fallback.url;
  return languages;
}
