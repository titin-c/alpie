import { Tag } from '@repo/ui/tag';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { Example } from '@/components/atoms/Example';
import type { QueueItem, TeamMember } from '@/lib/data/types';
import { formatDateTime, formatRelative } from '@/lib/format/time';

/**
 * Fila de la cola (09b §4 Revisar): tipo y motivo, qué es (enlace a la revisión), origen, antigüedad,
 * fecha límite y a quién está asignado. Fila compacta del panel (06 §7.5).
 */
export function QueueRow({
  item,
  subject,
  team,
}: {
  item: QueueItem;
  subject: string;
  team: TeamMember[];
}) {
  const t = useTranslations('Queue');
  const assignee = team.find((m) => m.id === item.assignedTo);
  return (
    <li className="flex flex-col gap-1 border-b border-divider py-3">
      <div className="flex flex-wrap items-center gap-2">
        <Tag>{t(`kinds.${item.kind}`)}</Tag>
        <span className="text-xs font-semibold uppercase tracking-overline">
          {t(`reasons.${item.reason}`)}
        </span>
      </div>
      <Link
        href={`/review/${item.id}`}
        className="inline-flex min-h-touch items-center text-product font-semibold link-underline"
      >
        <span>
          <Example show={item.isExample} />
          {subject}
        </span>
      </Link>
      <p className="m-0 flex flex-wrap gap-x-4 text-xs font-normal">
        <span>{t('origin', { name: item.origin.name })}</span>
        <span>{formatRelative(item.createdAt)}</span>
        {item.dueAt && (
          <span className="font-semibold">{t('due', { date: formatDateTime(item.dueAt) })}</span>
        )}
        <span>{assignee ? t('assignedTo', { name: assignee.name }) : t('unassigned')}</span>
      </p>
    </li>
  );
}
