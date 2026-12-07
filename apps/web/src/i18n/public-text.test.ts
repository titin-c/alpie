// Reglas para todo texto público (CLAUDE.md, "Calidad y legal"): ningún texto invita a menores a
// comprar ni a pedir que les compren, y el botón de compartir se llama solo "Compartir". Se revisan
// los textos de interfaz (messages/es.json), los datos de ejemplo que pinta la web y la frase de
// Amazon. La lista de expresiones es una red de seguridad automática, no sustituye a la revisión
// humana de los textos (paso 13).
import { brand, brandSignature } from '@repo/brand/brand';
import { getCatalogSource } from '@repo/db/catalog';
import { describe, expect, it } from 'vitest';
import { messages } from '@/test/intl';

/** Expresiones que dirigen la compra a un menor o le animan a pedirla. */
const INVITES_MINORS_TO_BUY: RegExp[] = [
  /\bp[ií]de(le|les|selo|sela|selos|selas)\b/i,
  /\b(a )?tus padres\b/i,
  /\bque te (lo |la |los |las )?(compren|regalen)\b/i,
  /\bc[oó]mpra(lo|la|los|las|te|telo|tela|telos|telas)\b/i,
  /\bcompra ya\b/i,
  /\b(convence|dile|dí?selo) a\b/i,
  /\btu carta a los reyes\b/i,
];

function strings(value: unknown, path = ''): { path: string; text: string }[] {
  if (typeof value === 'string') return [{ path, text: value }];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path}[${i}]`));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k));
  }
  return [];
}

async function publicStrings() {
  const source = getCatalogSource();
  const product = await source.getProductPage('es', 'ejemplo-bota-multitacos-nino-modelo-a');
  const paths = await source.listPrebuiltCatalogPaths('es');
  const pages = await Promise.all(paths.map((p) => source.getCatalogPage('es', p)));
  return [
    ...strings(messages, 'messages'),
    ...strings(await source.getNavigation('es'), 'navigation'),
    ...strings(await source.getHomePage('es'), 'home'),
    ...strings(pages, 'catalog'),
    ...strings(product, 'product'),
    { path: 'brand.amazonDisclosure', text: brand.amazonDisclosure },
    { path: 'brandSignature', text: brandSignature },
  ];
}

const offending = (text: string) => INVITES_MINORS_TO_BUY.filter((re) => re.test(text));

describe('textos públicos: menores', () => {
  it('la red de seguridad detecta frases que invitan a un menor a comprar', () => {
    for (const bad of [
      'Pídeselo a tus padres',
      '¡Cómpratelas ya!',
      'Haz que te las regalen',
      'Dile a tu madre que te lo compre',
      'Ponlo en tu carta a los Reyes',
    ]) {
      expect(offending(bad), bad).not.toEqual([]);
    }
    for (const ok of [
      'Si compras desde nuestros enlaces, la tienda nos paga una pequeña comisión.',
      'Ideas por edad y por presupuesto.',
      'Encuentra su bota',
    ]) {
      expect(offending(ok), ok).toEqual([]);
    }
  });

  it('ningún texto de la web invita a menores a comprar ni a pedir que les compren', async () => {
    const problems = (await publicStrings())
      .filter(({ text }) => offending(text).length > 0)
      .map(({ path, text }) => `${path}: ${text}`);
    expect(problems).toEqual([]);
  });
});

describe('textos públicos: Compartir', () => {
  it('el botón se llama solo "Compartir"', () => {
    expect(messages.SharePanel.share).toBe('Compartir');
  });
});

describe('textos públicos: marca', () => {
  it('los textos de interfaz no escriben la marca: la reciben como {brand}', () => {
    const all = strings(messages);
    expect(all.filter(({ text }) => text.includes(brand.name))).toEqual([]);
    expect(messages.SiteHeader.searchLabel).toContain('{brand}');
  });

  it('la firma de contenidos es "Equipo {marca}", sin número de personas', () => {
    expect(brandSignature).toBe(`Equipo ${brand.name}`);
    expect(brandSignature).not.toMatch(/\d/);
  });
});
