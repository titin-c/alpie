import { describe, expect, it } from 'vitest';
import { pageIndexability, productIndexability } from './indexability';

describe('productIndexability (03 §7.3: texto propio aprobado y oferta activa o Amazon)', () => {
  const p = {
    status: 'published' as const,
    hasApprovedText: true,
    activeOffers: 1,
    hasAmazonButton: false,
  };
  it('con texto aprobado y oferta: indexable', () => {
    expect(productIndexability(p)).toEqual({ indexable: true });
    expect(productIndexability({ ...p, activeOffers: 0, hasAmazonButton: true }).indexable).toBe(
      true,
    );
  });
  it('ficha básica sin texto propio: noindex con motivo', () => {
    expect(productIndexability({ ...p, status: 'basic', hasApprovedText: false })).toEqual({
      indexable: false,
      reason: 'no_approved_text',
    });
  });
  it('sin ofertas ni Amazon, borrador, retirada o quitada a mano: no', () => {
    expect(productIndexability({ ...p, activeOffers: 0 })).toMatchObject({
      reason: 'no_active_offer',
    });
    expect(productIndexability({ ...p, status: 'draft' })).toMatchObject({
      reason: 'not_published',
    });
    expect(productIndexability({ ...p, status: 'retired' })).toMatchObject({ reason: 'retired' });
    expect(productIndexability({ ...p, forceNoindex: true })).toMatchObject({
      reason: 'forced_noindex',
    });
  });
});

describe('pageIndexability', () => {
  it('lista que comparte más de la mitad con otra más concreta: no indexable (15-seo A3)', () => {
    expect(
      pageIndexability({
        kind: 'collection',
        published: true,
        hasApprovedText: true,
        productCount: 8,
        indexOverride: 'none',
        overlapsWith: 'Por menos de 30 €',
      }),
    ).toEqual({ indexable: false, reason: 'overlaps_listing', overlapsWith: 'Por menos de 30 €' });
  });
  const page = {
    kind: 'subcategory' as const,
    published: true,
    hasApprovedText: true,
    productCount: 6,
    indexOverride: 'none' as const,
  };
  it('catálogo: texto propio y 6 o más productos', () => {
    expect(pageIndexability(page)).toEqual({ indexable: true });
    expect(pageIndexability({ ...page, productCount: 5 })).toEqual({
      indexable: false,
      reason: 'below_threshold',
      count: 5,
      threshold: 6,
    });
    expect(pageIndexability({ ...page, hasApprovedText: false })).toMatchObject({
      reason: 'no_approved_text',
    });
  });
  it('catálogo con menos de 6 e "indexable por su texto": indexable', () => {
    expect(
      pageIndexability({ ...page, productCount: 2, indexOverride: 'indexable_by_text' }),
    ).toEqual({ indexable: true, byText: true });
  });
  it('listas: 5 o más; 3-4 noindex; menos de 3 no se publica', () => {
    const list = { ...page, kind: 'collection' as const };
    expect(pageIndexability({ ...list, productCount: 5 }).indexable).toBe(true);
    expect(pageIndexability({ ...list, productCount: 4 })).toMatchObject({
      reason: 'below_threshold',
      count: 4,
      threshold: 5,
    });
    expect(pageIndexability({ ...list, productCount: 2 })).toMatchObject({
      reason: 'below_publish_minimum',
    });
  });
  it('guía siempre; sin publicar o quitada a mano, nunca', () => {
    expect(pageIndexability({ ...page, kind: 'guide', productCount: 0 }).indexable).toBe(true);
    expect(pageIndexability({ ...page, published: false })).toMatchObject({
      reason: 'not_published',
    });
    expect(pageIndexability({ ...page, indexOverride: 'force_noindex' })).toMatchObject({
      reason: 'forced_noindex',
    });
  });
});
