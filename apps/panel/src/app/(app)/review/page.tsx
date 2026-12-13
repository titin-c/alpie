import { cx } from '@repo/ui/cx';
import { textLinkClassName } from '@repo/ui/text-link';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { PageTitle } from '@/components/atoms/PageTitle';
import { QueueRow } from '@/components/molecules/QueueRow';
import { requireUser } from '@/lib/auth/session';
import { getPanelSource } from '@/lib/data/panel-source';
import { queueSubject } from '@/lib/data/subject';

export const metadata: Metadata = { title: 'Revisar' };

type Search = { motivo?: string; mio?: string };

/** Revisar (09b §4): una sola cola para todo lo que espera a una persona, con filtros. */
export default async function ReviewQueuePage({ searchParams }: { searchParams: Promise<Search> }) {
  const t = await getTranslations('Queue');
  const user = await requireUser();
  const { motivo, mio } = await searchParams;
  const source = getPanelSource();
  const [queue, team, products, pages] = await Promise.all([
    source.listQueue(),
    source.listTeam(),
    source.listProducts(),
    source.listPages(),
  ]);
  const reasons = [...new Set(queue.map((q) => q.reason))];
  const shown = queue.filter(
    (q) => (!motivo || q.reason === motivo) && (!mio || q.assignedTo === user.id),
  );
  const filterLink = (href: string, label: string, current: boolean) => (
    <li key={href}>
      <Link
        href={href}
        aria-current={current ? 'true' : undefined}
        className={cx(
          'inline-flex min-h-button-md items-center border px-3 text-sm no-underline focus-control',
          current
            ? 'border-action bg-action text-on-action'
            : 'border-text text-text hover:bg-surface-subtle',
        )}
      >
        {label}
      </Link>
    </li>
  );

  return (
    <>
      <div className="flex flex-col gap-2">
        <PageTitle>{t('title')}</PageTitle>
        <p className="m-0 text-sm" aria-live="polite">
          {t('count', { count: shown.length })}
        </p>
      </div>
      <nav aria-label={t('filters')}>
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {filterLink('/review', t('all'), !motivo && !mio)}
          {filterLink('/review?mio=1', t('mine'), Boolean(mio) && !motivo)}
          {reasons.map((r) => filterLink(`/review?motivo=${r}`, t(`reasons.${r}`), motivo === r))}
        </ul>
      </nav>
      {shown.length === 0 ? (
        <div className="flex flex-col gap-2">
          <p className="m-0 text-md">{queue.length === 0 ? t('empty') : t('emptyFiltered')}</p>
          {queue.length > 0 && (
            <Link
              href="/review"
              className={textLinkClassName({ standalone: true, className: 'self-start' })}
            >
              {t('showAll')}
            </Link>
          )}
        </div>
      ) : (
        <ul className="m-0 list-none border-t border-text p-0">
          {shown.map((item) => (
            <QueueRow
              key={item.id}
              item={item}
              subject={queueSubject(item, products, pages)}
              team={team}
            />
          ))}
        </ul>
      )}
    </>
  );
}
