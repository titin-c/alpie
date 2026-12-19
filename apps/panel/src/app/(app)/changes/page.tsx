import { Tag } from '@repo/ui/tag';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Example } from '@/components/atoms/Example';
import { NextPageLink } from '@/components/atoms/NextPageLink';
import { PageTitle } from '@/components/atoms/PageTitle';
import { SubmitButton } from '@/components/atoms/SubmitButton';
import { ActionResult, type ResultParams } from '@/components/organisms/ActionResult';
import { can } from '@/lib/auth/permissions';
import { requireUser } from '@/lib/auth/session';
import { getPanelSource } from '@/lib/data/panel-source';
import type { ChangeEntry, Snapshot } from '@/lib/data/types';
import { undoChange } from '@/lib/data/undo-actions';
import { formatDateTime } from '@/lib/format/time';

export const metadata: Metadata = { title: 'Registro' };

// El contenido de una revisión se guarda entero (JSON): aquí se resume en H1, title y bloques.
type ChangesT = Awaited<ReturnType<typeof getTranslations<'Changes'>>>;
const showValue = (k: string, v: unknown, t: ChangesT) => {
  if (v === null) return '—';
  if (k === 'content' && typeof v === 'string') {
    try {
      const c = JSON.parse(v) as { seo?: Record<string, string>; blocks?: { type?: string }[] };
      return t('content', {
        h1: c.seo?.h1 ?? '',
        title: c.seo?.title ?? '',
        keyword: c.seo?.keyword ?? '',
        blocks: c.blocks?.length ?? 0,
      });
    } catch {
      return v;
    }
  }
  return String(v);
};
const show = (s: Snapshot, t: ChangesT) =>
  Object.entries(s)
    .map(([k, v]) => `${k}: ${showValue(k, v, t)}`)
    .join('\n');

/** Registro (09b §4): cada cambio con quién, cuándo, antes y después, y Deshacer por cambio y por lote. */
export default async function ChangesPage({
  searchParams,
}: {
  searchParams: Promise<ResultParams & { desde?: string }>;
}) {
  const t = await getTranslations('Changes');
  const tc = await getTranslations('Common');
  const user = await requireUser();
  const result = await searchParams;
  // 50 cambios por página, del más reciente al más antiguo (16-wpo A4).
  const page = await getPanelSource().listChanges({ after: result.desde });
  const changes = page.items;
  const nextHref = page.nextCursor ? `/changes?desde=${encodeURIComponent(page.nextCursor)}` : null;
  const mayUndo = can(user.role, 'undo');
  const batchOpen = (batchId: string) =>
    changes.filter((c) => c.batchId === batchId && !c.undoneAt).length;
  const seenBatch = new Set<string>();

  const undoForm = (entry: ChangeEntry, batch?: string) => (
    <form action={undoChange}>
      <input type="hidden" name={batch ? 'batchId' : 'changeId'} value={batch ?? entry.id} />
      <input type="hidden" name="subject" value={entry.subject} />
      <input type="hidden" name="returnTo" value="/changes" />
      <SubmitButton variant="secondary" size="sm">
        {batch ? t('undoBatch') : t('undo')}
      </SubmitButton>
    </form>
  );

  return (
    <>
      <div className="flex flex-col gap-2">
        <PageTitle>{t('title')}</PageTitle>
        <p className="m-0 max-w-measure text-sm">{t('intro')}</p>
      </div>
      <ActionResult params={result} returnTo="/changes" />
      {changes.length === 0 ? (
        <p className="m-0 text-md">{t('empty')}</p>
      ) : (
        <ol className="m-0 list-none border-t border-text p-0">
          {changes.map((entry) => {
            const firstOfBatch = entry.batchId && !seenBatch.has(entry.batchId);
            if (entry.batchId) seenBatch.add(entry.batchId);
            return (
              <li key={entry.id} className="flex flex-col gap-2 border-b border-divider py-3">
                <p className="m-0 text-sm">
                  <Example show={entry.isExample} />
                  <strong>{entry.actor.name}</strong>{' '}
                  <span className="text-xs">({tc(`actorKinds.${entry.actor.kind}`)})</span>{' '}
                  {t(`actions.${entry.action}`)} <strong>{entry.subject}</strong>
                </p>
                <p className="m-0 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-normal">
                  <span>{formatDateTime(entry.at)}</span>
                  {entry.batchId && <span>{t('batch', { id: entry.batchId })}</span>}
                  {entry.undoneAt && <Tag>{t('undone')}</Tag>}
                </p>
                <details>
                  <summary className="inline-flex min-h-touch cursor-pointer items-center text-xs font-semibold link-underline">
                    {t('details')}
                  </summary>
                  <div className="grid grid-cols-1 gap-2 pb-2 text-xs md:grid-cols-2">
                    {entry.effects.map((e, i) => (
                      <div key={i} className="contents">
                        <div>
                          <p className="m-0 font-semibold">{t('before')}</p>
                          <pre className="m-0 font-sans whitespace-pre-wrap">
                            {show(e.before, t)}
                          </pre>
                        </div>
                        <div>
                          <p className="m-0 font-semibold">{t('after')}</p>
                          <pre className="m-0 font-sans whitespace-pre-wrap">
                            {show(e.after, t)}
                          </pre>
                        </div>
                      </div>
                    ))}
                  </div>
                </details>
                {entry.effects.length === 0 && (
                  <p className="m-0 text-xs font-normal">{t('notUndoable')}</p>
                )}
                {mayUndo && !entry.undoneAt && entry.effects.length > 0 && (
                  <div className="flex flex-wrap gap-3">
                    {undoForm(entry)}
                    {firstOfBatch &&
                      entry.batchId &&
                      batchOpen(entry.batchId) > 1 &&
                      undoForm(entry, entry.batchId)}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
      {nextHref && <NextPageLink href={nextHref} />}
    </>
  );
}
