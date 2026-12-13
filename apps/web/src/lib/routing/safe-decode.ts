/**
 * Decodifica un segmento de ruta; null si la codificación está rota (`%E0%A4%A`). Así una ruta mal
 * formada da 404 y no 500 (13-security B-1): ni ensucia el registro de errores ni Google ve un 500.
 */
export function safeDecode(segment: string): string | null {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}

/** Todos los segmentos decodificados, o null si alguno está roto. */
export function safeDecodeAll(segments: readonly string[]): string[] | null {
  const out = segments.map(safeDecode);
  return out.every((s): s is string => s !== null) ? out : null;
}
