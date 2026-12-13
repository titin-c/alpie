import { describe, expect, it } from 'vitest';
import { autoPublicationState, isValidSafeguardValue, splitByDailyLimit } from './safeguards';

const base = {
  publishedToday: 0,
  dailyLimit: 5,
  openAlerts: 0,
  alertPauseThreshold: 3,
  pausedByPerson: false,
};

describe('autoPublicationState', () => {
  it('sin alertas ni pausa: publica y dice cuántas caben hoy', () => {
    expect(autoPublicationState({ ...base, publishedToday: 2 })).toEqual({
      status: 'running',
      remainingToday: 3,
    });
  });

  it('al llegar al límite diario se detiene hasta mañana', () => {
    expect(autoPublicationState({ ...base, publishedToday: 5 })).toEqual({
      status: 'limit_reached',
    });
    expect(autoPublicationState({ ...base, publishedToday: 9 })).toEqual({
      status: 'limit_reached',
    });
  });

  it('con tantas alertas abiertas como el umbral, se pausa sola', () => {
    expect(autoPublicationState({ ...base, openAlerts: 3 })).toEqual({
      status: 'paused_by_alerts',
      openAlerts: 3,
      threshold: 3,
    });
    expect(autoPublicationState({ ...base, openAlerts: 2 }).status).toBe('running');
  });

  it('la pausa a mano manda sobre todo lo demás', () => {
    expect(autoPublicationState({ ...base, pausedByPerson: true, openAlerts: 9 })).toEqual({
      status: 'paused_by_person',
    });
  });
});

describe('splitByDailyLimit', () => {
  const fichas = ['a', 'b', 'c', 'd'];
  it('publica las que caben y deja el resto en espera, en orden', () => {
    expect(splitByDailyLimit(fichas, { status: 'running', remainingToday: 3 })).toEqual({
      publish: ['a', 'b', 'c'],
      held: ['d'],
    });
  });
  it('en pausa o con el límite alcanzado, esperan todas', () => {
    for (const state of [
      { status: 'limit_reached' } as const,
      { status: 'paused_by_person' } as const,
      { status: 'paused_by_alerts', openAlerts: 5, threshold: 3 } as const,
    ]) {
      expect(splitByDailyLimit(fichas, state)).toEqual({ publish: [], held: fichas });
    }
  });
});

describe('isValidSafeguardValue', () => {
  it('solo enteros de 1 en adelante', () => {
    expect(isValidSafeguardValue(1)).toBe(true);
    expect(isValidSafeguardValue(40)).toBe(true);
    expect(isValidSafeguardValue(0)).toBe(false);
    expect(isValidSafeguardValue(-2)).toBe(false);
    expect(isValidSafeguardValue(2.5)).toBe(false);
    expect(isValidSafeguardValue(Number.NaN)).toBe(false);
  });
});
