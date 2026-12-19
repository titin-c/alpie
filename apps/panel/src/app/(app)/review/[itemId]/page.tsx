import { brand } from '@repo/brand/brand';
import { checkTexts, hasBlockingCheck } from '@repo/core/content/checks';
import { Tag } from '@repo/ui/tag';
import { TextArea, TextField } from '@repo/ui/text-field';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Example } from '@/components/atoms/Example';
import { PageTitle } from '@/components/atoms/PageTitle';
import { SectionTitle } from '@/components/atoms/SectionTitle';
import { SubmitButton } from '@/components/atoms/SubmitButton';
import { ActionDisclosure } from '@/components/molecules/ActionDisclosure';
import { Breadcrumb } from '@/components/molecules/Breadcrumb';
import { DiffText } from '@/components/molecules/DiffText';
import { FieldList } from '@/components/molecules/FieldList';
import { AlertLine } from '@/components/molecules/StatusMessage';
import { ActionResult, type ResultParams } from '@/components/organisms/ActionResult';
import { getPanelSource } from '@/lib/data/panel-source';
import { queueSubject, subjectRecords } from '@/lib/data/subject';
import { PRODUCT_FIELD_KEYS, type QueueItem, type RevisionTexts } from '@/lib/data/types';
import { formatDate, formatRelative } from '@/lib/format/time';
import { approveItem, discardItem, editItem, requestChanges } from './actions';
import { requireUser } from '@/lib/auth/session';

export const metadata: Metadata = { title: 'Revisión' };

const REVISION_KEYS = [
  'title',
  'description',
  'h1',
  'body',
] as const satisfies readonly (keyof RevisionTexts)[];
const LONG = new Set(['description', 'body']);
// En una revisión, `description` es la meta description; en una ficha, la descripción del producto.
const revisionLabel = (key: (typeof REVISION_KEYS)[number]) =>
  key === 'description' ? 'seoDescription' : key;

type Props = {
  params: Promise<{ itemId: string }>;
  searchParams: Promise<ResultParams & { abrir?: string }>;
};

/** Revisión de un elemento (09b §4): decidir con todo a la vista; aprobar, editar, pedir cambios o descartar. */
export default async function ReviewItemPage({ params, searchParams }: Props) {
  // Sesión comprobada también en cada página, no solo en el proxy y el layout (13-security M-4).
  await requireUser();
  const { itemId } = await params;
  const result = await searchParams;
  const t = await getTranslations('Review');
  const tq = await getTranslations('Queue');
  const source = getPanelSource();
  // Solo lo que se revisa: el elemento y su ficha o página (16-wpo A4).
  const item = await source.getQueueItem(itemId);
  const { products, pages } = item
    ? await subjectRecords(source, [item])
    : { products: [], pages: [] };
  const returnTo = `/review/${itemId}`;

  if (!item) {
    return (
      <>
        <Breadcrumb href="/review" label={t('breadcrumb')} />
        <ActionResult params={result} returnTo="/review" />
        <PageTitle>{t('notFound')}</PageTitle>
      </>
    );
  }

  const subject = queueSubject(item, products, pages);
  // Largo medido sobre el title que pinta la web, con " | {marca}" (17-qa B6).
  const checks =
    item.kind === 'page_revision' ? checkTexts({ ...item.proposed, brandName: brand.name }) : [];
  const blocked = hasBlockingCheck(checks);
  const isOpen = item.status === 'open';

  return (
    <>
      <div className="flex flex-col gap-3">
        <Breadcrumb href="/review" label={t('breadcrumb')} />
        <ActionResult params={result} returnTo={returnTo} />
        <div className="flex flex-wrap items-center gap-2">
          <Tag>{tq(`kinds.${item.kind}`)}</Tag>
          <span className="text-xs font-semibold uppercase tracking-overline">
            {tq(`reasons.${item.reason}`)}
          </span>
        </div>
        <PageTitle>
          <Example show={item.isExample} />
          {subject}
        </PageTitle>
        {!isOpen && (
          <p className="m-0 text-md">{t('closed', { status: t(`statuses.${item.status}`) })}</p>
        )}
      </div>

      <section aria-labelledby="por-que" className="flex flex-col gap-2">
        <SectionTitle id="por-que">{t('why')}</SectionTitle>
        <p className="m-0 max-w-measure text-md">{t(`explain.${item.reason}`)}</p>
        <p className="m-0 flex flex-wrap gap-x-4 text-xs font-normal">
          <span>{t('author', { name: item.origin.name })}</span>
          <span>{formatRelative(item.createdAt)}</span>
          {item.kind === 'import_alert' && <span>{t('feed', { feed: item.feed })}</span>}
        </p>
        {item.kind === 'page_revision' && item.keyword && (
          <p className="m-0 text-sm">
            <strong>{t('keyword')}: </strong>
            <Example show={item.isExample} />
            {t('keywordLine', {
              phrase: item.keyword.phrase,
              volume: item.keyword.volumeRange,
              source: item.keyword.source,
              date: formatDate(item.keyword.sourceDate),
            })}
          </p>
        )}
      </section>

      {item.kind === 'page_revision' && item.target.kind === 'page' && item.revisionId && (
        <p className="m-0 text-sm">
          <Link href={`/pages/${item.target.pageId}`} className="link-underline">
            {t('openInEditor')}
          </Link>
        </p>
      )}

      <Proposed item={item} t={t} />

      {item.kind === 'page_revision' && (
        <section aria-labelledby="comprobaciones" className="flex flex-col gap-2">
          <SectionTitle id="comprobaciones">{t('checks')}</SectionTitle>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {checks.length === 0 && <li className="text-sm">{t('checksOk')}</li>}
            {checks.map((c) =>
              c.level === 'block' ? (
                <li key={c.code}>
                  <p className="m-0 text-sm font-semibold text-error">
                    {t(`checkCodes.${c.code}`, { value: c.value ?? 0 })}
                  </p>
                </li>
              ) : (
                <li key={c.code}>
                  <AlertLine>{t(`checkCodes.${c.code}`, { value: c.value ?? 0 })}</AlertLine>
                </li>
              ),
            )}
            <li className="text-sm">{t('checkMinors')}</li>
          </ul>
        </section>
      )}

      {item.comments.length > 0 && (
        <section aria-labelledby="comentarios" className="flex flex-col gap-2">
          <SectionTitle id="comentarios">{t('comments')}</SectionTitle>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {item.comments.map((c) => (
              <li key={c.id} className="text-sm">
                <strong>{c.author.name}</strong> ({formatRelative(c.at)}): {c.text}
              </li>
            ))}
          </ul>
        </section>
      )}

      {isOpen && (
        <section
          aria-labelledby="decidir"
          className="flex flex-col gap-4 border-t border-text pt-6"
        >
          <SectionTitle id="decidir">{t('actions')}</SectionTitle>
          {blocked ? (
            <p className="m-0 text-sm font-semibold text-error">{t('blocked')}</p>
          ) : (
            <form action={approveItem}>
              <input type="hidden" name="itemId" value={item.id} />
              <SubmitButton>{t('approve')}</SubmitButton>
            </form>
          )}
          <div className="flex flex-col gap-3">
            <ActionDisclosure label={t('edit')} open={result.abrir === 'editar'}>
              <form action={editItem} className="flex flex-col gap-2">
                <input type="hidden" name="itemId" value={item.id} />
                <p className="m-0 text-xs font-normal">{t('editHint')}</p>
                {(item.kind === 'import_alert' ? PRODUCT_FIELD_KEYS : REVISION_KEYS).map((key) => {
                  const value = (item.proposed as Record<string, string>)[key] ?? '';
                  const id = `editar-${key}`;
                  const label = t(
                    `fields.${item.kind === 'page_revision' && key === 'description' ? 'seoDescription' : key}`,
                  );
                  return LONG.has(key) ? (
                    <TextArea
                      key={key}
                      id={id}
                      name={key}
                      label={label}
                      defaultValue={value}
                      rows={4}
                    />
                  ) : (
                    <TextField key={key} id={id} name={key} label={label} defaultValue={value} />
                  );
                })}
                <SubmitButton variant="secondary" className="self-start">
                  {t('saveEdit')}
                </SubmitButton>
              </form>
            </ActionDisclosure>
            {item.kind === 'page_revision' && (
              <CommentAction
                id="cambios"
                label={t('requestChanges')}
                itemId={item.id}
                action={requestChanges}
                open={result.abrir === 'cambios'}
                error={result.abrir === 'cambios' ? t('commentRequired') : undefined}
                t={t}
              />
            )}
            <CommentAction
              id="descartar"
              label={t('discard')}
              itemId={item.id}
              action={discardItem}
              open={result.abrir === 'descartar'}
              error={result.abrir === 'descartar' ? t('commentRequired') : undefined}
              t={t}
            />
          </div>
        </section>
      )}
    </>
  );
}

type T = Awaited<ReturnType<typeof getTranslations<'Review'>>>;

function CommentAction({
  id,
  label,
  itemId,
  action,
  open,
  error,
  t,
}: {
  id: string;
  label: string;
  itemId: string;
  action: (formData: FormData) => Promise<void>;
  open: boolean;
  error?: string;
  t: T;
}) {
  return (
    <ActionDisclosure label={label} open={open}>
      <form action={action} className="flex flex-col gap-2">
        <input type="hidden" name="itemId" value={itemId} />
        <TextArea
          id={`comentario-${id}`}
          name="comment"
          label={t(id === 'cambios' ? 'changesLabel' : 'discardLabel')}
          hint={t('commentHint')}
          error={error}
          required
          rows={3}
        />
        <SubmitButton variant="secondary" className="self-start">
          {label}
        </SubmitButton>
      </form>
    </ActionDisclosure>
  );
}

function Proposed({ item, t }: { item: QueueItem; t: T }) {
  if (item.kind === 'import_alert') {
    return (
      <section aria-labelledby="propuesta" className="flex flex-col gap-3">
        <SectionTitle id="propuesta">{t('proposed')}</SectionTitle>
        <FieldList
          items={[
            ...PRODUCT_FIELD_KEYS.map((key) => ({
              key,
              label: t(`fields.${key}`),
              value: item.proposed[key] || '—',
            })),
            {
              key: 'price',
              label: t('price'),
              value: (
                <>
                  <Example show={item.isExample} />
                  {t('examplePrice')}{' '}
                  <span className="block text-xs font-normal">{t('priceNote')}</span>
                </>
              ),
            },
          ]}
        />
        {item.conflicts.length > 0 && (
          <div className="flex flex-col gap-1">
            <h3 className="m-0 text-sm font-semibold">{t('conflicts')}</h3>
            <ul className="m-0 list-disc pl-5 text-sm">
              {item.conflicts.map((c) => (
                <li key={c.field}>
                  {t(`fields.${c.field}`)}:{' '}
                  {c.values
                    .map((v) => t('conflictValue', { source: v.source, value: v.value }))
                    .join(' · ')}
                </li>
              ))}
            </ul>
          </div>
        )}
        {item.flaggedPhrases.length > 0 && (
          <div className="flex flex-col gap-1">
            <h3 className="m-0 text-sm font-semibold">{t('flagged')}</h3>
            <ul className="m-0 list-disc pl-5 text-sm">
              {item.flaggedPhrases.map((p) => (
                <li key={p}>«{p}»</li>
              ))}
            </ul>
          </div>
        )}
      </section>
    );
  }
  return (
    <section aria-labelledby="propuesta" className="flex flex-col gap-3">
      <SectionTitle id="propuesta">
        {t('proposed')} · {t('revision', { number: item.revisionNumber })}
      </SectionTitle>
      <FieldList
        items={REVISION_KEYS.map((key) => ({
          key,
          label: t(`fields.${revisionLabel(key)}`),
          value: item.proposed[key],
        }))}
      />
      <h3 className="m-0 text-sm font-semibold">{t('diff')}</h3>
      {item.published ? (
        <FieldList
          items={REVISION_KEYS.map((key) => ({
            key: `diff-${key}`,
            label: t(`fields.${revisionLabel(key)}`),
            value: <DiffText before={item.published![key]} after={item.proposed[key]} />,
          }))}
        />
      ) : (
        <p className="m-0 text-sm">{t('firstRevision')}</p>
      )}
    </section>
  );
}
