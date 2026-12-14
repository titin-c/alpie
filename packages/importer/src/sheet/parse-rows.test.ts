import { describe, expect, it } from 'vitest';
import { parseCheckedAt, parseEuros, parseRows, type ParseOptions } from './parse-rows';
import { templateRows } from './template';

const options: ParseOptions = {
  amazonTag: 'etiqueta-21',
  brandName: 'Marca',
  now: new Date('2026-12-14T12:00:00Z'),
};
const HEADER = [
  'tienda',
  'asin_o_referencia',
  'nombre',
  'tipo',
  'enlace',
  'imagen_url',
  'precio',
  'precio_comprobado',
  'ean',
  'atr_surface',
];
const parse = (...rows: string[][]) => parseRows([HEADER, ...rows], options);

describe('parseRows', () => {
  it('Amazon: ASIN, enlace con la etiqueta configurada e imagen de SiteStripe', () => {
    const { rows, fatal } = parse([
      'Amazon',
      'b0abcde123',
      'Bota de niño',
      'bota',
      '',
      'https://m.media-amazon.com/images/I/x.jpg',
      '',
      '',
      '',
      'ag',
    ]);
    expect(fatal).toEqual([]);
    expect(rows[0]).toMatchObject({
      isAmazon: true,
      ref: 'B0ABCDE123',
      link: 'https://www.amazon.es/dp/B0ABCDE123?tag=etiqueta-21',
      imageUrl: 'https://m.media-amazon.com/images/I/x.jpg',
      priceCents: null,
      attributes: { surface: ['ag'] },
      errors: [],
    });
  });

  it('Amazon: sin etiqueta configurada ni enlace, error; nunca precio ni foto de otro sitio', () => {
    const { rows } = parseRows(
      [
        HEADER,
        [
          'Amazon',
          'B0ABCDE123',
          'Bota',
          'bota',
          '',
          'https://tienda.example/x.jpg',
          '24,99',
          '14/12/2026 10:00',
          '',
          '',
        ],
      ],
      { ...options, amazonTag: null },
    );
    const errors = rows[0]!.errors.join(' ');
    expect(errors).toMatch(/AMAZON_ASSOCIATE_TAG/);
    expect(errors).toMatch(/SiteStripe/);
    expect(errors).toMatch(/su API/);
  });

  it('otra tienda: precio con fecha y hora de Madrid; sin fecha, error', () => {
    const { rows } = parse(
      [
        'Tienda',
        'REF-1',
        'Balón',
        'balón',
        'https://tienda.example/a',
        '',
        '24,99',
        '14/12/2026 10:30',
        '84123456789',
        '',
      ],
      ['Tienda', 'REF-2', 'Balón', 'balón', 'https://tienda.example/b', '', '24,99', '', '', ''],
    );
    expect(rows[0]).toMatchObject({
      priceCents: 2499,
      checkedAt: '2026-12-14T09:30:00.000Z',
      errors: [],
    });
    expect(rows[1]!.errors.join(' ')).toMatch(/precio_comprobado/);
  });

  it('obligatorios, repetidas, filas de ejemplo de la plantilla y opiniones', () => {
    const { rows } = parse(
      ['Amazon', 'B0ABCDE123', '', 'bota', '', '', '', '', '', ''],
      ['Amazon', 'B0ABCDE123', 'La mejor bota del mundo', 'bota', '', '', '', '', '', ''],
    );
    expect(rows[0]!.errors).toContain('nombre: obligatorio.');
    expect(rows[1]!.errors.join(' ')).toMatch(/repetida \(ya está en la fila 2\)/);
    expect(rows[1]!.evaluative).toBe(true);
    const template = parseRows(templateRows(), options);
    expect(template.rows.every((r) => r.errors.some((e) => /fila de ejemplo/.test(e)))).toBe(true);
  });

  it('columnas desconocidas u obligatorias que faltan: no se carga nada', () => {
    expect(parseRows([['tienda', 'nombre', 'precioo']], options).fatal).toEqual([
      'Columna desconocida "precioo" (columna 3).',
      'Falta la columna "asin_o_referencia".',
      'Falta la columna "tipo".',
    ]);
  });

  it('avisa del title de más de 60 caracteres (se acepta)', () => {
    const { rows } = parse([
      'Amazon',
      'B0ABCDE123',
      'Bota de fútbol multitacos de niña y niño con velcro y suela AG',
      'bota',
      '',
      '',
      '',
      '',
      '',
      '',
    ]);
    expect(rows[0]!.warnings.join(' ')).toMatch(/title de la ficha tendrá \d+ caracteres/);
  });
});

describe('parseEuros y parseCheckedAt', () => {
  it('euros en los formatos habituales', () => {
    expect(parseEuros('24,99')).toBe(2499);
    expect(parseEuros('24,99 €')).toBe(2499);
    expect(parseEuros('1.234,50')).toBe(123450);
    expect(parseEuros('24.99')).toBe(2499);
    expect(parseEuros('veinte')).toBeNull();
  });
  it('fechas de Madrid (invierno y verano), ISO y número de serie de Excel', () => {
    expect(parseCheckedAt('14/12/2026 10:30')?.toISOString()).toBe('2026-12-14T09:30:00.000Z');
    expect(parseCheckedAt('2026-07-01 10:30')?.toISOString()).toBe('2026-07-01T08:30:00.000Z');
    expect(parseCheckedAt('2026-12-14T10:30:00Z')?.toISOString()).toBe('2026-12-14T10:30:00.000Z');
    expect(parseCheckedAt('46370.4375')?.toISOString()).toBe('2026-12-14T09:30:00.000Z');
    expect(parseCheckedAt('31/02/2026 10:00')).toBeNull();
    expect(parseCheckedAt('14/12/2026')).toBeNull();
  });
});
