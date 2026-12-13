/**
 * Resultado de una acción en la URL a la que se vuelve (funciona sin JavaScript): `hecho` (qué se hizo),
 * `asunto`, `cambio` (para "Deshacer") o `error` y `detalle`. Quita los de la acción anterior.
 */
export function withResult(path: string, params: Record<string, string | undefined>): string {
  const url = new URL(path, 'http://panel.local');
  for (const key of ['hecho', 'asunto', 'cambio', 'error', 'detalle', 'abrir'])
    url.searchParams.delete(key);
  for (const [k, v] of Object.entries(params)) if (v) url.searchParams.set(k, v);
  return `${url.pathname}${url.search}`;
}
