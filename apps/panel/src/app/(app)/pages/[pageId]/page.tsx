import { isEditablePageKind } from '@repo/core/content/templates';
import { Tag } from '@repo/ui/tag';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Example } from '@/components/atoms/Example';
import { PageTitle } from '@/components/atoms/PageTitle';
import { SectionTitle } from '@/components/atoms/SectionTitle';
import { SubmitButton } from '@/components/atoms/SubmitButton';
import { ActionDisclosure } from '@/components/molecules/ActionDisclosure';
import { Breadcrumb } from '@/components/molecules/Breadcrumb';
import { CheckList } from '@/components/molecules/CheckList';
import { ActionResult, type ResultParams } from '@/components/organisms/ActionResult';
import { PageEditorForm } from '@/components/organisms/PageEditorForm';
import { can } from '@/lib/auth/permissions';
import { requireUser } from '@/lib/auth/session';
import { getPanelSource, getPanelSourceName } from '@/lib/data/panel-source';
import { productIdsOf, productInfo } from '@/lib/editor/products';
import { emptyContent, revisionChecks } from '@/lib/editor/revision';
import { formatRelative } from '@/lib/format/time';
import { discardDraftAction, saveEditor } from './actions';

export const metadata: Metadata = { title: 'Editar página' };

type Props = {
  params: Promise<{ pageId: string }>;
  searchParams: Promise<ResultParams & { buscar?: string; bloque?: string; web?: string }>;
};

/** Qué pasó con la web al publicar (lib/web/revalidate-web.ts); con datos de ejemplo, no aplica. */
const webOutcome = (value?: string) =>
  getPanelSourceName() === 'example'
    ? 'example'
    : value === 'done' || value === 'failed'
      ? value
      : 'not_configured';

/**
 * Editor de una página (09b §4 "Editor de página"; ronda 12): campos SEO, bloques, comprobaciones y
 * acciones según el rol. La web sigue con lo publicado mientras se edita la revisión en curso.
 */
export default async function PageEditorPage({ params, searchParams }: Props) {
  const user = await requireUser();
  const { pageId } = await params;
  const result = await searchParams;
  const t = await getTranslations('Editor');
  const tp = await getTranslations('Pages');
  const source = getPanelSource();
  const editor = await source.getPageEditor(pageId);
  const returnTo = `/pages/${pageId}`;

  if (!editor || !isEditablePageKind(editor.page.kind)) {
    return (
      <>
        <Breadcrumb href="/pages" label={tp('title')} />
        <ActionResult params={result} returnTo="/pages" />
        <PageTitle>{editor ? t('notEditable') : t('notFound')}</PageTitle>
      </>
    );
  }

  const { page, published, draft } = editor;
  const kind = editor.page.kind;
  const content = draft?.content ?? published?.content ?? emptyContent();
  const [owners, chosen] = await Promise.all([
    content.seo.keyword ? source.findKeywordOwners(content.seo.keyword, pageId) : [],
    source.getProductsByIds(productIdsOf(content)),
  ]);
  const block = Number(result.bloque);
  const term = result.buscar?.trim() ?? '';
  const searchBlock =
    term && Number.isInteger(block) && block >= 0 && block < content.blocks.length ? block : null;
  const results = searchBlock !== null ? await source.searchProducts(term) : [];
  const products = new Map(chosen.map((p) => [p.id, productInfo(p)]));
  const checks = revisionChecks(content, owners);
  const mayEdit = can(user.role, 'edit_pages');
  const mayPublish = can(user.role, 'review');

  return (
    <>
      <div className="flex flex-col gap-3">
        <Breadcrumb href="/pages" label={tp('title')} />
        <ActionResult params={result} returnTo={returnTo} />
        {result.hecho === 'publish' && (
          <p className="m-0 text-sm">{t(`web.${webOutcome(result.web)}`)}</p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Tag>{tp(`kinds.${kind}`)}</Tag>
          <span className="text-xs font-medium break-all">{page.path}</span>
        </div>
        <PageTitle>
          <Example show={page.isExample} />
          {content.seo.h1 || page.title}
        </PageTitle>
        <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
          <li>
            {published
              ? t('statusPublished', { number: published.number })
              : t('statusNotPublished')}
          </li>
          {draft && (
            <li>
              {t('statusDraft', {
                number: draft.number,
                status: t(`statuses.${draft.status}`),
                author: draft.author.name,
              })}
              {draft.queueOpen && draft.queueItemId && (
                <>
                  {' · '}
                  <Link href={`/review/${draft.queueItemId}`} className="link-underline">
                    {t('openInQueue')}
                  </Link>
                </>
              )}
            </li>
          )}
          {page.isExample && <li>{t('exampleNote')}</li>}
        </ul>
        <p className="m-0 flex flex-wrap gap-x-4">
          <Link href={`/pages/${pageId}/preview`} className="text-sm link-underline">
            {t('previewLink')}
          </Link>
        </p>
      </div>

      <section aria-labelledby="comprobaciones" className="flex flex-col gap-2">
        <SectionTitle id="comprobaciones">{t('checksTitle')}</SectionTitle>
        <p className="m-0 max-w-measure text-xs font-normal">{t('checksIntro')}</p>
        <CheckList checks={checks} />
      </section>

      {draft && draft.comments.length > 0 && (
        <section aria-labelledby="comentarios" className="flex flex-col gap-2">
          <SectionTitle id="comentarios">{t('comments')}</SectionTitle>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {draft.comments.map((c) => (
              <li key={c.id} className="text-sm">
                <strong>{c.author.name}</strong> ({formatRelative(c.at)}): {c.text}
              </li>
            ))}
          </ul>
        </section>
      )}

      {mayEdit ? (
        <PageEditorForm
          pageId={pageId}
          kind={kind}
          content={content}
          version={editor.version}
          keywordOwners={owners}
          products={products}
          search={
            searchBlock !== null
              ? { block: searchBlock, term, results: results.map(productInfo) }
              : undefined
          }
          mayPublish={mayPublish}
          action={saveEditor}
        />
      ) : (
        <p className="m-0 text-sm">{t('noPermission')}</p>
      )}

      {mayEdit && draft && (
        <section aria-labelledby="descartar-titulo" className="flex flex-col gap-2">
          <SectionTitle id="descartar-titulo">{t('discardTitle')}</SectionTitle>
          <ActionDisclosure label={t('discardDraft')}>
            <form action={discardDraftAction} className="flex flex-col gap-2">
              <input type="hidden" name="pageId" value={pageId} />
              <input type="hidden" name="version" value={editor.version} />
              <p className="m-0 text-sm">
                {published ? t('discardConfirm') : t('discardConfirmNew')}
              </p>
              <SubmitButton variant="secondary" className="self-start">
                {t('discardDraftConfirm')}
              </SubmitButton>
            </form>
          </ActionDisclosure>
        </section>
      )}
    </>
  );
}
