/**
 * Frase clave principal de una página: "una URL = una palabra clave principal" (CLAUDE.md, usuario
 * 08-12-2026). Dos páginas no pueden tener la misma principal; se comparan sin mayúsculas, tildes ni
 * espacios de más ("Botas de fútbol" = "botas de futbol"). La base de datos aplica la misma regla
 * (`private.normalize_keyword`, migración 20261218000200) como red de seguridad.
 */
export function normalizeKeyword(value: string | null | undefined): string {
  return (value ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('es')
    .replace(/\s+/g, ' ')
    .trim();
}

/** ¿El texto contiene la principal? (la principal va en el H1; CLAUDE.md, SEO). */
export function containsKeyword(text: string | null | undefined, keyword: string): boolean {
  const k = normalizeKeyword(keyword);
  return k.length > 0 && normalizeKeyword(text).includes(k);
}
