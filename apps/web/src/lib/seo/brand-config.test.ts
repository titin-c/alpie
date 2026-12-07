// La marca sale solo de @repo/brand (CLAUDE.md: nombre y dominio cambiables desde una única
// configuración). Si se cambia la configuración, cambian los metadatos y el JSON-LD.
import { describe, expect, it, vi } from 'vitest';

vi.mock('@repo/brand/brand', () => ({
  brand: {
    name: 'Marca De Prueba',
    shortName: 'Marca De Prueba',
    defaultDomain: 'marca.example',
    alternateNames: ['marca.example'],
    socialProfiles: ['https://social.example/marca'],
    holder: null,
    faviconColor: 'black',
    amazonDisclosure: 'Frase de prueba.',
  },
  brandSignature: 'Equipo Marca De Prueba',
}));

const { buildMetadata } = await import('./metadata');
const { homeJsonLd } = await import('./json-ld/home');
const { getCatalogSource } = await import('@repo/db/catalog');

describe('marca desde la configuración', () => {
  it('title y og:site_name usan el nombre configurado', () => {
    const meta = buildMetadata({
      seo: { title: 'Botas', description: 'd', noindex: false },
      href: { kind: 'home' },
      locale: 'es',
    });
    expect(meta.title).toEqual({ absolute: 'Botas | Marca De Prueba' });
    expect(meta.openGraph?.siteName).toBe('Marca De Prueba');
  });

  it('Organization y WebSite del JSON-LD usan el nombre, los otros nombres y los perfiles', async () => {
    const data = await getCatalogSource().getHomePage('es');
    const graph = (
      JSON.parse(homeJsonLd(data, 't', 'es')) as { '@graph': Record<string, unknown>[] }
    )['@graph'];
    expect(graph.find((n) => n['@type'] === 'Organization')).toMatchObject({
      name: 'Marca De Prueba',
      sameAs: ['https://social.example/marca'],
    });
    expect(graph.find((n) => n['@type'] === 'WebSite')).toMatchObject({
      name: 'Marca De Prueba',
      alternateName: ['marca.example'],
    });
  });
});
