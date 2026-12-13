import { describe, expect, it } from 'vitest';
import { formatRelative } from './time';

const now = Date.parse('2026-12-13T10:00:00Z');
const at = (minutes: number) => new Date(now + minutes * 60_000).toISOString();

describe('formatRelative', () => {
  it('minutos, horas y días, hacia atrás y hacia delante', () => {
    expect(formatRelative(at(-5), now)).toBe('hace 5 minutos');
    expect(formatRelative(at(-180), now)).toBe('hace 3 horas');
    expect(formatRelative(at(-60 * 24 * 2), now)).toBe('hace 2 días');
    expect(formatRelative(at(60 * 24 * 2), now)).toBe('dentro de 2 días');
  });
});
