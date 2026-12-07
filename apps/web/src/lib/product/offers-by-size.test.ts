import type { OfferView } from '@repo/db/catalog-types';
import { describe, expect, it } from 'vitest';
import { countsForFrom, nearbySizes, offersForSize } from './offers-by-size';

function offer(partial: Partial<OfferView> & { id: string }): OfferView {
  return {
    storeName: `Tienda ${partial.id}`,
    isAmazon: false,
    priceCents: 3000,
    status: 'checked',
    availability: 'in_stock',
    checkedAt: '2026-12-07T08:00:00Z',
    isExample: false,
    sizes: null,
    ...partial,
  };
}

const offers = [
  offer({ id: 'a', priceCents: 3000, sizes: ['31', '32'] }),
  offer({ id: 'b', priceCents: 2500, sizes: ['32'] }),
  offer({ id: 'c', priceCents: 1000, sizes: ['32'], status: 'not_counted' }),
  offer({ id: 'amz', priceCents: null, status: 'no_price', isAmazon: true }),
  offer({ id: 'd', priceCents: 900, sizes: ['33'], availability: 'out_of_stock' }),
];

describe('offersForSize', () => {
  it('con la talla: las que la tienen y las que no dicen sus tallas; "desde" solo con las que la confirman y cuentan', () => {
    const r = offersForSize(offers, '32');
    expect(r.offers.map((o) => o.id)).toEqual(['a', 'b', 'c', 'amz']);
    expect(r.fromCents).toBe(2500);
    expect(r.countedStores).toBe(2);
    expect(r.noOffers).toBe(false);
  });

  it('talla solo en una tienda agotada: sin ofertas', () => {
    const r = offersForSize(offers, '33');
    expect(r.noOffers).toBe(true);
    expect(r.fromCents).toBeNull();
    expect(r.countedStores).toBe(0);
  });

  it('countsForFrom: con cifra, comprobada y no agotada', () => {
    expect(offers.filter(countsForFrom).map((o) => o.id)).toEqual(['a', 'b']);
  });
});

describe('nearbySizes', () => {
  const sizes = ['30', '31', '32', '33', '34', '35'].map((label) => ({
    label,
    available: label !== '33' && label !== '34',
  }));
  it('la disponible anterior y la siguiente', () => {
    expect(nearbySizes(sizes, '33')).toEqual(['32', '35']);
  });
  it('en un extremo, solo una', () => {
    expect(nearbySizes([{ label: '30', available: false }, ...sizes.slice(1)], '30')).toEqual([
      '31',
    ]);
  });
  it('talla desconocida: ninguna', () => {
    expect(nearbySizes(sizes, '50')).toEqual([]);
  });
});
