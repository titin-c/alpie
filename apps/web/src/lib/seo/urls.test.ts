import { describe, expect, it } from 'vitest';
import { absoluteUrl } from './urls';

// Sin NEXT_PUBLIC_SITE_URL, la dirección de este entorno es la local (env.ts).
const site = 'http://localhost:3000';

describe('absoluteUrl (canónica, con barra final y URL en castellano)', () => {
  it('portada', () => {
    expect(absoluteUrl({ kind: 'home' }, 'es')).toBe(`${site}/`);
  });

  it('catálogo por segmentos', () => {
    expect(absoluteUrl({ kind: 'path', path: ['botas-de-futbol', 'ninos'] }, 'es')).toBe(
      `${site}/botas-de-futbol/ninos/`,
    );
  });

  it('ficha, guía, índice de guías y asistente, con sus prefijos traducidos', () => {
    expect(absoluteUrl({ kind: 'product', slug: 'bota-a' }, 'es')).toBe(`${site}/producto/bota-a/`);
    expect(absoluteUrl({ kind: 'content', slug: 'talla-de-balon' }, 'es')).toBe(
      `${site}/guias/talla-de-balon/`,
    );
    expect(absoluteUrl({ kind: 'contentIndex' }, 'es')).toBe(`${site}/guias/`);
    expect(absoluteUrl({ kind: 'bootFinder' }, 'es')).toBe(`${site}/encuentra-tu-bota/`);
  });

  it('el castellano va sin prefijo de idioma', () => {
    expect(absoluteUrl({ kind: 'path', path: ['botas-de-futbol'] }, 'es')).not.toContain('/es/');
  });
});
