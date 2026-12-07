import { brand } from '@repo/brand/brand';
import type { SeoData } from '@repo/db/catalog-types';
import { describe, expect, it } from 'vitest';
import { buildMetadata } from './metadata';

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

  it('la portada ya trae la marca: no se repite', () => {
    const meta = buildMetadata({
      seo: { ...seo, title: `${brand.name}: material` },
      href: { kind: 'home' },
      locale: 'es',
      titleIsComplete: true,
    });
    expect(meta.title).toEqual({ absolute: `${brand.name}: material` });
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
});
