import { describe, expect, it } from 'vitest';
import { isBlock } from '@repo/core/content/blocks';
import { exampleCatalogSource } from '../queries/example-catalog-source';
import { emptyExisting, planContentSeed, readExampleContent, stableId } from './content-plan';

describe('carga inicial del contenido (plan)', async () => {
  const data = await readExampleContent(exampleCatalogSource, 'es');
  const plan = planContentSeed(data);

  it('identificadores estables (uuid v5): la misma cosa, el mismo id', () => {
    expect(stableId('page:es:guias')).toBe(stableId('page:es:guias'));
    expect(stableId('page:es:guias')).not.toBe(stableId('page:es:encuentra-tu-bota'));
    expect(stableId('x')).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });

  it('las páginas exigidas, una por dirección, cada una después de su padre y con bloques válidos', () => {
    const paths = plan.pages.map((p) => p.path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const path of ['', 'guias', 'encuentra-tu-bota', 'como-elegimos', 'botas-de-futbol'])
      expect(paths).toContain(path);
    const seen = new Set<string>();
    for (const p of plan.pages) {
      if (p.parentId) expect(seen.has(p.parentId)).toBe(true);
      seen.add(p.id);
      expect(p.blocks.every(isBlock)).toBe(true);
      expect(p.seo.h1).toBeTruthy();
    }
  });

  it('ningún producto de ejemplo en los bloques', () => {
    const ids = JSON.stringify(plan.pages.map((p) => p.blocks));
    expect(ids).not.toMatch(/example-/);
  });

  it('listas de precio con {n} y por consulta; la de "mejores", a mano', () => {
    const list = plan.pages.find((p) => p.path === 'guias/botas-de-futbol-por-menos-de-30-euros')!;
    expect(list.seo.h1).toContain('Las {n} mejores');
    expect(list.requiresPrices).toBe(true);
    expect(plan.collections.find((c) => c.id === list.entityId)?.kind).toBe('rule');
    const best = plan.pages.find((p) => p.path === 'guias/mejores-botas-de-futbol')!;
    expect(plan.collections.find((c) => c.id === best.entityId)?.kind).toBe('curated');
  });

  it('acceso al asistente (ronda 14): entradas, guía de primeras botas, portada y menú de Botas', () => {
    const finder = (path: string) =>
      plan.pages.find((p) => p.path === path)?.blocks.find((b) => b.type === 'finder_cta');
    expect(finder('para-ninos-y-ninas')).toEqual({ type: 'finder_cta' });
    expect(finder('para-mi')).toEqual({ type: 'finder_cta', audience: 'self' });
    expect(finder('para-regalar')).toBeUndefined();
    expect(finder('guias/primeras-botas-de-futbol')).toEqual({ type: 'finder_cta' });
    expect(finder('')).toEqual({ type: 'finder_cta' });
    const finderPage = plan.pages.find((p) => p.path === 'encuentra-tu-bota')!.id;
    expect(plan.nav.some((n) => n.menu === 'main' && n.pageId === finderPage)).toBe(true);
  });

  it('reutiliza lo que ya existe y no toca un menú que ya tiene filas', () => {
    const existing = emptyExisting();
    existing.pages.set('guias', { id: 'id-de-la-base', entityId: null });
    existing.menus.add('main');
    const again = planContentSeed(data, existing);
    expect(again.pages.find((p) => p.path === 'guias')?.id).toBe('id-de-la-base');
    expect(again.nav.some((n) => n.menu === 'main')).toBe(false);
    expect(again.notes.some((n) => n.includes('"main"'))).toBe(true);
  });
});
