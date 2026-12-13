import { needsAmazonDisclosureAlert } from '@repo/core/publication/amazon-disclosure';
import {
  autoPublicationState,
  splitByDailyLimit,
  type AutoPublicationState,
} from '@repo/core/publication/safeguards';
import type {
  AmazonOfferCount,
  AutoPublicationData,
  AutoPublishCandidate,
  ImportReason,
  PanelSettings,
  QueueCount,
  SystemAlert,
  TextReason,
} from './types';

export type TodayAlert =
  | { kind: 'amazon_disclosure' }
  | { kind: 'feed_failed'; feed: string; at: string; isExample: boolean }
  | { kind: 'paused_by_alerts'; count: number; threshold: number }
  | { kind: 'paused_by_person' }
  | { kind: 'agent_paused' };

export type TodayData = {
  alerts: TodayAlert[];
  queueByReason: { reason: ImportReason | TextReason; count: number }[];
  queueTotal: number;
  auto: {
    state: AutoPublicationState;
    publishedToday: number;
    dailyLimit: number;
    publish: AutoPublishCandidate[];
    held: AutoPublishCandidate[];
  };
};

/**
 * Pantalla Hoy (09b §4): alertas, cola por motivo y publicación automática con sus salvaguardas.
 * Alertas que cuentan para la pausa: avisos del importador abiertos en la cola + fallos de feed.
 */
export function buildToday(input: {
  /** Cola abierta por motivo (una consulta agrupada; 16-wpo A4). */
  queueCounts: QueueCount[];
  /** Ofertas de Amazon por estado de la ficha (una consulta agrupada). */
  amazonOffers: AmazonOfferCount[];
  settings: PanelSettings;
  systemAlerts: SystemAlert[];
  autoPublication: AutoPublicationData;
  amazonAssociatesEnrolled: boolean;
  /** Con datos de ejemplo, las ofertas de ejemplo también disparan el aviso de Amazon. */
  includeExamples: boolean;
}): TodayData {
  const openAlerts =
    input.queueCounts.filter((q) => q.kind === 'import_alert').reduce((n, q) => n + q.count, 0) +
    input.systemAlerts.length;
  const state = autoPublicationState({
    publishedToday: input.autoPublication.publishedToday,
    dailyLimit: input.settings.dailyLimit,
    openAlerts,
    alertPauseThreshold: input.settings.alertPauseThreshold,
    pausedByPerson: input.settings.autoPublicationPausedByPerson,
  });
  const { publish, held } = splitByDailyLimit(input.autoPublication.candidates, state);

  const alerts: TodayAlert[] = [];
  // Una entrada por grupo con ofertas basta: el aviso solo mira si existe alguna que cuente.
  const amazonOffers = input.amazonOffers
    .filter((g) => g.count > 0)
    .map((g) => ({ network: 'amazon', productStatus: g.productStatus, isExample: g.isExample }));
  if (
    needsAmazonDisclosureAlert(amazonOffers, input.amazonAssociatesEnrolled, {
      includeExamples: input.includeExamples,
    })
  ) {
    alerts.push({ kind: 'amazon_disclosure' });
  }
  if (state.status === 'paused_by_alerts') {
    alerts.push({ kind: 'paused_by_alerts', count: state.openAlerts, threshold: state.threshold });
  }
  if (state.status === 'paused_by_person') alerts.push({ kind: 'paused_by_person' });
  if (input.settings.agentPaused) alerts.push({ kind: 'agent_paused' });
  for (const a of input.systemAlerts) {
    alerts.push({ kind: 'feed_failed', feed: a.feed, at: a.at, isExample: a.isExample });
  }

  return {
    alerts,
    queueByReason: input.queueCounts.map(({ reason, count }) => ({ reason, count })),
    queueTotal: input.queueCounts.reduce((n, q) => n + q.count, 0),
    auto: {
      state,
      publishedToday: input.autoPublication.publishedToday,
      dailyLimit: input.settings.dailyLimit,
      publish,
      held,
    },
  };
}
