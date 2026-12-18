import { describe, expect, it } from 'vitest';
import { SHEET_MAX_BYTES, cleanFileName, validateUpload } from './validate-upload';

const zip = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 1, 2]);
const csv = new TextEncoder().encode('tienda;referencia\nA;1\n');

describe('Subir hoja: tipo y tamaño del archivo', () => {
  it('acepta un Excel (.xlsx, que por dentro es un ZIP) y un CSV de texto', () => {
    expect(validateUpload({ name: 'productos.xlsx', size: zip.length }, zip)).toBeNull();
    expect(validateUpload({ name: 'Productos.CSV', size: csv.length }, csv)).toBeNull();
  });
  it('rechaza otra extensión, o una extensión que no casa con el contenido', () => {
    expect(validateUpload({ name: 'hoja.xls', size: zip.length }, zip)).toBe('bad_type');
    expect(validateUpload({ name: 'hoja.pdf', size: csv.length }, csv)).toBe('bad_type');
    expect(validateUpload({ name: 'hoja.xlsx', size: csv.length }, csv)).toBe('bad_type');
    expect(
      validateUpload({ name: 'hoja.csv', size: zip.length + 2 }, new Uint8Array([65, 0, 66])),
    ).toBe('bad_type');
  });
  it('rechaza el archivo vacío, sin nombre o de más de 4 MB', () => {
    expect(validateUpload({ name: '', size: 0 }, new Uint8Array())).toBe('missing');
    expect(validateUpload({ name: 'a.csv', size: 0 }, new Uint8Array())).toBe('empty');
    expect(validateUpload({ name: 'a.csv', size: SHEET_MAX_BYTES + 1 }, csv)).toBe('too_large');
  });
  it('guarda solo el nombre del archivo, sin carpetas ni caracteres de control', () => {
    expect(cleanFileName('C:\\Users\\x\\hoja.xlsx')).toBe('hoja.xlsx');
    expect(cleanFileName('../../hoja\u0007.csv')).toBe('hoja.csv');
    expect(cleanFileName('')).toBe('hoja');
  });
});
