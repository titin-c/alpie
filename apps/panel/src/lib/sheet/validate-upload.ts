/**
 * Comprobación del archivo de "Subir hoja" antes de leerlo: tipo por la extensión Y por el contenido
 * (un .xlsx es un ZIP: empieza por "PK\x03\x04"; un CSV es texto, sin bytes nulos) y tamaño máximo.
 * El límite es el de la tabla sheet_uploads (4 MB); una hoja de miles de productos ocupa mucho menos.
 */
export const SHEET_MAX_BYTES = 4 * 1024 * 1024;
export const SHEET_NAME_MAX = 200;

export type UploadError = 'missing' | 'empty' | 'too_large' | 'bad_type';

export function validateUpload(
  file: { name: string; size: number },
  bytes: Uint8Array,
): UploadError | null {
  if (!file.name) return 'missing';
  if (file.size === 0 || bytes.length === 0) return 'empty';
  if (file.size > SHEET_MAX_BYTES || bytes.length > SHEET_MAX_BYTES) return 'too_large';
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.xlsx')) {
    const zip = bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
    return zip ? null : 'bad_type';
  }
  if (lower.endsWith('.csv')) {
    return bytes.subarray(0, 8192).includes(0) ? 'bad_type' : null;
  }
  return 'bad_type';
}

/** Nombre para guardar y mostrar: sin carpetas ni caracteres de control, y no muy largo. */
export function cleanFileName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? '';
  // eslint-disable-next-line no-control-regex
  const clean = base.replace(/[\u0000-\u001f\u007f]/g, '').trim();
  return clean.slice(-SHEET_NAME_MAX) || 'hoja';
}
