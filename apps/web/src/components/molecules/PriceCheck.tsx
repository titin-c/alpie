'use client';

import { useTranslations } from 'next-intl';
import { Clock } from '@phosphor-icons/react/dist/ssr/Clock';
import { Warning } from '@phosphor-icons/react/dist/ssr/Warning';
import { Icon } from '@repo/ui/icon';
import { InlineAlert } from '@repo/ui/inline-alert';
import { useClientNow } from '@/hooks/use-client-now';
import { describeCheckedAt } from '@/lib/format/checked-at';
import { InfoButton } from '../atoms/InfoButton';

type PriceCheckProps = {
  checkedAt: string;
  /** Estado ya calculado por la base de datos: el reloj (≤ 24 h) o el aviso (> 24 h). */
  stale: boolean;
};

/**
 * Aviso de precio (06 §7.3 AvisoPrecio): ≤ 24 h → reloj con nota "Comprobado hoy a las 9:40";
 * > 24 h → aviso corto sin fondo (opción C, 08-12-2026): triángulo #C84A00 y "Hace 3 días" en
 * #A63A00 500 13 px + nota completa. El texto relativo se
 * calcula en el dispositivo; el servidor pinta la fecha (sin hora) para no depender de la caché.
 */
export function PriceCheck({ checkedAt, stale }: PriceCheckProps) {
  const t = useTranslations('Price');
  const nowMs = useClientNow();
  const now = nowMs === null ? null : new Date(nowMs);

  const info = describeCheckedAt(checkedAt, now ?? new Date(checkedAt));
  const label = !now
    ? t('checkedOn', { date: info.date })
    : stale
      ? t('checkedAgo', { ago: info.ago })
      : info.sameDay
        ? t('checkedToday', { time: info.time })
        : t('checkedOn', { date: info.date });

  if (!stale) {
    return (
      <span className="inline-flex items-center">
        <InfoButton label={label} icon={<Icon icon={Clock} size="sm" />} />
        <time dateTime={checkedAt} className="sr-only">
          {info.date}
        </time>
      </span>
    );
  }
  return (
    <InlineAlert
      as="span"
      tone="short"
      icon={<InfoButton label={label} icon={<Icon icon={Warning} size="sm" />} />}
    >
      <time dateTime={checkedAt} aria-hidden="true" className="first-letter:uppercase">
        {now ? info.ago : info.date}
      </time>
    </InlineAlert>
  );
}
