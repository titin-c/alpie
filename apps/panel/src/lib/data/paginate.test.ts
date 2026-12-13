import { describe, expect, it } from 'vitest';
import { paginate } from './paginate';
import { PANEL_PAGE_SIZE } from './types';

const rows = Array.from({ length: 120 }, (_, i) => ({ id: `r${i}` }));

describe('paginate (16-wpo A4)', () => {
  it('50 filas por página como máximo, con cursor y total', () => {
    const first = paginate(rows);
    expect(first.items).toHaveLength(PANEL_PAGE_SIZE);
    expect(first.total).toBe(120);
    expect(first.nextCursor).toBe('r49');
    const second = paginate(rows, { after: first.nextCursor! });
    expect(second.items[0]?.id).toBe('r50');
    const last = paginate(rows, { after: 'r99' });
    expect(last.items).toHaveLength(20);
    expect(last.nextCursor).toBeNull();
  });
  it('no deja pedir más de 50', () => {
    expect(paginate(rows, { limit: 1000 }).items).toHaveLength(PANEL_PAGE_SIZE);
  });
});
