import { describe, expect, it } from 'vitest';
import { createExampleState } from './example-data';
import { createExamplePanelSource } from './example-panel-source';
import { buildToday } from './today';

const s = createExampleState(Date.parse('2026-12-13T10:00:00Z'));
const source = createExamplePanelSource(() => s);
const [queueCounts, amazonOffers] = await Promise.all([
  source.countOpenQueue(),
  source.countAmazonOffers(),
]);
const base = () => {
  return {
    queueCounts,
    amazonOffers,
    settings: s.settings,
    systemAlerts: s.systemAlerts,
    autoPublication: s.autoPublication,
    amazonAssociatesEnrolled: false,
    includeExamples: true,
  };
};

describe('buildToday', () => {
  it('aviso de Amazon con ofertas publicadas y la frase apagada; sin él con el alta', () => {
    expect(buildToday(base()).alerts).toContainEqual({ kind: 'amazon_disclosure' });
    expect(buildToday({ ...base(), amazonAssociatesEnrolled: true }).alerts).not.toContainEqual({
      kind: 'amazon_disclosure',
    });
  });

  it('las ofertas de ejemplo no disparan el aviso si no se piden (datos reales)', () => {
    expect(buildToday({ ...base(), includeExamples: false }).alerts).not.toContainEqual({
      kind: 'amazon_disclosure',
    });
  });

  it('límite diario: con 18 de 20 publicadas, 2 más hoy y el resto espera', () => {
    const { auto } = buildToday(base());
    expect(auto.state).toEqual({ status: 'running', remainingToday: 2 });
    expect(auto.publish).toHaveLength(2);
    expect(auto.held).toHaveLength(3);
  });

  it('pausa automática al llegar al umbral de alertas (4 avisos de la cola + 1 feed)', () => {
    const input = base();
    const today = buildToday({ ...input, settings: { ...input.settings, alertPauseThreshold: 5 } });
    expect(today.auto.state.status).toBe('paused_by_alerts');
    expect(today.auto.publish).toEqual([]);
    expect(today.alerts).toContainEqual({ kind: 'paused_by_alerts', count: 5, threshold: 5 });
  });

  it('cuenta la cola abierta por motivo', () => {
    const today = buildToday(base());
    expect(today.queueTotal).toBe(8);
    expect(today.queueByReason).toContainEqual({ reason: 'anomalous_price', count: 1 });
  });
});
