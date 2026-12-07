import { describe, expect, it } from 'vitest';
import { describeCheckedAt } from './checked-at';

const at = (iso: string) => new Date(iso);

describe('describeCheckedAt (hora de Madrid)', () => {
  it('mismo día: "hoy" con la hora de Madrid en invierno (UTC+1)', () => {
    const info = describeCheckedAt('2026-12-07T08:40:00Z', at('2026-12-07T12:00:00Z'));
    expect(info.sameDay).toBe(true);
    expect(info.time).toBe('9:40');
  });

  it('mismo día en verano (UTC+2)', () => {
    const info = describeCheckedAt('2026-07-07T07:40:00Z', at('2026-07-07T12:00:00Z'));
    expect(info.time).toBe('9:40');
  });

  it('el día lo marca Madrid, no UTC: 00:30 en Madrid es ya el día siguiente', () => {
    const info = describeCheckedAt('2026-12-06T23:30:00Z', at('2026-12-07T10:00:00Z'));
    expect(info.sameDay).toBe(true);
    expect(info.time).toBe('0:30');
  });

  it('fecha corta para el HTML de la caché (sin hora)', () => {
    expect(describeCheckedAt('2026-12-05T10:00:00Z', at('2026-12-07T10:00:00Z')).date).toBe(
      '5/12/26',
    );
  });

  it('del día anterior: "ayer"', () => {
    const info = describeCheckedAt('2026-12-06T20:00:00Z', at('2026-12-07T09:00:00Z'));
    expect(info.sameDay).toBe(false);
    expect(info.ago).toBe('ayer');
  });

  it('hace 3 días', () => {
    expect(describeCheckedAt('2026-12-04T10:00:00Z', at('2026-12-07T10:00:00Z')).ago).toBe(
      'hace 3 días',
    );
  });

  it('cuenta días de calendario: 26 h que cruzan dos medianoches son "anteayer"', () => {
    // 5 dic a las 23:00 → 7 dic a la 1:00 (hora de Madrid).
    expect(describeCheckedAt('2026-12-05T22:00:00Z', at('2026-12-07T00:00:00Z')).ago).toBe(
      'anteayer',
    );
  });

  it('cuenta días de calendario: 38 h dentro de dos días seguidos son "ayer"', () => {
    // 6 dic a las 8:00 → 7 dic a las 22:00 (hora de Madrid).
    expect(describeCheckedAt('2026-12-06T07:00:00Z', at('2026-12-07T21:00:00Z')).ago).toBe('ayer');
  });

  it('cruza el cambio de hora de octubre sin perder un día', () => {
    // 24 oct a las 12:00 → 26 oct a las 12:00 (el 25 dura 25 h).
    expect(describeCheckedAt('2026-10-24T10:00:00Z', at('2026-10-26T11:00:00Z')).ago).toBe(
      'anteayer',
    );
  });
});
