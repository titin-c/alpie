import { needsAmazonDisclosureAlert } from '@repo/core/publication/amazon-disclosure';
import {
  autoPublicationState,
  splitByDailyLimit,
  type AutoPublicationState,
} from '@repo/core/publication/safeguards';
import type {
  AutoPublicationData,
  AutoPublishCandidate,
  ImportReason,
  PanelSettings,
  ProductRecord,
  QueueItem,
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
  queue: QueueItem[];
  products: ProductRecord[];
  settings: PanelSettings;
  systemAlerts: SystemAlert[];
  autoPublication: AutoPublicationData;
  amazonAssociatesEnrolled: boolean;
  /** Con datos de ejemplo, las ofertas de ejemplo también disparan el aviso de Amazon. */
  includeExamples: boolean;
}): TodayData {
  const open = input.queue.filter((q) => q.status === 'open');
  const openAlerts =
    open.filter((q) => q.kind === 'import_alert').length + input.systemAlerts.length;
  const state = autoPublicationState({
    publishedToday: input.autoPublication.publishedToday,
    dailyLimit: input.settings.dailyLimit,
    openAlerts,
    alertPauseThreshold: input.settings.alertPauseThreshold,
    pausedByPerson: input.settings.autoPublicationPausedByPerson,
  });
  const { publish, held } = splitByDailyLimit(input.autoPublication.candidates, state);

  const alerts: TodayAlert[] = [];
  const amazonOffers = input.products.flatMap((p) =>
    Array.from({ length: p.amazonOffers }, () => ({
      network: 'amazon',
      productStatus: p.status,
      isExample: p.isExample,
    })),
  );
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

  const counts = new Map<ImportReason | TextReason, number>();
  for (const q of open) counts.set(q.reason, (counts.get(q.reason) ?? 0) + 1);

  return {
    alerts,
    queueByReason: [...counts].map(([reason, count]) => ({ reason, count })),
    queueTotal: open.length,
    auto: {
      state,
      publishedToday: input.autoPublication.publishedToday,
      dailyLimit: input.settings.dailyLimit,
      publish,
      held,
    },
  };
}
