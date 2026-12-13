import { brand } from '@repo/brand/brand';
import type { SeoData } from '@repo/db/catalog-types';
import { describe, expect, it } from 'vitest';
import { buildMetadata, withBrand } from './metadata';

const seo: SeoData = { title: 'Botas de fútbol', description: 'Qué mirar.', noindex: false };

describe('buildMetadata', () => {
  it('title con " | {marca}" sacada de la configuración de marca', () => {
    const meta = buildMetadata({
      seo,
      href: { kind: 'path', path: ['botas-de-futbol'] },
      locale: 'es',
    });
    expect(meta.title).toEqual({ absolute: `Botas de fútbol | ${brand.name}` });
    expect(meta.openGraph?.siteName).toBe(brand.name);
  });

  it('portada: principal delante y marca al final, como el resto (03 §14.4)', () => {
    const meta = buildMetadata({
      seo: { ...seo, title: 'Tiendas de fútbol online: compara precios' },
      href: { kind: 'home' },
      locale: 'es',
    });
    expect(meta.title).toEqual({
      absolute: `Tiendas de fútbol online: compara precios | ${brand.name}`,
    });
  });

  it('canonical absoluto a sí misma, con barra final y sin parámetros de filtro', () => {
    const meta = buildMetadata({
      seo,
      href: { kind: 'path', path: ['botas-de-futbol', 'ninos'] },
      locale: 'es',
    });
    expect(meta.alternates?.canonical).toBe('http://localhost:3000/botas-de-futbol/ninos/');
    expect(meta.openGraph).toMatchObject({ url: 'http://localhost:3000/botas-de-futbol/ninos/' });
  });

  it('noindex de la página → robots index: false, follow: true', () => {
    expect(
      buildMetadata({ seo: { ...seo, noindex: true }, href: { kind: 'home' }, locale: 'es' })
        .robots,
    ).toEqual({
      index: false,
      follow: true,
    });
    expect(buildMetadata({ seo, href: { kind: 'home' }, locale: 'es' }).robots).toEqual({
      index: true,
      follow: true,
    });
  });

  it('Open Graph en es_ES y sin precios en el título ni la descripción', () => {
    const meta = buildMetadata({ seo, href: { kind: 'product', slug: 'bota-a' }, locale: 'es' });
    expect(meta.openGraph).toMatchObject({ locale: 'es_ES', type: 'website' });
    expect(`${JSON.stringify(meta.title)} ${meta.description}`).not.toMatch(/€|\d+,\d{2}/);
  });

  it('imagen para compartir propia de 1200×630 (15-seo M3)', () => {
    const meta = buildMetadata({ seo, href: { kind: 'product', slug: 'bota-a' }, locale: 'es' });
    expect(meta.openGraph?.images).toEqual([
      { url: 'http://localhost:3000/og.png', width: 1200, height: 630, alt: brand.name },
    ]);
    expect(meta.twitter?.images).toEqual(['http://localhost:3000/og.png']);
  });
});

describe('withBrand: title de 60 caracteres como máximo (15-seo M2)', () => {
  it('corto: entero con la marca', () => {
    expect(withBrand('Botas de fútbol')).toBe(`Botas de fútbol | ${brand.name}`);
  });
  it('largo: quita el complemento tras los dos puntos, no la principal ni la marca', () => {
    expect(withBrand('Tallas de balón de fútbol: cuál usar según la edad')).toBe(
      `Tallas de balón de fútbol | ${brand.name}`,
    );
  });
  it('conserva el sufijo de paginación', () => {
    expect(withBrand('Botas de fútbol: cómo elegirlas y dónde comprarlas – página 2')).toBe(
      `Botas de fútbol – página 2 | ${brand.name}`,
    );
  });
});
