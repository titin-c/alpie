import { describe, expect, it } from 'vitest';
import { readCsv, readTable, readXlsx } from './read-table';
import { templateRows } from './template';
import { writeCsv, writeXlsx } from './write-xlsx';

describe('readCsv', () => {
  it('comas o punto y coma, comillas y saltos de línea dentro de comillas', () => {
    expect(readCsv('a,b\n1,"x, y"\n')).toEqual([
      ['a', 'b'],
      ['1', 'x, y'],
    ]);
    expect(readCsv('﻿a;b\r\n"dice ""hola""";"dos\nlíneas"')).toEqual([
      ['a', 'b'],
      ['dice "hola"', 'dos\nlíneas'],
    ]);
  });
  it('CSV de Excel en Windows (Windows-1252) también se lee', () => {
    const bytes = new Uint8Array([
      0x6e, 0x6f, 0x6d, 0x62, 0x72, 0x65, 0x0a, 0x62, 0x61, 0x6c, 0xf3, 0x6e,
    ]);
    expect(readTable('hoja.csv', bytes)).toEqual([['nombre'], ['balón']]);
  });
});

describe('readXlsx', () => {
  it('lee de vuelta la plantilla escrita (textos, tildes y celdas vacías)', () => {
    const rows = templateRows();
    const read = readXlsx(writeXlsx(rows));
    expect(read[0]).toEqual(rows[0]);
    expect(read[1]![2]).toBe(rows[1]![2]);
    expect(read[1]![7]).toBe('');
  });
  it('rechaza lo que no es un Excel', () => {
    expect(() => readXlsx(new Uint8Array([1, 2, 3]))).toThrow(/Excel/);
    expect(() => readTable('hoja.ods', new Uint8Array())).toThrow(/xlsx|csv/);
  });
  it('la plantilla CSV se lee igual que la de Excel', () => {
    const rows = templateRows();
    const csv = readCsv(writeCsv(rows));
    expect(csv.slice(0, rows.length)).toEqual(rows);
  });
});
