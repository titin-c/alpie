import { describe, expect, it } from 'vitest';
import type { RevisionContent } from '../data/types';
import { applyOp, parseOp, readEditorForm } from './form';

const form = (entries: [string, string][]) => {
  const fd = new FormData();
  for (const [k, v] of entries) fd.append(k, v);
  return fd;
};

const base: RevisionContent = {
  seo: { h1: 'Guía', title: 'Guía', breadcrumb: 'Corto' },
  blocks: [
    { type: 'short_answer', text: 'Antes' },
    { type: 'guide_section', id: 'nueva-seccion-1', title: '', paragraphs: [] },
    { type: 'faq', items: [{ question: 'P1', answer: 'R1' }] },
    { type: 'product_list', role: 'recommended', product_ids: ['a', 'b'] },
    { type: 'guide_table', id: 't', title: 'Tabla', caption: 'c', columns: ['x'], rows: [] },
  ],
};

describe('formulario del editor', () => {
  it('lee y sanea los campos enviados; lo no enviado se conserva', () => {
    const next = readEditorForm(
      base,
      form([
        ['seo.h1', ' <b>Talla</b>  de balón '],
        ['seo.keyword', 'talla de balón'],
        ['seo.title', ''],
        ['b.0.text', 'Nueva <script>x</script>respuesta'],
        ['b.0.what', 'Uno\n\nDos'],
        ['b.1.title', 'Cómo medir'],
        ['b.1.paragraphs', 'Párrafo uno\nsigue\n\nPárrafo dos'],
        ['b.2.count', '2'],
        ['b.2.q.0', 'P1'],
        ['b.2.a.0', 'R1'],
        ['b.2.q.1', ''],
        ['b.2.a.1', ''],
        ['b.3.products', '1'],
        ['b.3.p', 'b'],
        ['b.3.p', 'a'],
        ['b.3.p', '<x>'],
      ]),
      'guide',
    );
    expect(next.seo).toEqual({
      h1: 'Talla de balón',
      keyword: 'talla de balón',
      breadcrumb: 'Corto',
    });
    expect(next.blocks[0]).toEqual({
      type: 'short_answer',
      text: 'Nueva xrespuesta',
      what_to_look_at: ['Uno', 'Dos'],
    });
    expect(next.blocks[1]).toMatchObject({
      id: 'como-medir',
      paragraphs: ['Párrafo uno sigue', 'Párrafo dos'],
    });
    expect(next.blocks[2]).toEqual({ type: 'faq', items: [{ question: 'P1', answer: 'R1' }] });
    expect(next.blocks[3]).toMatchObject({ product_ids: ['b', 'a'] });
    expect(next.blocks[4]).toEqual(base.blocks[4]);
  });

  it('apagar una sección fija; la de candado no se apaga', () => {
    const hub: RevisionContent = {
      seo: {},
      blocks: [
        { type: 'short_answer', text: 'x' },
        { type: 'product_list', product_ids: [] },
      ],
    };
    const next = readEditorForm(
      hub,
      form([
        ['b.0.toggle', '1'],
        ['b.1.toggle', '1'],
      ]),
      'hub',
    );
    expect(next.blocks[0]!.enabled).toBe(false);
    expect(next.blocks[1]!.enabled).toBeUndefined();
    const on = readEditorForm(
      next,
      form([
        ['b.0.toggle', '1'],
        ['b.0.enabled', 'on'],
      ]),
      'hub',
    );
    expect(on.blocks[0]!.enabled).toBeUndefined();
  });
});

describe('operaciones de los botones', () => {
  it('se leen del valor del botón; lo raro es "guardar"', () => {
    expect(parseOp('faq_remove:2:0')).toEqual({ op: 'faq_remove', block: 2, item: 0 });
    expect(parseOp('product_add:3:ejemplo-bota-b')).toEqual({
      op: 'product_add',
      block: 3,
      productId: 'ejemplo-bota-b',
    });
    expect(parseOp('product_add:3:../x')).toEqual({ op: 'save' });
    expect(parseOp(null)).toEqual({ op: 'save' });
    expect(parseOp('publish')).toEqual({ op: 'publish' });
  });
  it('añadir solo lo que la plantilla permite', () => {
    expect(
      applyOp(base, { op: 'add_block', key: 'guide_section' }, 'guide').content.blocks,
    ).toHaveLength(6);
    expect(applyOp(base, { op: 'add_block', key: 'faq' }, 'guide').content).toBe(base);
    expect(applyOp(base, { op: 'add_block', key: 'intro' }, 'guide').content).toBe(base);
  });
  it('preguntas y productos: añadir, quitar y mover', () => {
    const added = applyOp(base, { op: 'faq_add', block: 2 }, 'guide');
    expect(added.anchor).toBe('bloque-2');
    expect((added.content.blocks[2] as { items: unknown[] }).items).toHaveLength(2);
    const up = applyOp(base, { op: 'product_up', block: 3, item: 1 }, 'guide');
    expect((up.content.blocks[3] as { product_ids: string[] }).product_ids).toEqual(['b', 'a']);
    const dup = applyOp(base, { op: 'product_add', block: 3, productId: 'a' }, 'guide');
    expect(dup.content).toBe(base);
    expect(applyOp(base, { op: 'faq_add', block: 0 }, 'guide').content).toBe(base);
  });
  it('quitar y ordenar secciones (solo las repetibles)', () => {
    const two = applyOp(base, { op: 'add_block', key: 'guide_section' }, 'guide').content;
    const moved = applyOp(two, { op: 'section_up', block: 5 }, 'guide').content;
    expect((moved.blocks[1] as { id: string }).id).toBe('nueva-seccion-2');
    expect(applyOp(base, { op: 'section_remove', block: 0 }, 'guide').content).toBe(base);
    expect(applyOp(base, { op: 'section_remove', block: 1 }, 'guide').content.blocks).toHaveLength(
      4,
    );
  });
});
