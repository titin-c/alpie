import { useTranslations } from 'next-intl';
import { Example } from '@/components/atoms/Example';
import { AlertLine } from '@/components/molecules/StatusMessage';
import type { TodayAlert } from '@/lib/data/today';
import { formatRelative } from '@/lib/format/time';

/** Alertas de Hoy (09b §4): avisos largos de la opción C (línea naranja, icono naranja, texto negro). */
export function AlertList({ alerts, exampleData }: { alerts: TodayAlert[]; exampleData: boolean }) {
  const t = useTranslations('Today');
  if (alerts.length === 0) return <p className="m-0 text-sm">{t('noAlerts')}</p>;
  return (
    <ul className="m-0 flex list-none flex-col gap-3 p-0">
      {alerts.map((alert) => (
        <li key={alert.kind + ('feed' in alert ? alert.feed : '')}>
          <AlertLine>
            {alert.kind === 'amazon_disclosure' && (
              <>
                <Example show={exampleData} />
                <strong>{t('amazonDisclosure')}</strong> {t('amazonDisclosureHelp')}
              </>
            )}
            {alert.kind === 'feed_failed' && (
              <>
                <Example show={alert.isExample} />
                {t('feedFailed', { feed: alert.feed, when: formatRelative(alert.at) })}
              </>
            )}
            {alert.kind === 'paused_by_alerts' && (
              <strong>
                {t('pausedByAlerts', { count: alert.count, threshold: alert.threshold })}
              </strong>
            )}
            {alert.kind === 'paused_by_person' && <strong>{t('pausedByPerson')}</strong>}
            {alert.kind === 'agent_paused' && t('agentPaused')}
          </AlertLine>
        </li>
      ))}
    </ul>
  );
}
