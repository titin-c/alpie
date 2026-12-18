import { describe, expect, it } from 'vitest';
import type { Block } from './blocks';
import { NEW_SECTION_PREFIX, addableBlocks, lockOf, newBlock, sectionId } from './templates';

const main: Block = { type: 'product_list', product_ids: [] };

describe('plantillas del editor (09b §6)', () => {
  it('el listado principal lleva candado en hubs, subcategorías y listas; no en guías', () => {
    expect(lockOf('hub', main)).toBe('main_listing');
    expect(lockOf('collection', { ...main, role: 'main' })).toBe('main_listing');
    expect(lockOf('guide', { ...main, role: 'recommended' })).toBeNull();
    expect(
      lockOf('home', {
        type: 'how_we_choose',
        title: 't',
        text: 't',
        link_label: 'l',
        page_id: 'p',
        photo: 'f',
      }),
    ).toBe('required_by_page');
  });
  it('solo se ofrece lo que la web pinta en ese tipo, y lo no repetible una vez', () => {
    const guide = addableBlocks('guide', [{ type: 'short_answer', text: 'x' }]).map((a) => a.type);
    expect(guide).toEqual(['guide_section', 'faq', 'product_list']);
    expect(addableBlocks('hub', [main]).map((a) => a.type)).toEqual(['short_answer', 'faq']);
    expect(addableBlocks('home', []).map((a) => a.type)).not.toContain('guide_section');
  });
  it('bloques nuevos vacíos, con ancla provisional única', () => {
    const first = newBlock({ type: 'guide_section' }, []);
    expect(first).toEqual({
      type: 'guide_section',
      id: `${NEW_SECTION_PREFIX}1`,
      title: '',
      paragraphs: [],
    });
    expect((newBlock({ type: 'guide_section' }, [first]) as { id: string }).id).toBe(
      `${NEW_SECTION_PREFIX}2`,
    );
  });
  it('ancla a partir del título, sin repetir', () => {
    const blocks: Block[] = [
      { type: 'guide_section', id: 'como-medir', title: 'x', paragraphs: [] },
    ];
    expect(sectionId('Cómo medir', blocks)).toBe('como-medir-2');
    expect(sectionId('Cómo medir', blocks, 'como-medir')).toBe('como-medir');
    expect(sectionId('¿?', [])).toBe('seccion');
  });
});
