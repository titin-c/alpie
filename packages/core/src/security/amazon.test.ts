import { describe, expect, it } from 'vitest';
import { isAmazonImageUrl, isAmazonLink, isAsin } from './amazon';

describe('Amazon: dominios permitidos', () => {
  it('imágenes solo de Amazon y por https', () => {
    expect(isAmazonImageUrl('https://m.media-amazon.com/images/I/abc._AC_SL1500_.jpg')).toBe(true);
    expect(isAmazonImageUrl('https://ws-eu.amazon-adsystem.com/widgets/q?ASIN=B000000000')).toBe(
      true,
    );
    expect(isAmazonImageUrl('http://m.media-amazon.com/images/I/abc.jpg')).toBe(false);
    expect(isAmazonImageUrl('https://m.media-amazon.com.example.org/x.jpg')).toBe(false);
    expect(isAmazonImageUrl('https://tienda.example/x.jpg')).toBe(false);
    expect(isAmazonImageUrl('no es una url')).toBe(false);
  });
  it('enlaces de Amazon España', () => {
    expect(isAmazonLink('https://www.amazon.es/dp/B000000000')).toBe(true);
    expect(isAmazonLink('https://amzn.to/abc')).toBe(true);
    expect(isAmazonLink('https://www.amazon.com/dp/B000000000')).toBe(false);
  });
  it('ASIN', () => {
    expect(isAsin('B0ABCDE123')).toBe(true);
    expect(isAsin('b0abcde123')).toBe(false);
    expect(isAsin('B0ABC')).toBe(false);
  });
});
